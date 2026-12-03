# POC proxy

Local reverse proxy for the legacy-integration POC. It plays the part of **Azure Front Door**
in production: one customer-facing origin in front of the brochure site (legacy Next.js app)
and the new Account + Ecomm front end (this repo). It also stands in for the brochure site's
**Auth.js + Auth0** endpoints, because Auth0 is not configured locally.

Plain Node 22, no dependencies.

## Run

```sh
# legacy on :3000, new app on :3100 (next dev -p 3100)
node poc-proxy/server.mjs            # http://localhost:8080
PORT=8080 LEGACY_ORIGIN=http://localhost:3000 APP_ORIGIN=http://localhost:3100 node poc-proxy/server.mjs

node --test 'poc-proxy/test/*.test.mjs'   # unit tests (Node 22 needs the glob, not the folder)
```

## Hand-off toggle

`HANDOFF` is the per-environment hand-off toggle from the R1 proposal. It is read once at
start-up; restart the proxy to change it.

| `HANDOFF`         | Brochure "Buy" and cart links | `/shop/*`                          | `/account/*`                 | `shop.` / `account.` hosts     |
| ----------------- | ----------------------------- | ---------------------------------- | ---------------------------- | ------------------------------ |
| `new` (default)   | Rewritten to `/shop/...`      | New app                            | New app                      | 301 to `/shop/...`, `/account` |
| `aspenware` (off) | Left pointing at Aspenware    | 302 to the matching Aspenware page | 302 to brochure `/myaccount` | 302 to Aspenware, `/myaccount` |

`aspenware` is today's behaviour and the rollback state. Its redirects are temporary (302) so
browsers do not remember them after the toggle flips. The ribbon shows the current state. In
production this is one routing rule at the edge per environment.

## Routing

| Request                                                              | Goes to                                                 |
| -------------------------------------------------------------------- | ------------------------------------------------------- |
| `/shop`, `/shop/*`, `/account`, `/account/*`, `/switchback-assets/*` | new app                                                 |
| `/api/auth/*`, `/auth/login`                                         | answered by the proxy (never forwarded)                 |
| `/_next/image`, `/__nextjs*` (dev only)                              | new app when the Referer is a new-app page, else legacy |
| everything else                                                      | legacy                                                  |
| host `shop.localhost:8080`                                           | 301 to `/shop` (Aspenware paths mapped, see below)      |
| host `account.localhost:8080`                                        | 301 to `/account`                                       |

**Cross-app navigations.** Both apps are Next.js, and each router only understands its own
build's RSC payloads. When a client-side navigation fetches a page from the _other_ app (an RSC
request whose Referer is in one app and target in the other), the proxy answers with plain text
instead. The Next client then falls back to a full page load. Without this, a brochure link to
`/shop/...` silently does nothing. Production (Front Door) needs the same rule, or every
cross-app link must opt out of client-side navigation.

WebSocket upgrades (Next dev HMR) are tunnelled with the same rules. Upstreams receive their
own `host`, plus `x-forwarded-host`, `x-forwarded-proto`, `x-forwarded-port` and
`x-forwarded-for`. Every response carries `x-served-by: legacy | app | proxy`.

## What it rewrites

Legacy `text/html` and `text/x-component` (RSC) bodies, including escaped forms inside inline
scripts and JSON (`https:\/\/...`, `\"https://...\"`):

| From                                                                   | To                          |
| ---------------------------------------------------------------------- | --------------------------- |
| `https://shop.gatlinburgskypark.com/cart`                              | `/shop/cart`                |
| `https://shop.gatlinburgskypark.com/{l\|s}/<any>/p/<slug>[?query]`     | `/shop/<slug>`              |
| `https://shop.gatlinburgskypark.com/{l\|s}/<any>/c/<category>[?query]` | `/shop?category=<category>` |
| `https://shop.gatlinburgskypark.com` (anything else)                   | `/shop`                     |
| `http(s)://localhost:3000/...`                                         | `/...`                      |

RSC text rows (`id:T<len>,`) get their byte length recomputed so the payload stays valid.
Upstream `Location` headers on either upstream origin become relative.

Every HTML response (legacy and new app) gets the "Served by" ribbon before `</body>`. It is
hidden by default; `?ribbon=1` / `?ribbon=0` or Shift+R toggle it (cookie `poc_ribbon`).

Rewritten responses are buffered and decompressed (gzip, br, deflate), then sent with a fresh
`content-length` and no `content-encoding`. Everything else streams through untouched.

## Auth stand-in

`poc_session` cookie = base64url of `{"name","email"}`, set by the new app's
`/account/sign-in` page. `GET /api/auth/session` returns `{user, expires}` or `{}`. Also
`csrf`, `providers`, `signin` (to `/account/sign-in?callbackUrl=...`), `signout` (clears the
cookie) and `_log`. See `auth.mjs`.
