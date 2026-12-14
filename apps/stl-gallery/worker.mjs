import html from "./index.html";
import api from "./api.mjs";
export default {
  fetch(req, env) {
    if (new URL(req.url).pathname === "/" && req.method === "GET")
      return new Response(
        html.replace("const remote = false;", "const remote = true;"),
        {
          headers: {
            "Content-Type": "text/html;charset=utf-8",
            "Cache-Control": "no-store",
            "X-Frame-Options": "DENY",
            "Referrer-Policy": "no-referrer",
          },
        },
      );
    return api.fetch(req, env);
  },
};
