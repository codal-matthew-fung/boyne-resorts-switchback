import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Breadcrumbs } from "../src/components/Breadcrumbs";
import { CartLink } from "../src/components/CartLink";
import { SiteFooter } from "../src/components/SiteFooter";

describe("Breadcrumbs", () => {
  it("links each ancestor and marks the current page", () => {
    render(
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: "Cart" }]}
      />,
    );

    const trail = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(trail).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(within(trail).getByRole("link", { name: "Shop" })).toHaveAttribute("href", "/shop");
    expect(within(trail).queryByRole("link", { name: "Cart" })).toBeNull();
    expect(within(trail).getByText("Cart")).toHaveAttribute("aria-current", "page");
  });
});

describe("CartLink", () => {
  it("speaks the item count", () => {
    render(<CartLink count={2} />);
    expect(screen.getByRole("link", { name: "Cart, 2 items" })).toHaveAttribute(
      "href",
      "/shop/cart",
    );
  });
});

describe("SiteFooter", () => {
  it("renders the Sanity link groups and legal links", () => {
    render(
      <SiteFooter
        chrome={{
          copyright: "Gatlinburg SkyPark",
          footerGroups: [
            { title: "Help", links: [{ label: "FAQ", href: "/faq", external: false }] },
          ],
          legalLinks: [
            {
              label: "Privacy Policy",
              href: "https://www.boyneresorts.com/privacy-policy",
              external: true,
            },
          ],
        }}
      />,
    );

    const footerNav = screen.getByRole("navigation", { name: "Footer" });
    expect(within(footerNav).getByRole("heading", { name: "Help" })).toBeInTheDocument();
    expect(within(footerNav).getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "/faq");
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });
});
