import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseHandoff,
  shopPathToAspenware,
  handoffRedirect,
  aspenwareHostRedirect,
} from "../handoff.mjs";
import { rewriteLinks } from "../rewrite.mjs";
import { ribbonHtml } from "../ribbon.mjs";

const AW = "https://shop.gatlinburgskypark.com";

test("HANDOFF setting", () => {
  assert.equal(parseHandoff(undefined), "new");
  assert.equal(parseHandoff(""), "new");
  assert.equal(parseHandoff("NEW"), "new");
  assert.equal(parseHandoff(" aspenware "), "aspenware");
  assert.throws(() => parseHandoff("off"), /HANDOFF must be one of/);
});

test("shop paths map back to Aspenware", () => {
  assert.equal(shopPathToAspenware("/shop"), `${AW}/`);
  assert.equal(shopPathToAspenware("/shop/cart"), `${AW}/cart`);
  assert.equal(
    shopPathToAspenware("/shop/skylift-ripleys-combo"),
    `${AW}/l/skylift-tickets/p/skylift-ripleys-combo`,
  );
  assert.equal(
    shopPathToAspenware("/shop/family-bundle"),
    `${AW}/s/skylift-tickets/p/family-bundle`,
  );
  assert.equal(
    shopPathToAspenware("/shop?category=single-ride"),
    `${AW}/l/skylift-tickets/c/single-ride`,
  );
  assert.equal(shopPathToAspenware("/shop/a/b"), `${AW}/`);
});

test("hand-off redirects only when it points at Aspenware", () => {
  assert.equal(handoffRedirect("/shop/cart", "new"), null);
  assert.equal(handoffRedirect("/account", "new"), null);
  assert.equal(handoffRedirect("/shop/cart", "aspenware"), `${AW}/cart`);
  assert.equal(handoffRedirect("/account", "aspenware"), "/myaccount");
  assert.equal(handoffRedirect("/account/sign-in?callbackUrl=/", "aspenware"), "/myaccount");
  assert.equal(handoffRedirect("/tickets", "aspenware"), null);
  assert.equal(handoffRedirect("/shopping-guide", "aspenware"), null);
  assert.equal(handoffRedirect("/switchback-assets/_next/x.js", "aspenware"), null);
});

test("retired hostnames while the hand-off is off", () => {
  assert.equal(
    aspenwareHostRedirect("shop.localhost:8080", "/l/skylift-tickets/p/family-bundle"),
    `${AW}/l/skylift-tickets/p/family-bundle`,
  );
  assert.equal(
    aspenwareHostRedirect("account.localhost:8080", "/x"),
    "http://localhost:8080/myaccount",
  );
  assert.equal(aspenwareHostRedirect("localhost:8080", "/"), null);
});

test("Aspenware links are left alone when the hand-off is off", () => {
  const html = `<a href="${AW}/cart">Cart</a><a href="http://localhost:3000/tickets">T</a>`;
  assert.equal(
    rewriteLinks(html, { legacyHosts: ["localhost:3000"], aspenware: false }),
    `<a href="${AW}/cart">Cart</a><a href="/tickets">T</a>`,
  );
  assert.equal(
    rewriteLinks(html, { legacyHosts: ["localhost:3000"] }),
    `<a href="/shop/cart">Cart</a><a href="/tickets">T</a>`,
  );
});

test("ribbon shows the hand-off state", () => {
  assert.match(
    ribbonHtml({ upstream: "legacy", port: "3000", visible: true, handoff: "aspenware" }),
    /hand-off: Aspenware/,
  );
  assert.match(
    ribbonHtml({ upstream: "app", port: "3100", visible: true, handoff: "new" }),
    /hand-off: new storefront/,
  );
});
