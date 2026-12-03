import { describe, expect, it } from "vitest";
import {
  postSignInNavigation,
  safeCallbackUrl,
  signInHref,
  signOutHref,
} from "../src/lib/poc/callback-url";

describe("safeCallbackUrl", () => {
  it.each([
    ["/", "/"],
    ["/shop", "/shop"],
    ["/shop/cart?x=1#top", "/shop/cart?x=1#top"],
    ["/account", "/account"],
    ["/skylift", "/skylift"],
    ["/shop/../account", "/account"],
  ])("keeps the same-site path %s", (value, expected) => {
    expect(safeCallbackUrl(value)).toBe(expected);
  });

  it.each([
    "https://evil.example/",
    "http://localhost:8080/shop",
    "//evil.example/path",
    "/\\evil.example",
    "\\\\evil.example",
    "javascript:alert(1)",
    "shop",
    "/shop\n/x",
    "/\tevil",
    "",
    undefined,
    null,
    42,
  ])("rejects %s", (value) => {
    expect(safeCallbackUrl(value)).toBe("/");
  });

  it("uses the given fallback", () => {
    expect(safeCallbackUrl("https://evil.example", "/account")).toBe("/account");
  });
});

describe("sign-in and sign-out links", () => {
  it("encode a safe return path", () => {
    expect(signInHref("/shop?category=single-ride")).toBe(
      "/account/sign-in?callbackUrl=%2Fshop%3Fcategory%3Dsingle-ride",
    );
    expect(signOutHref("/account")).toBe("/api/auth/signout?callbackUrl=%2Faccount");
    expect(signInHref("https://evil.example")).toBe("/account/sign-in?callbackUrl=%2F");
  });
});

describe("postSignInNavigation", () => {
  it.each(["/shop", "/shop/cart", "/shop?category=single-ride", "/account", "/account/orders"])(
    "redirects from the action for the app path %s",
    (url) => {
      expect(postSignInNavigation(url)).toEqual({ kind: "redirect", url });
    },
  );

  it.each(["/", "/tickets", "/skylift?x=1", "/shopping", "/accounts"])(
    "loads the brochure path %s as a full page",
    (url) => {
      expect(postSignInNavigation(url)).toEqual({ kind: "full-page", url });
    },
  );

  it("makes unsafe values safe first, falling back to the brochure homepage", () => {
    expect(postSignInNavigation("https://evil.example/shop")).toEqual({
      kind: "full-page",
      url: "/",
    });
    expect(postSignInNavigation(null)).toEqual({ kind: "full-page", url: "/" });
  });
});
