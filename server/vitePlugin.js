import { loadEnv } from "vite";
import { handleChat } from "./chat.js";
import { MAX_BODY_BYTES, MAX_LEAD_BYTES } from "./http.js";
import { handleLead } from "./lead.js";

const ROUTES = { "/api/chat": [handleChat, MAX_BODY_BYTES], "/api/lead": [handleLead, MAX_LEAD_BYTES] };

// Serves the /api routes during `npm run dev` and `npm run preview`,
// using the same handlers that Vercel runs in production.
export function localApi() {
  let env = {};

  const middleware = (handle, maxBytes) => async (req, res) => {
    const send = (status, body) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify(body));
    };
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > maxBytes) return send(413, { error: "too_large" });
        chunks.push(chunk);
      }
      let body = null;
      try {
        body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        // the handlers reject a missing body with a 400
      }
      const result = await handle(
        {
          method: req.method,
          origin: req.headers.origin,
          host: req.headers.host,
          ip: req.socket.remoteAddress,
          body
        },
        env
      );
      send(result.status, result.body);
    } catch {
      send(500, { error: "server_error" });
    }
  };

  const register = (server) => {
    for (const [path, route] of Object.entries(ROUTES)) server.middlewares.use(path, middleware(...route));
  };

  return {
    name: "local-api",
    configResolved(config) {
      env = loadEnv(config.mode, config.envDir || config.root, ["GEMINI_", "RESEND_", "LEAD_"]);
    },
    configureServer: register,
    configurePreviewServer: register
  };
}
