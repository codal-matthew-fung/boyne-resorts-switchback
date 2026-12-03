import { test } from "node:test";
import assert from "node:assert/strict";
import { authResponse, encodeSession, decodeSession, safeCallback } from "../auth.mjs";

const USER = { name: "Jordan Rivers", email: "jordan.rivers@example.com" };
const COOKIE = `poc_session=${encodeSession(USER)}`;
const NOW = new Date("2026-12-03T12:00:00.000Z");
const HOST = "localhost:8080";

const call = (over) => {
  const r = authResponse({ method: "GET", headers: { host: HOST }, now: NOW, ...over });
  return { ...r, json: r.body ? JSON.parse(r.body) : undefined };
};

test("session: signed out is {}", () => {
  const r = call({ url: "/api/auth/session" });
  assert.equal(r.status, 200);
  assert.deepEqual(r.json, {});
  assert.equal(r.headers["cache-control"], "no-store");
  assert.match(r.headers["content-type"], /application\/json/);
});

test("session: valid cookie returns user and expiry +1 day", () => {
  const r = call({ url: "/api/auth/session", headers: { host: HOST, cookie: `a=b; ${COOKIE}` } });
  assert.deepEqual(r.json, { user: USER, expires: "2026-12-04T12:00:00.000Z" });
});

test("session: invalid cookies are signed out", () => {
  for (const c of [
    "poc_session=garbage",
    `poc_session=${encodeSession({ name: "x" })}`,
    "poc_session=",
  ]) {
    assert.deepEqual(
      call({ url: "/api/auth/session", headers: { host: HOST, cookie: c } }).json,
      {},
      c,
    );
  }
});

test("decodeSession accepts URI-encoded and padded values", () => {
  const b64 = Buffer.from(JSON.stringify(USER)).toString("base64");
  assert.deepEqual(decodeSession(encodeURIComponent(b64)), USER);
});

test("csrf, providers, _log", () => {
  assert.deepEqual(call({ url: "/api/auth/csrf" }).json, { csrfToken: "poc" });
  assert.deepEqual(call({ url: "/api/auth/providers" }).json, {
    auth0: {
      id: "auth0",
      name: "Auth0",
      type: "oidc",
      signinUrl: "/api/auth/signin/auth0",
      callbackUrl: "/api/auth/callback/auth0",
    },
  });
  const log = call({ method: "POST", url: "/api/auth/_log", body: "x=1" });
  assert.equal(log.status, 200);
  assert.deepEqual(log.json, {});
});

test("signin GET redirects with callbackUrl from query", () => {
  const r = call({ url: "/api/auth/signin?callbackUrl=%2Fshop%2Fcart" });
  assert.equal(r.status, 302);
  assert.equal(r.headers.location, "/account/sign-in?callbackUrl=%2Fshop%2Fcart");
});

test("signin falls back to Referer path, then /", () => {
  const r = call({
    url: "/api/auth/signin/auth0",
    headers: { host: HOST, referer: "http://localhost:8080/tickets?x=1" },
  });
  assert.equal(r.headers.location, "/account/sign-in?callbackUrl=%2Ftickets%3Fx%3D1");
  assert.equal(
    call({ url: "/api/auth/signin" }).headers.location,
    "/account/sign-in?callbackUrl=%2F",
  );
});

test("/auth/login redirects to the sign-in page", () => {
  const r = call({ url: "/auth/login?callbackUrl=/account" });
  assert.equal(r.status, 302);
  assert.equal(r.headers.location, "/account/sign-in?callbackUrl=%2Faccount");
});

test("signin POST with X-Auth-Return-Redirect returns JSON url (Auth.js v5)", () => {
  const r = call({
    method: "POST",
    url: "/api/auth/signin/auth0",
    headers: {
      host: HOST,
      "x-auth-return-redirect": "1",
      "content-type": "application/x-www-form-urlencoded",
    },
    body: "csrfToken=poc&callbackUrl=http%3A%2F%2Flocalhost%3A8080%2Fshop%2Ffamily-bundle",
  });
  assert.equal(r.status, 200);
  assert.deepEqual(r.json, { url: "/account/sign-in?callbackUrl=%2Fshop%2Ffamily-bundle" });
});

test("signin POST without the header redirects", () => {
  const r = call({ method: "POST", url: "/api/auth/signin/auth0", body: "callbackUrl=%2Fx" });
  assert.equal(r.status, 302);
  assert.equal(r.headers.location, "/account/sign-in?callbackUrl=%2Fx");
});

test("off-site callbackUrl is replaced with /", () => {
  const r = call({ url: "/api/auth/signin?callbackUrl=https%3A%2F%2Fevil.example%2F" });
  assert.equal(r.headers.location, "/account/sign-in?callbackUrl=%2F");
  assert.equal(safeCallback("//evil.example/x", HOST), "/");
});

test("signout clears the cookie (POST JSON and GET redirect)", () => {
  const post = call({
    method: "POST",
    url: "/api/auth/signout",
    headers: { host: HOST, "x-auth-return-redirect": "1" },
    body: "csrfToken=poc&callbackUrl=%2Ftickets",
  });
  assert.equal(post.status, 200);
  assert.deepEqual(post.json, { url: "/tickets" });
  assert.match(
    post.headers["set-cookie"][0],
    /^poc_session=; Path=\/; Max-Age=0; HttpOnly; SameSite=Lax$/,
  );

  const get = call({ url: "/api/auth/signout" });
  assert.equal(get.status, 302);
  assert.equal(get.headers.location, "/");
  assert.match(get.headers["set-cookie"][0], /Max-Age=0/);
});

test("unknown Auth.js endpoints are not forwarded", () => {
  assert.equal(call({ url: "/api/auth/callback/auth0" }).status, 404);
});
