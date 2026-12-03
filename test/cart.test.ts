import { describe, expect, it } from "vitest";
import {
  addItem,
  cartCount,
  cartLines,
  cartSubtotalCents,
  parseCart,
  parseQty,
  removeItem,
  serializeCart,
  setQty,
  type CartItem,
} from "../src/lib/poc/cart";

describe("parseCart", () => {
  it("round trips with serializeCart", () => {
    const items: CartItem[] = [
      { slug: "family-bundle", qty: 2 },
      { slug: "skypark-annual-pass", qty: 1 },
    ];
    expect(parseCart(serializeCart(items))).toEqual(items);
    expect(serializeCart(items)).toBe(
      '[{"slug":"family-bundle","qty":2},{"slug":"skypark-annual-pass","qty":1}]',
    );
  });

  it("accepts a URL-encoded value", () => {
    expect(parseCart(encodeURIComponent('[{"slug":"family-bundle","qty":1}]'))).toEqual([
      { slug: "family-bundle", qty: 1 },
    ]);
  });

  it.each([undefined, null, "", "not json", "{}", '"x"', "%E0%A4%A"])(
    "returns an empty cart for %s",
    (raw) => {
      expect(parseCart(raw)).toEqual([]);
    },
  );

  it("drops unknown products and bad quantities, merges duplicates and clamps to 10", () => {
    const raw = JSON.stringify([
      { slug: "unknown", qty: 1 },
      { slug: "family-bundle", qty: "2" },
      { slug: "family-bundle", qty: 0 },
      { slug: "skypark-annual-pass", qty: 6 },
      { slug: "skypark-annual-pass", qty: 7 },
      { slug: "digital-gatlinburg-skypark-gift-card", qty: 2.7 },
      null,
    ]);
    expect(parseCart(raw)).toEqual([
      { slug: "skypark-annual-pass", qty: 10 },
      { slug: "digital-gatlinburg-skypark-gift-card", qty: 2 },
    ]);
  });
});

describe("cart updates", () => {
  const start: CartItem[] = [{ slug: "family-bundle", qty: 1 }];

  it("adds new lines and increases existing ones", () => {
    expect(addItem(start, "skypark-annual-pass", 2)).toEqual([
      { slug: "family-bundle", qty: 1 },
      { slug: "skypark-annual-pass", qty: 2 },
    ]);
    expect(addItem(start, "family-bundle", 3)).toEqual([{ slug: "family-bundle", qty: 4 }]);
    expect(addItem(start, "family-bundle", 50)).toEqual([{ slug: "family-bundle", qty: 10 }]);
  });

  it("sets quantities, with zero removing the line", () => {
    expect(setQty(start, "family-bundle", 3)).toEqual([{ slug: "family-bundle", qty: 3 }]);
    expect(setQty(start, "family-bundle", 0)).toEqual([]);
    expect(removeItem(start, "family-bundle")).toEqual([]);
  });

  it("counts items and totals the sample prices", () => {
    const items: CartItem[] = [
      { slug: "family-bundle", qty: 2 },
      { slug: "digital-gatlinburg-skypark-gift-card", qty: 1 },
    ];
    expect(cartCount(items)).toBe(3);
    expect(cartLines(items).map((line) => line.lineTotalCents)).toEqual([25800, 2500]);
    expect(cartSubtotalCents(items)).toBe(28300);
  });
});

describe("parseQty", () => {
  it("accepts whole numbers and clamps them", () => {
    expect(parseQty("3")).toBe(3);
    expect(parseQty(" 0 ")).toBe(0);
    expect(parseQty("99")).toBe(10);
  });

  it("rejects anything else", () => {
    expect(parseQty("-1")).toBeNull();
    expect(parseQty("1.5")).toBeNull();
    expect(parseQty("abc")).toBeNull();
    expect(parseQty(null)).toBeNull();
  });
});
