import { describe, expect, it } from "vitest";
import { FALLBACK_SITE_CHROME, mapLink, mapSiteChrome } from "../src/lib/sanity/site-chrome";

// Trimmed from the real result of SITE_CHROME_QUERY against the public Gatlinburg dataset.
const SANITY_RESULT = {
  settings: {
    siteName: "Gatlinburg SkyPark",
    logo: {
      alt: "Gatlinburg Skypark",
      url: "https://cdn.sanity.io/images/k8yfdmw9/gatlinburg/371a00349a3c7dff1e2fa00abcf00e461cba6ea9-223x60.svg",
      width: 223,
      height: 60,
    },
  },
  navigation: {
    groups: [
      {
        label: "Things to Do",
        navigationType: "menu",
        singleLink: null,
        sections: [
          {
            title: "Our Attractions",
            links: [
              { text: "SkyLift", linkType: "internal", slug: "skylift", refType: "page" },
              { text: "Broken", linkType: "internal", slug: null, refType: null },
            ],
          },
          {
            title: "Shopping",
            links: [
              {
                text: "Combo",
                linkType: "external",
                externalReference:
                  "https://shop.gatlinburgskypark.com/l/tickets/p/skylift-ripleys-combo?x=1",
              },
            ],
          },
        ],
      },
      {
        label: "Coming Soon",
        navigationType: "menu",
        singleLink: { linkType: "" },
        sections: null,
      },
    ],
  },
  footer: {
    footerCopyrightTitle: "Gatlinburg SkyPark",
    groups: [
      {
        title: "Help",
        links: [
          { text: "FAQ", linkType: "internal", slug: "faq", refType: "page" },
          {
            text: "Help Center",
            linkType: "external",
            externalReference: "https://help.gatlinburgskypark.com/s/",
          },
        ],
      },
    ],
    legal: [
      { text: "Terms & Conditions", linkType: "internal", slug: "terms-of-sale", refType: "page" },
      {
        text: "Privacy Policy",
        linkType: "external",
        externalReference: "https://www.boyneresorts.com/privacy-policy",
      },
    ],
  },
};

describe("mapSiteChrome", () => {
  const chrome = mapSiteChrome(SANITY_RESULT);

  it("maps the logo and site name", () => {
    expect(chrome.siteName).toBe("Gatlinburg SkyPark");
    expect(chrome.logo).toEqual({
      url: SANITY_RESULT.settings.logo.url,
      alt: "Gatlinburg Skypark",
      width: 223,
      height: 60,
    });
    expect(chrome.isFallback).toBe(false);
  });

  it("maps main nav groups, drops empty groups and links with no destination", () => {
    expect(chrome.navGroups).toEqual([
      {
        label: "Things to Do",
        link: null,
        sections: [
          {
            title: "Our Attractions",
            links: [{ label: "SkyLift", href: "/skylift", external: false }],
          },
          {
            title: "Shopping",
            links: [{ label: "Combo", href: "/shop/skylift-ripleys-combo", external: false }],
          },
        ],
      },
    ]);
  });

  it("maps footer groups and legal links", () => {
    expect(chrome.footerGroups).toEqual([
      {
        title: "Help",
        links: [
          { label: "FAQ", href: "/faq", external: false },
          { label: "Help Center", href: "https://help.gatlinburgskypark.com/s/", external: true },
        ],
      },
    ]);
    expect(chrome.legalLinks.map((link) => link.href)).toEqual([
      "/terms-of-sale",
      "https://www.boyneresorts.com/privacy-policy",
    ]);
    expect(chrome.copyright).toBe("Gatlinburg SkyPark");
  });

  it("falls back to the minimal navigation for empty or malformed input", () => {
    for (const input of [null, undefined, "oops", [], { navigation: { groups: "x" } }]) {
      const result = mapSiteChrome(input);
      expect(result.navGroups).toEqual(FALLBACK_SITE_CHROME.navGroups);
      expect(result.footerGroups).toEqual(FALLBACK_SITE_CHROME.footerGroups);
      expect(result.logo).toBeNull();
      expect(result.siteName).toBe("Gatlinburg SkyPark");
    }
  });

  it("rejects a logo that is not on the Sanity CDN", () => {
    const result = mapSiteChrome({
      settings: { logo: { url: "https://evil.example/logo.svg", width: 1, height: 1 } },
    });
    expect(result.logo).toBeNull();
  });
});

describe("mapLink", () => {
  it("maps email links to mailto", () => {
    expect(
      mapLink({ text: "Email us", linkType: "email", emailReference: "info@example.com" }),
    ).toEqual({ label: "Email us", href: "mailto:info@example.com", external: true });
  });

  it("drops links without a label", () => {
    expect(mapLink({ linkType: "internal", slug: "faq" })).toBeNull();
  });
});
