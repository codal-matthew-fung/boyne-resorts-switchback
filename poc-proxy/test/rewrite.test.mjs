import { test } from "node:test";
import assert from "node:assert/strict";
import {
  aspenwarePathToShop,
  rewriteLinks,
  rewriteRscBody,
  rewriteHtml,
  rewriteLocation,
  rewriteFlightBytes,
} from "../rewrite.mjs";

const AW = "https://shop.gatlinburgskypark.com";

test("cart link", () => {
  assert.equal(rewriteLinks(`<a href="${AW}/cart">Cart</a>`), `<a href="/shop/cart">Cart</a>`);
  assert.equal(rewriteLinks(`"${AW}/cart/"`), `"/shop/cart"`);
});

test("product links (l and s) map to /shop/<slug>", () => {
  assert.equal(
    rewriteLinks(`${AW}/l/skylift-tickets/p/skypark-annual-pass`),
    "/shop/skypark-annual-pass",
  );
  assert.equal(rewriteLinks(`${AW}/s/skylift-tickets/p/family-bundle`), "/shop/family-bundle");
  assert.equal(rewriteLinks(`${AW}/l/a/b/p/deep-slug`), "/shop/deep-slug");
});

test("product link query string is dropped", () => {
  const q = "?_gl=1*1ecghe0*_ga*MTU3OTE2OTcxNS4xNjg3MzYzNDQ3*_ga_Y6C7NBV29D*czE3Nj";
  assert.equal(
    rewriteLinks(`<a href="${AW}/l/skylift-tickets/p/skypark-annual-pass${q}&amp;x=1">`),
    `<a href="/shop/skypark-annual-pass">`,
  );
  assert.equal(rewriteLinks(`"${AW}/l/t/p/family-bundle?a=1\\u0026b=2"`), `"/shop/family-bundle"`);
});

test("category links map to /shop?category=", () => {
  assert.equal(rewriteLinks(`${AW}/l/skylift-tickets/c/single-ride`), "/shop?category=single-ride");
  assert.equal(
    rewriteLinks(`"${AW}/s/skylift-tickets/c/unlimited-ticket?utm=x"`),
    `"/shop?category=unlimited-ticket"`,
  );
});

test("root and other Aspenware URLs map to /shop", () => {
  assert.equal(rewriteLinks(`"${AW}"`), `"/shop"`);
  assert.equal(rewriteLinks(`"${AW}/"`), `"/shop"`);
  assert.equal(rewriteLinks(`"${AW}/account/orders?x=1"`), `"/shop"`);
  assert.equal(rewriteLinks(`"${AW}/l/skylift-tickets"`), `"/shop"`);
  assert.equal(rewriteLinks(`"http://shop.gatlinburgskypark.com/cart"`), `"/shop/cart"`);
});

test("lookalike hosts are not rewritten", () => {
  const s = `"https://shop.gatlinburgskypark.com.evil.example/cart" "https://shop.gatlinburgskypark.community"`;
  assert.equal(rewriteLinks(s), s);
});

test("escaped slashes inside JSON (https:\\/\\/...)", () => {
  assert.equal(
    rewriteLinks(
      String.raw`{"u":"https:\/\/shop.gatlinburgskypark.com\/l\/skylift-tickets\/p\/family-bundle"}`,
    ),
    `{"u":"/shop/family-bundle"}`,
  );
  assert.equal(
    rewriteLinks(String.raw`"https:\/\/shop.gatlinburgskypark.com\/cart"`),
    `"/shop/cart"`,
  );
  assert.equal(
    rewriteLinks(
      String.raw`"https:\\\/\\\/shop.gatlinburgskypark.com\\\/l\\\/x\\\/c\\\/single-ride"`,
    ),
    `"/shop?category=single-ride"`,
  );
});

test('escaped quotes inside inline scripts (\\"https://...\\")', () => {
  assert.equal(
    rewriteLinks(
      String.raw`\"externalReference\":\"${AW}/l/skylift-tickets/p/skylift-ripleys-combo\",`,
    ),
    String.raw`\"externalReference\":\"/shop/skylift-ripleys-combo\",`,
  );
  assert.equal(rewriteLinks(String.raw`\"${AW}\",\"x\"`), String.raw`\"/shop\",\"x\"`);
  assert.equal(
    rewriteLinks(String.raw`\\\"${AW}/l/t/p/family-bundle?q=1\\\"`),
    String.raw`\\\"/shop/family-bundle\\\"`,
  );
});

