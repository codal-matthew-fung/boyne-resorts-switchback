// Local reverse proxy for the legacy-integration POC. Stands in for Azure Front Door:
// one origin (http://localhost:8080) in front of the brochure site and the new app.
//
//   PORT=8080 LEGACY_ORIGIN=http://localhost:3000 APP_ORIGIN=http://localhost:3100 \
//     node poc-proxy/server.mjs
import http from "node:http";
import zlib from "node:zlib";
import { pipeline } from "node:stream";
import { routeFor, hostRedirect, isCrossAppRsc } from "./routing.mjs";
import { rewriteHtml, rewriteRscBody, rewriteLocation } from "./rewrite.mjs";
import { authResponse, parseCookies } from "./auth.mjs";
import { ribbonPreference, injectRibbon } from "./ribbon.mjs";
import { parseHandoff, handoffRedirect, aspenwareHostRedirect } from "./handoff.mjs";

const PORT = Number(process.env.PORT || 8080);
const LEGACY_ORIGIN = new URL(process.env.LEGACY_ORIGIN || "http://localhost:3000");
const APP_ORIGIN = new URL(process.env.APP_ORIGIN || "http://localhost:3100");
const UPSTREAMS = { legacy: LEGACY_ORIGIN, app: APP_ORIGIN };
const UPSTREAM_ORIGINS = [LEGACY_ORIGIN.origin, APP_ORIGIN.origin];
// Per-environment hand-off toggle, read once at start-up (restart to change it).
const HANDOFF = parseHandoff(process.env.HANDOFF);
const LINK_OPTS = { legacyHosts: [LEGACY_ORIGIN.host], aspenware: HANDOFF === "new" };
const MAX_AUTH_BODY = 64 * 1024;

const HOP_BY_HOP = [
  "connection",
  "keep-alive",
  "proxy-connection",
  "transfer-encoding",
  "upgrade",
  "te",
  "trailer",
];

function forwardedHeaders(req, upstream) {
  const headers = { ...req.headers };
  for (const h of HOP_BY_HOP) delete headers[h];
  const clientHost = req.headers.host || `localhost:${PORT}`;
  // The upstreams are Next dev servers that expect their own host; the public host travels
  // in x-forwarded-host (Next uses it for server action origin checks and redirects).
  headers.host = upstream.host;
  headers["x-forwarded-host"] = req.headers["x-forwarded-host"] || clientHost;
  headers["x-forwarded-proto"] = req.headers["x-forwarded-proto"] || "http";
  headers["x-forwarded-port"] = req.headers["x-forwarded-port"] || clientHost.split(":")[1] || "80";
  // Lets the new app tell an edge request from a direct visit (Next dev adds x-forwarded-* itself).
  headers["x-poc-edge"] = "1";
  const xff = req.headers["x-forwarded-for"];
  const ip = req.socket.remoteAddress || "";
  headers["x-forwarded-for"] = xff ? `${xff}, ${ip}` : ip;
  return headers;
}

function decoderFor(encoding) {
  const enc = String(encoding || "identity")
    .trim()
    .toLowerCase();
  if (enc === "identity" || enc === "") return { ok: true, stream: null };
  if (enc === "gzip" || enc === "x-gzip") return { ok: true, stream: zlib.createGunzip() };
  if (enc === "br") return { ok: true, stream: zlib.createBrotliDecompress() };
  if (enc === "deflate") return { ok: true, stream: zlib.createInflate() };
  return { ok: false, stream: null };
}

function collect(stream) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on("data", (c) => chunks.push(c));
    stream.on("end", () => resolve(Buffer.concat(chunks)));
    stream.on("error", reject);
  });
}

function readBody(req, limit) {
  return new Promise((resolve) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size <= limit) chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", () => resolve(""));
  });
}

function appendSetCookie(headers, cookie) {
  if (!cookie) return;
  const existing = headers["set-cookie"];
  headers["set-cookie"] = existing ? [].concat(existing, cookie) : [cookie];
}

