// A stand-in for the Auth.js session endpoint (`GET /api/auth/session`) that the POC proxy
// answers in the legacy integration POC. Playwright starts it so the browser tests do not need the
// proxy: a valid `poc_session` cookie returns its user, anything else returns `{}` (signed out).
import http from "node:http";

const port = Number(process.env.SESSION_STUB_PORT ?? 3199);

http
  .createServer((request, response) => {
    const send = (status, body) => {
      response.writeHead(status, {
        "content-type": "application/json",
        "cache-control": "no-store",
      });
      response.end(JSON.stringify(body));
    };
    if (request.url === "/healthz") return send(200, { ok: true });
    if (!request.url?.startsWith("/api/auth/session")) return send(404, {});

    const match = /(?:^|;\s*)poc_session=([^;]+)/.exec(request.headers.cookie ?? "");
    try {
      const user = match ? JSON.parse(Buffer.from(match[1], "base64url").toString("utf8")) : null;
      if (user && typeof user.name === "string" && typeof user.email === "string") {
        const expires = new Date(Date.now() + 86_400_000).toISOString();
        return send(200, { user: { name: user.name, email: user.email }, expires });
      }
    } catch {
      // Malformed cookie: signed out.
    }
    return send(200, {});
  })
  .listen(port, () => console.log(`[session-stub] listening on ${port}`));
