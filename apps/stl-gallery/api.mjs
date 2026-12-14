const encode = (s) => new TextEncoder().encode(s);
function base64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192)
    s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}
function check(ok, status = 400) {
  if (!ok) throw status;
}
async function sign(secret, data) {
  const key = await crypto.subtle.importKey(
    "raw",
    encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return base64(
    new Uint8Array(await crypto.subtle.sign("HMAC", key, encode(data))),
  );
}
function equal(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function identity(req, env) {
  const passwords = { admin: env.ADMIN_PASSWORD, viewer: env.VIEWER_PASSWORD };
  check(
    env.GH_TOKEN &&
      /^[\w.-]+\/[\w.-]+$/.test(env.PRIVATE_REPO || "") &&
      env.SESSION_KEY?.length >= 32 &&
      passwords.admin?.length >= 16 &&
      passwords.viewer?.length >= 16 &&
      passwords.admin !== passwords.viewer,
    503,
  );
  const signature = (role, expiry) =>
    sign(env.SESSION_KEY, JSON.stringify([role, expiry, passwords[role]]));
  if (new URL(req.url).pathname === "/login" && req.method === "POST") {
    check(
      (
        await env.LOGIN_LIMIT.limit({
          key: req.headers.get("CF-Connecting-IP") || "local",
        })
      ).success,
      429,
    );
    const { role, password } = await req.json();
    check(
      Object.hasOwn(passwords, role) &&
        typeof password === "string" &&
        equal(
          await sign(env.SESSION_KEY, password),
          await sign(env.SESSION_KEY, passwords[role]),
        ),
      401,
    );
    const expiry = String(Date.now() + 3600000);
    return Response.json({
      token: [role, expiry, await signature(role, expiry)].join("."),
    });
  }
  const [role, expiry, mac, extra] = (
    req.headers.get("Authorization")?.match(/^Bearer (.+)$/)?.[1] || ""
  ).split(".");
  check(
    Object.hasOwn(passwords, role) &&
      !extra &&
      Number(expiry) > Date.now() &&
      equal(await signature(role, expiry), mac || ""),
    401,
  );
  return role;
}
// Encode in multiples of three so only the final block needs padding.
// Avoid holding a full Base64 string and a second JSON copy in memory.
function uploadBody(bytes) {
  let offset = 0;
  return new ReadableStream({
    start(controller) {
      controller.enqueue(encode('{"message":"Upload STL","content":"'));
    },
    pull(controller) {
      if (offset >= bytes.length) {
        controller.enqueue(encode('"}'));
        controller.close();
        return;
      }
      const chunk = bytes.subarray(offset, offset + 96 * 1024);
      offset += chunk.length;
      controller.enqueue(encode(chunk.toBase64?.() ?? base64(chunk)));
    },
  });
}
async function route(req, env) {
  const role = await identity(req, env);
  if (role instanceof Response) return role;
  const admin = role === "admin",
    { pathname: path, searchParams: q } = new URL(req.url);
  check(admin || req.method === "GET", 403);
  async function github(suffix = "", method = "GET", body, raw = false) {
    const r = await fetch(
      "https://api.github.com/repos/" + env.PRIVATE_REPO + suffix,
      {
        method,
        redirect: "error",
        headers: {
          Authorization: "Bearer " + env.GH_TOKEN,
          "User-Agent": "STL-Gallery",
          "Content-Type": "application/json",
          Accept: raw
            ? "application/vnd.github.raw+json"
            : "application/vnd.github+json",
        },
        body: body instanceof ReadableStream ? body : JSON.stringify(body),
        cf: { cacheTtl: 0 },
      },
    );
    check(r.ok, r.status === 409 ? 409 : 502);
    return raw ? r : r.json();
  }
  check((await github()).private === true, 503);
  const index = "/contents/gallery.json";
  const { content, sha } = await github(index);
  const db = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(content), (c) => c.charCodeAt(0)),
    ),
  );
  const models = db.models.filter((m) => admin || m.visible === true);
  const model = models.find((m) => m.id === q.get("id"));
  const file = (id) => "/contents/models/" + id + ".stl";
  if (req.method === "GET") {
    if (path === "/list")
      return Response.json({
        role,
        models,
        folders: db.folders.filter(
          (f) => admin || models.some((m) => m.folder === f),
        ),
      });
    check(path === "/model" && model, 404);
    return new Response(
      (await github(file(model.id), "GET", undefined, true)).body,
      { headers: { "Content-Type": "application/octet-stream" } },
    );
  }
  check(req.method === "POST" && path === "/manage", 404);
  const action = q.get("action"),
    folder = q.get("folder"),
    name = q.get("name")?.trim();
  const validName = name && name.length <= 120;
  let remove;
  switch (action) {
    case "add":
    case "rename":
      check(validName && !db.folders.includes(name));
      if (action === "add") db.folders.push(name);
      else {
        check(db.folders.includes(folder));
        db.folders[db.folders.indexOf(folder)] = name;
        for (const m of db.models) if (m.folder === folder) m.folder = name;
      }
      break;
    case "drop":
      check(
        db.folders.includes(folder) &&
          !db.models.some((m) => m.folder === folder),
        409,
      );
      db.folders = db.folders.filter((f) => f !== folder);
      break;
    case "upload": {
      check(validName && /\.stl$/i.test(name) && db.folders.includes(folder));
      const size = Number(req.headers.get("Content-Length"));
      check(size >= 15 && size <= 20 * 1024 * 1024, 413);
      const bytes = new Uint8Array(await req.arrayBuffer());
      check(
        bytes.length === size &&
          ((size >= 134 &&
            84 + 50 * new DataView(bytes.buffer).getUint32(80, true) ===
              size) ||
            /^\s*solid\s/i.test(new TextDecoder().decode(bytes.slice(0, 80)))),
      );
      const id = crypto.randomUUID();
      await github(file(id), "PUT", uploadBody(bytes));
      db.models.push({ id, name, folder, visible: false });
      break;
    }
    case "visibility":
      check(model);
      model.visible = q.get("visible") === "true";
      break;
    case "move":
      check(model && db.folders.includes(folder));
      model.folder = folder;
      break;
    case "delete":
      check(model);
      db.models = db.models.filter((m) => m !== model);
      remove = file(model.id);
      break;
    default:
      throw 400;
  }
  const updated = base64(encode(JSON.stringify(db)));
  check(updated.length < 1200000, 413);
  await github(index, "PUT", {
    message: "Update gallery",
    sha,
    content: updated,
  });
  if (remove) {
    const { sha } = await github(remove);
    await github(remove, "DELETE", { message: "Remove STL", sha });
  }
  return Response.json({ ok: true });
}
export default {
  async fetch(req, env) {
    let r;
    try {
      r = await route(req, env);
    } catch (e) {
      r = new Response(null, { status: Number.isInteger(e) ? e : 500 });
    }
    r.headers.set("Cache-Control", "private, no-store");
    r.headers.set("X-Content-Type-Options", "nosniff");
    return r;
  },
};
