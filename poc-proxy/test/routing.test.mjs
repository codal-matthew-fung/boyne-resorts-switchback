import { test } from "node:test";
import assert from "node:assert/strict";
import { routeFor, hostRedirect, pathnameOf, isCrossAppRsc } from "../routing.mjs";

test("new app paths", () => {
  for (const p of [
    "/shop",
    "/shop/",
    "/shop/family-bundle",
    "/shop?category=single-ride",
    "/shop/api/cart/summary",
    "/account",
    "/account/sign-in?callbackUrl=%2F",
    "/switchback-assets/_next/static/chunks/main.js",
    "/switchback-assets/_next/webpack-hmr",
  ]) {
    assert.equal(routeFor(p), "app", p);
  }
});

test("legacy paths (including lookalike prefixes and legacy /_next)", () => {
  for (const p of [
    "/",
    "/tickets",
    "/shopping",
    "/accounts",
    "/_next/static/x.js",
    "/_next/webpack-hmr",
    "/api/other",
    "//shop",
  ]) {
    assert.equal(routeFor(p), "legacy", p);
  }
});

test("Auth.js endpoints are answered by the proxy", () => {
  for (const p of [
    "/api/auth/session",
    "/api/auth/csrf",
    "/api/auth/signin/auth0",
    "/api/auth/_log",
    "/auth/login",
  ]) {
    assert.equal(routeFor(p), "auth", p);
  }
  assert.equal(routeFor("/api/authors"), "legacy");
});

test("dev-only Next endpoints follow the Referer", () => {
  assert.equal(
    routeFor("/_next/image?url=x", { referer: "http://localhost:8080/shop/cart" }),
    "app",
  );
  assert.equal(
    routeFor("/_next/image?url=x", { referer: "http://localhost:8080/tickets" }),
    "legacy",
  );
  assert.equal(
    routeFor("/__nextjs_original-stack-frames", { referer: "http://localhost:8080/account" }),
    "app",
  );
  assert.equal(routeFor("/_next/static/a.js", { referer: "http://localhost:8080/shop" }), "legacy");
  assert.equal(routeFor("/_next/image", { referer: "not a url" }), "legacy");
});

test("pathnameOf", () => {
  assert.equal(pathnameOf("/shop?x=1"), "/shop");
  assert.equal(pathnameOf("//evil/x"), "//evil/x");
});

test("shop subdomain redirects map Aspenware paths", () => {
  const h = "shop.localhost:8080";
  assert.equal(
    hostRedirect(h, "/l/skylift-tickets/p/family-bundle"),
    "http://localhost:8080/shop/family-bundle",
  );
  assert.equal(
    hostRedirect(h, "/l/skylift-tickets/p/family-bundle?_gl=1"),
    "http://localhost:8080/shop/family-bundle",
  );
  assert.equal(
    hostRedirect(h, "/s/skylift-tickets/c/single-ride"),
    "http://localhost:8080/shop?category=single-ride",
  );
  assert.equal(hostRedirect(h, "/cart"), "http://localhost:8080/shop/cart");
  assert.equal(hostRedirect(h, "/"), "http://localhost:8080/shop");
  assert.equal(hostRedirect(h, "/anything/else"), "http://localhost:8080/shop");
  assert.equal(hostRedirect("SHOP.localhost:8080", "/"), "http://localhost:8080/shop");
});

test("account subdomain redirects to /account", () => {
  assert.equal(
    hostRedirect("account.localhost:8080", "/whatever?x=1"),
    "http://localhost:8080/account",
  );
});

test("no redirect for the main host", () => {
  assert.equal(hostRedirect("localhost:8080", "/shop"), null);
  assert.equal(hostRedirect(undefined, "/"), null);
  assert.equal(hostRedirect("shopping.localhost:8080", "/"), null);
});

test("cross-app RSC navigations fall back to a full page load", () => {
  const legacyPage = "http://localhost:8080/tickets";
  const appPage = "http://localhost:8080/shop/cart";
  assert.equal(
    isCrossAppRsc("/shop/family-bundle?_rsc=abc", { rsc: "1", referer: legacyPage }),
    true,
  );
  assert.equal(isCrossAppRsc("/tickets?_rsc=abc", { rsc: "1", referer: appPage }), true);
  assert.equal(isCrossAppRsc("/", { rsc: "1", referer: appPage }), true);
  // Same app: let the client router handle it.
  assert.equal(
    isCrossAppRsc("/shop/cart?_rsc=x", { rsc: "1", referer: "http://localhost:8080/shop" }),
    false,
  );
  assert.equal(isCrossAppRsc("/skylift?_rsc=x", { rsc: "1", referer: legacyPage }), false);
  // Not an RSC request, or no way to tell where it came from.
  assert.equal(isCrossAppRsc("/shop", { referer: legacyPage }), false);
  assert.equal(isCrossAppRsc("/shop?_rsc=x", { rsc: "1" }), false);
  assert.equal(isCrossAppRsc("/api/auth/session", { rsc: "1", referer: appPage }), false);
});