test("legacy origin (http and https) becomes relative", () => {
  assert.equal(
    rewriteLinks(`<link rel="canonical" href="https://localhost:3000/tickets"/>`),
    `<link rel="canonical" href="/tickets"/>`,
  );
  assert.equal(rewriteLinks(`"http://localhost:3000/a?b=1"`), `"/a?b=1"`);
  assert.equal(rewriteLinks(`"item":"https://localhost:3000"}`), `"item":"/"}`);
  assert.equal(rewriteLinks(String.raw`\"https://localhost:3000\"`), String.raw`\"/\"`);
  assert.equal(rewriteLinks(String.raw`"https:\/\/localhost:3000\/x"`), String.raw`"\/x"`);
  assert.equal(rewriteLinks(`"https://localhost:30001/x"`), `"https://localhost:30001/x"`);
  assert.equal(rewriteLinks(`"https://localhost:3100/x"`), `"https://localhost:3100/x"`);
});

test("aspenwarePathToShop (shared with host redirects)", () => {
  assert.equal(aspenwarePathToShop("/l/skylift-tickets/p/family-bundle"), "/shop/family-bundle");
  assert.equal(
    aspenwarePathToShop("/l/skylift-tickets/c/skylift-park-admission?x=1"),
    "/shop?category=skylift-park-admission",
  );
  assert.equal(aspenwarePathToShop("/cart"), "/shop/cart");
  assert.equal(aspenwarePathToShop("/"), "/shop");
  assert.equal(aspenwarePathToShop("/x/skylift-tickets/p/family-bundle"), "/shop");
});

test("RSC text rows keep a correct byte length after rewriting", () => {
  const inner = `See ${AW}/l/skylift-tickets/p/family-bundle for details – ok`; // en dash: multibyte
  const len = Buffer.byteLength(inner).toString(16);
  const body = `0:["$","a",null,{"href":"${AW}/cart"}]\n1:T${len},${inner}2:["$L1"]\n`;
  const out = rewriteRscBody(Buffer.from(body, "utf8")).toString("utf8");
  const newInner = `See /shop/family-bundle for details – ok`;
  assert.equal(
    out,
    `0:["$","a",null,{"href":"/shop/cart"}]\n1:T${Buffer.byteLength(newInner).toString(16)},${newInner}2:["$L1"]\n`,
  );
});

test("flight rewrite remaps chunk boundaries", () => {
  const a = `0:"${AW}/cart"\n`;
  const b = `1:"x"\n`;
  const res = rewriteFlightBytes(a + b, undefined, [a.length]);
  assert.equal(res.text, `0:"/shop/cart"\n1:"x"\n`);
  assert.equal(res.text.slice(res.boundaries[0]), b);
});

test("HTML inline flight chunks are rewritten and stay valid JS strings", () => {
  const inner = `link ${AW}/l/t/p/family-bundle end`;
  const flight = `5:T${Buffer.byteLength(inner).toString(16)},${inner}6:{"u":"${AW}/cart"}\n`;
  const half = 10;
  const html =
    `<html><body><a href="${AW}/cart">c</a>` +
    `<script>self.__next_f.push([1,${JSON.stringify(flight.slice(0, half))}])</script>` +
    `<script>self.__next_f.push([1,${JSON.stringify(flight.slice(half))}])</script></body></html>`;
  const out = rewriteHtml(html);
  assert.ok(!out.includes("shop.gatlinburgskypark.com"));
  const chunks = [...out.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)].map((m) =>
    JSON.parse(m[1]),
  );
  assert.equal(chunks.length, 2);
  const newInner = `link /shop/family-bundle end`;
  assert.equal(
    chunks.join(""),
    `5:T${Buffer.byteLength(newInner).toString(16)},${newInner}6:{"u":"/shop/cart"}\n`,
  );
  assert.ok(out.includes(`<a href="/shop/cart">`));
});

test("Location headers", () => {
  const origins = ["http://localhost:3000", "http://localhost:3100"];
  assert.equal(rewriteLocation("http://localhost:3000/tickets?x=1", origins), "/tickets?x=1");
  assert.equal(rewriteLocation("http://localhost:3100", origins), "/");
  assert.equal(rewriteLocation("http://localhost:3100/shop/cart", origins), "/shop/cart");
  assert.equal(rewriteLocation("/relative", origins), "/relative");
  assert.equal(rewriteLocation("https://example.com/x", origins), "https://example.com/x");
  assert.equal(rewriteLocation(`${AW}/l/t/p/family-bundle`, origins), "/shop/family-bundle");
});
