import { describe, expect, it, vi } from "vitest";
import {
  POC_USER,
  encodeSessionCookie,
  fetchSessionUser,
  parseSessionBody,
  sessionOrigin,
} from "../src/lib/poc/session";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("fetchSessionUser", () => {
  it("asks the session endpoint with the visitor's cookies and no caching", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () =>
      jsonResponse({ user: POC_USER, expires: "2026-12-04T00:00:00.000Z" }),
    );

    const user = await fetchSessionUser("poc_session=abc; other=1", {
      origin: "http://proxy.test",
      fetchImpl,
    });

    expect(user).toEqual(POC_USER);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("http://proxy.test/api/auth/session");
    expect(init?.cache).toBe("no-store");
    expect(new Headers(init?.headers).get("cookie")).toBe("poc_session=abc; other=1");
  });

  it("treats an empty session as signed out", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => jsonResponse({}));
    expect(await fetchSessionUser("a=1", { origin: "http://proxy.test", fetchImpl })).toBeNull();
  });

  it("does not call the endpoint without cookies", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    expect(await fetchSessionUser(null, { fetchImpl })).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("fails soft to signed out when the proxy is down or answers badly", async () => {
    const down = vi.fn<typeof fetch>(async () => {
      throw new TypeError("fetch failed");
    });
    const error = vi.fn<typeof fetch>(async () => jsonResponse({ user: POC_USER }, 500));
    const notJson = vi.fn<typeof fetch>(async () => new Response("<html>"));

    for (const fetchImpl of [down, error, notJson]) {
      expect(await fetchSessionUser("a=1", { origin: "http://proxy.test", fetchImpl })).toBeNull();
    }
  });
});

describe("parseSessionBody", () => {
  it("reads name and email, and uses the email when the name is missing", () => {
    expect(parseSessionBody({ user: { name: " Jordan ", email: "j@example.com" } })).toEqual({
      name: "Jordan",
      email: "j@example.com",
    });
    expect(parseSessionBody({ user: { email: "j@example.com" } })).toEqual({
      name: "j@example.com",
      email: "j@example.com",
    });
  });

  it.each([null, {}, { user: null }, { user: {} }, { user: { name: 1 } }, "x"])(
    "returns null for %j",
    (body) => {
      expect(parseSessionBody(body)).toBeNull();
    },
  );
});

describe("session cookie and origin", () => {
  it("encodes the contract's base64url JSON value", () => {
    const value = encodeSessionCookie(POC_USER);
    expect(value).not.toMatch(/[+/=]/);
    expect(JSON.parse(Buffer.from(value, "base64url").toString("utf8"))).toEqual({
      name: "Jordan Rivers",
      email: "jordan.rivers@example.com",
    });
  });

  it("defaults the origin to the local proxy", () => {
    expect(sessionOrigin({})).toBe("http://localhost:8080");
    expect(sessionOrigin({ POC_SESSION_ORIGIN: "https://example.test/" })).toBe(
      "https://example.test",
    );
  });
});