function send(res, { status, headers, body }, servedBy, ribbonCookie) {
  const h = { ...headers, "x-served-by": servedBy };
  appendSetCookie(h, ribbonCookie);
  if (body != null) h["content-length"] = Buffer.byteLength(body);
  res.writeHead(status, h);
  res.end(body);
}

async function handleAuth(req, res, ribbon) {
  const body = req.method === "POST" ? await readBody(req, MAX_AUTH_BODY) : "";
  if (req.method !== "POST") req.resume();
  send(
    res,
    authResponse({ method: req.method, url: req.url, headers: req.headers, body }),
    "proxy",
    ribbon.setCookie,
  );
}

function proxyHttp(req, res, which, ribbon) {
  const upstream = UPSTREAMS[which];
  const upReq = http.request(
    {
      protocol: upstream.protocol,
      hostname: upstream.hostname,
      port: upstream.port,
      method: req.method,
      path: req.url,
      headers: forwardedHeaders(req, upstream),
    },
    (upRes) => onUpstreamResponse(req, res, upRes, which, ribbon),
  );
  upReq.on("error", (err) => {
    if (res.headersSent) return res.destroy(err);
    send(
      res,
      {
        status: 502,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
        body: `POC proxy: ${which} upstream ${upstream.origin} unreachable (${err.code || err.message})\n`,
      },
      which,
      null,
    );
  });
  req.pipe(upReq);
}

async function onUpstreamResponse(req, res, upRes, which, ribbon) {
  const headers = { ...upRes.headers };
  for (const h of ["connection", "keep-alive", "proxy-connection"]) delete headers[h];
  headers["x-served-by"] = which;
  if (headers.location) headers.location = rewriteLocation(headers.location, UPSTREAM_ORIGINS);
  appendSetCookie(headers, ribbon.setCookie);

  const contentType = String(headers["content-type"] || "").toLowerCase();
  const isHtml = contentType.includes("text/html");
  const isRsc = contentType.includes("text/x-component");
  const rewriteLinksToo = which === "legacy" && (isHtml || isRsc);
  const hasBody = req.method !== "HEAD" && upRes.statusCode !== 204 && upRes.statusCode !== 304;
  const decoder = decoderFor(headers["content-encoding"]);

  if (!(isHtml || rewriteLinksToo) || !hasBody || !decoder.ok) {
    // Untouched: stream straight through.
    if ((isHtml || rewriteLinksToo) && !hasBody) delete headers["content-length"];
    res.writeHead(upRes.statusCode, upRes.statusMessage, headers);
    pipeline(upRes, res, () => {});
    return;
  }

  try {
    const raw = await collect(decoder.stream ? upRes.pipe(decoder.stream) : upRes);
    let out;
    if (isHtml) {
      let html = raw.toString("utf8");
      if (rewriteLinksToo) html = rewriteHtml(html, LINK_OPTS);
      html = injectRibbon(html, {
        upstream: which,
        port: UPSTREAMS[which].port,
        visible: ribbon.visible,
        handoff: HANDOFF,
      });
      out = Buffer.from(html, "utf8");
    } else {
      out = rewriteRscBody(raw, LINK_OPTS);
    }
    delete headers["content-encoding"];
    delete headers["transfer-encoding"];
    delete headers.etag;
    headers["content-length"] = out.length;
    res.writeHead(upRes.statusCode, upRes.statusMessage, headers);
    res.end(out);
  } catch (err) {
    if (!res.headersSent) {
      res.writeHead(502, { "content-type": "text/plain; charset=utf-8", "x-served-by": which });
    }
    res.end(`POC proxy: failed to rewrite ${which} response (${err.message})\n`);
  }
}

