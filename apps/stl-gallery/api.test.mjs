import assert from "node:assert/strict";
import test from "node:test";
import api from "./api.mjs";
test("private gallery lifecycle", async (t) => {
  const env = {
    GH_TOKEN: "mock",
    PRIVATE_REPO: "test/private",
    ADMIN_PASSWORD: crypto.randomUUID(),
    VIEWER_PASSWORD: crypto.randomUUID(),
    SESSION_KEY: crypto.randomUUID(),
    LOGIN_LIMIT: { limit: async () => ({ success: true }) },
  };
  let privateRepo = true;
  const files = new Map([["gallery.json", btoa('{"folders":[],"models":[]}')]]);
  t.mock.method(globalThis, "fetch", async (url, opt) => {
    const key = url.split("/contents/")[1];
    if (!key) return Response.json({ private: privateRepo });
    if (opt.method === "PUT") {
      const json = await new Response(opt.body).json();
      files.set(key, json.content);
      return Response.json({ sha: "mock" });
    }
    if (opt.method === "DELETE") files.delete(key);
    if (opt.headers.Accept.includes("raw"))
      return new Response(atob(files.get(key)));
    return Response.json({ sha: "mock", content: files.get(key) });
  });
  async function call(path, token, body, status = 200) {
    const req = new Request("https://example.org/" + path, {
      method: body === undefined ? "GET" : "POST",
      body,
      headers: {
        Authorization: "Bearer " + token,
        "Content-Length": String(body?.length || 0),
      },
    });
    const r = await api.fetch(req, env);
    assert.equal(r.status, status, path);
    assert.match(r.headers.get("cache-control"), /no-store/);
    return r;
  }
  const login = async (role, password, status) =>
    await call("login", "", JSON.stringify({ role, password }), status);
  await login("admin", env.VIEWER_PASSWORD, 401);
  const a = (await (await login("admin", env.ADMIN_PASSWORD)).json()).token;
  const v = (await (await login("viewer", env.VIEWER_PASSWORD)).json()).token;
  const list = async (token) => (await call("list", token)).json();
  await call("list", v.replace("viewer", "admin"), undefined, 401);
  await call("manage?action=add&name=test", a, "");
  const stl = "solid test\nendsolid test";
  await call("manage?action=upload&name=demo.stl&folder=test", a, stl);
  const id = (await list(a)).models[0].id;
  const path = "model?id=" + id;
  assert.deepEqual((await list(v)).folders, []);
  await call(path, v, undefined, 404);
  await call("manage?action=visibility&visible=true&id=" + id, a, "");
  await call(path, "", undefined, 401);
  assert.equal(await (await call(path, v)).text(), stl);
  for (const action of [
    "delete",
    "visibility",
    "move",
    "add",
    "drop",
    "upload",
    "rename",
  ])
    await call("manage?action=" + action + "&id=" + id, v, "", 403);
  privateRepo = false;
  await call(path, v, undefined, 503);
  privateRepo = true;
  await call("manage?action=visibility&visible=false&id=" + id, a, "");
  await call(path, v, undefined, 404);
  await call("manage?action=delete&id=" + id, a, "");
  assert.equal(files.size, 1);
  const upload = "manage?action=upload&name=large.stl&folder=test";
  const limit = 20 * 1024 * 1024;
  const large = Buffer.alloc(limit, 32);
  large.write(stl);
  await call(upload, a, Buffer.alloc(limit + 1), 413);
  assert.equal(files.size, 1);
  await call(upload, a, large);
  const [model] = (await list(a)).models;
  assert.equal(model.visible, false);
  assert.deepEqual(
    Buffer.from(files.get("models/" + model.id + ".stl"), "base64"),
    large,
  );
  env.VIEWER_PASSWORD = crypto.randomUUID();
  await call("list", v, undefined, 401);
});
