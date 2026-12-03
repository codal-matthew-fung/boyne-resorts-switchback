import { describe, expect, it } from "vitest";
import { internalPath, isAppPath, resolveExternalUrl, toShopPath } from "../src/lib/sanity/links";

describe("toShopPath", () => {
  it.each([
    ["https://shop.gatlinburgskypark.com/cart", "/shop/cart"],
    ["https://shop.gatlinburgskypark.com/cart/", "/shop/cart"],
    [
      "https://shop.gatlinburgskypark.com/l/tickets/p/skylift-ripleys-combo?utm_source=site",
      "/shop/skylift-ripleys-combo",
    ],
    ["https://shop.gatlinburgskypark.com/s/a/b/p/skypark-annual-pass", "/shop/skypark-annual-pass"],
    [
      "https://shop.gatlinburgskypark.com/l/tickets/c/single-ride?sort=price",
      "/shop?category=single-ride",
    ],
    ["https://shop.gatlinburgskypark.com/", "/shop"],
    ["https://shop.gatlinburgskypark.com", "/shop"],
    ["https://shop.gatlinburgskypark.com/x/tickets/p/family-bundle", "/shop"],
    ["https://shop.gatlinburgskypark.com/l/p/family-bundle", "/shop"],
  ])("maps %s to %s", (url, expected) => {
    expect(toShopPath(url)).toBe(expected);
  });

  it("ignores other hosts and non-URLs", () => {
    expect(toShopPath("https://www.gatlinburgskypark.com/cart")).toBeNull();
    expect(toShopPath("https://shop.gatlinburgskypark.com.evil.example/cart")).toBeNull();
    expect(toShopPath("/skylift")).toBeNull();
  });
});

describe("resolveExternalUrl", () => {
  it("turns Aspenware links into /shop paths on the shared domain", () => {
    expect(resolveExternalUrl("https://shop.gatlinburgskypark.com/cart")).toEqual({
      href: "/shop/cart",
      external: false,
    });
  });

  it("strips the local brochure origin", () => {
    expect(resolveExternalUrl("http://localhost:3000/skylift?x=1#top")).toEqual({
      href: "/skylift?x=1#top",
      external: false,
    });
    expect(resolveExternalUrl("https://localhost:3000/faq").href).toBe("/faq");
  });

  it("keeps other sites external", () => {
    expect(resolveExternalUrl("https://help.gatlinburgskypark.com/s/")).toEqual({
      href: "https://help.gatlinburgskypark.com/s/",
      external: true,
    });
  });
});

describe("internalPath and isAppPath", () => {
  it("builds relative paths from slugs", () => {
    expect(internalPath("skylift")).toBe("/skylift");
    expect(internalPath("/hours-of-operation/")).toBe("/hours-of-operation");
    expect(internalPath(null)).toBe("/");
  });

  it("knows which paths this app serves", () => {
    expect(isAppPath("/shop")).toBe(true);
    expect(isAppPath("/shop/cart")).toBe(true);
    expect(isAppPath("/shop?category=single-ride")).toBe(true);
    expect(isAppPath("/account")).toBe(true);
    expect(isAppPath("/shopping")).toBe(false);
    expect(isAppPath("/skylift")).toBe(false);
    expect(isAppPath("/")).toBe(false);
  });
});