function handleRequest(req, res) {
  const proto = req.headers["x-forwarded-proto"] || "http";
  // Retired hostnames: permanent when the new storefront is live, temporary (302) while the
  // hand-off still points at Aspenware, so browsers do not remember a state that will change.
  const redirect =
    HANDOFF === "new"
      ? hostRedirect(req.headers.host, req.url, proto)
      : aspenwareHostRedirect(req.headers.host, req.url, proto);
  if (redirect) {
    req.resume();
    return send(
      res,
      {
        status: HANDOFF === "new" ? 301 : 302,
        headers: { location: redirect, "cache-control": "no-store" },
        body: "",
      },
      "proxy",
      null,
    );
  }
  const url = new URL(req.url.startsWith("/") ? req.url : "/", "http://proxy.invalid");
  const ribbon = ribbonPreference(url.searchParams, parseCookies(req.headers.cookie));
  const which = routeFor(req.url, { referer: req.headers.referer });
  if (which === "auth") return handleAuth(req, res, ribbon);
  const handoffTarget = handoffRedirect(req.url, HANDOFF);
  if (handoffTarget) {
    req.resume();
    // A client-side (RSC) navigation cannot follow a redirect off-site, so it gets a plain
    // response and the browser loads the page in full, which then gets the redirect.
    const isRsc = req.headers.rsc === "1" || /[?&]_rsc=/.test(req.url);
    return send(
      res,
      isRsc
        ? {
            status: 200,
            headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
            body: "Hand-off is off: load the full page.\n",
          }
        : {
            status: 302,
            headers: { location: handoffTarget, "cache-control": "no-store" },
            body: "",
          },
      "proxy",
      null,
    );
  }
  if (isCrossAppRsc(req.url, req.headers)) {
    // Not an RSC payload, so the calling app's router does a full page load instead.
    req.resume();
    return send(
      res,
      {
        status: 200,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
        body: "Cross-app navigation: load the full page.\n",
      },
      "proxy",
      null,
    );
  }
  return proxyHttp(req, res, which, ribbon);
}

// WebSocket upgrades (Next dev HMR for both upstreams): tunnel the raw sockets.
function handleUpgrade(req, socket, head) {
  const which = routeFor(req.url, { referer: req.headers.referer });
  if (which === "auth") return socket.destroy();
  const upstream = UPSTREAMS[which];
  const headers = forwardedHeaders(req, upstream);
  headers.connection = "Upgrade";
  headers.upgrade = req.headers.upgrade;
  const upReq = http.request({
    hostname: upstream.hostname,
    port: upstream.port,
    method: req.method,
    path: req.url,
    headers,
  });
  upReq.on("upgrade", (upRes, upSocket, upHead) => {
    const lines = [`HTTP/1.1 ${upRes.statusCode} ${upRes.statusMessage}`];
    for (let i = 0; i < upRes.rawHeaders.length; i += 2) {
      lines.push(`${upRes.rawHeaders[i]}: ${upRes.rawHeaders[i + 1]}`);
    }
    lines.push(`x-served-by: ${which}`);
    socket.write(lines.join("\r\n") + "\r\n\r\n");
    if (upHead?.length) socket.write(upHead);
    if (head?.length) upSocket.write(head);
    upSocket.on("error", () => socket.destroy());
    socket.on("error", () => upSocket.destroy());
    upSocket.pipe(socket).pipe(upSocket);
  });
  upReq.on("response", (upRes) => {
    // Upstream refused the upgrade: relay its plain response and close.
    const lines = [`HTTP/1.1 ${upRes.statusCode} ${upRes.statusMessage}`];
    for (let i = 0; i < upRes.rawHeaders.length; i += 2) {
      const name = upRes.rawHeaders[i].toLowerCase();
      if (name === "transfer-encoding" || name === "connection") continue;
      lines.push(`${upRes.rawHeaders[i]}: ${upRes.rawHeaders[i + 1]}`);
    }
    lines.push("connection: close");
    socket.write(lines.join("\r\n") + "\r\n\r\n");
    upRes.pipe(socket);
  });
  upReq.on("error", () => socket.destroy());
  socket.on("error", () => upReq.destroy());
  upReq.end();
}

const server = http.createServer((req, res) => {
  Promise.resolve(handleRequest(req, res)).catch((err) => {
    if (!res.headersSent) res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end(`POC proxy error: ${err.message}\n`);
  });
});
server.on("upgrade", handleUpgrade);
server.listen(PORT, () => {
  console.log(
    `POC proxy on http://localhost:${PORT}  legacy=${LEGACY_ORIGIN.origin}  app=${APP_ORIGIN.origin}  hand-off=${HANDOFF}`,
  );
});
