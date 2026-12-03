import { test } from "node:test";
import assert from "node:assert/strict";
import { ribbonPreference, injectRibbon, ribbonHtml } from "../ribbon.mjs";

const qs = (s) => new URLSearchParams(s);

test("ribbon hidden by default", () => {
  assert.deepEqual(ribbonPreference(qs(""), {}), { visible: false, setCookie: null });
});

test("?ribbon=1 shows and sets the cookie; ?ribbon=0 hides", () => {
  const on = ribbonPreference(qs("ribbon=1"), {});
  assert.equal(on.visible, true);
  assert.match(on.setCookie, /^poc_ribbon=1; Path=\//);
  const off = ribbonPreference(qs("ribbon=0"), { poc_ribbon: "1" });
  assert.equal(off.visible, false);
  assert.match(off.setCookie, /^poc_ribbon=0;/);
});

test("cookie keeps the ribbon on", () => {
  assert.equal(ribbonPreference(qs(""), { poc_ribbon: "1" }).visible, true);
});

test("labels per upstream with port", () => {
  assert.match(
    ribbonHtml({ upstream: "legacy", port: "3000", visible: true }),
    /Served by: Brochure Site \(Next\.js\) · port 3000/,
  );
  assert.match(
    ribbonHtml({ upstream: "app", port: "3100", visible: false }),
    /Served by: Account \+ Ecomm Frontend · port 3100/,
  );
  assert.match(ribbonHtml({ upstream: "app", port: "3100", visible: false }), /display:none/);
  assert.match(ribbonHtml({ upstream: "app", port: "3100", visible: true }), /display:block/);
  assert.match(ribbonHtml({ upstream: "app", port: "3100", visible: true }), /role="status"/);
});

test("injected before the last </body>, or appended", () => {
  const out = injectRibbon("<html><body><p>x</p></body></html>", {
    upstream: "legacy",
    port: "3000",
    visible: true,
  });
  assert.match(out, /<p>x<\/p><div id="poc-ribbon"[\s\S]*<\/script><\/body><\/html>$/);
  const frag = injectRibbon("<p>no body</p>", { upstream: "legacy", port: "3000", visible: false });
  assert.match(frag, /^<p>no body<\/p><div id="poc-ribbon"/);
});
