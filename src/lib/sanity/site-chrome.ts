/**
 * Maps the Sanity navigation, footer and site settings documents to the typed props the
 * SiteHeader and SiteFooter render. Pure, so it is unit tested without the network.
 */
import { internalPath, resolveExternalUrl, type ResolvedLink } from "./links";

export type ChromeLink = ResolvedLink & {
  label: string;
};

export type NavSection = {
  title: string;
  links: ChromeLink[];
};

/** A top-level entry in the main navigation. A menu has sections, a single link has an href. */
export type NavGroup = {
  label: string;
  link: ChromeLink | null;
  sections: NavSection[];
};

export type SiteLogo = {
  url: string;
  alt: string;
  width: number;
  height: number;
};

export type SiteChrome = {
  siteName: string;
  logo: SiteLogo | null;
  navGroups: NavGroup[];
  footerGroups: NavSection[];
  legalLinks: ChromeLink[];
  copyright: string;
  /** True when this is the built-in fallback because Sanity could not be reached. */
  isFallback: boolean;
};

const DEFAULT_SITE_NAME = "Gatlinburg SkyPark";

/** Shown when Sanity is unreachable, so every page still has a usable header and footer. */
export const FALLBACK_SITE_CHROME: SiteChrome = {
  siteName: DEFAULT_SITE_NAME,
  logo: null,
  navGroups: [
    {
      label: "Tickets",
      link: { label: "Tickets", href: "/tickets", external: false },
      sections: [],
    },
    {
      label: "SkyLift",
      link: { label: "SkyLift", href: "/skylift", external: false },
      sections: [],
    },
    {
      label: "Hours of Operation",
      link: { label: "Hours of Operation", href: "/hours-of-operation", external: false },
      sections: [],
    },
  ],
  footerGroups: [
    {
      title: "Help",
      links: [
        { label: "FAQ", href: "/faq", external: false },
        { label: "Directions", href: "/directions", external: false },
      ],
    },
  ],
  legalLinks: [],
  copyright: DEFAULT_SITE_NAME,
  isFallback: true,
};

/**
 * GROQ for the header and footer, in one request. It projects only what the components need:
 * the light logo from site settings, the main nav groups (dereferenced), the footer link groups
 * and the footer utility (legal) links. Internal links are reduced to their page slug.
 */
const LINK_PROJECTION = `{text, linkType, externalReference, emailReference, "slug": internalReference->slug.current, "refType": internalReference->_type}`;

export const SITE_CHROME_QUERY = `{
  "settings": *[_type == "siteSettings"][0]{siteName, "logo": siteLogo.light{alt, "url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height}},
  "navigation": *[_type == "navigation"][0]{"groups": mainNavGroups[]->{label, navigationType, "singleLink": singleLink${LINK_PROJECTION}, "sections": headerNavGroups[]{title, "links": linkList[]${LINK_PROJECTION}}}},
  "footer": *[_type == "footer"][0]{footerCopyrightTitle, "groups": footerNavGroups[]{title, "links": linkList[]${LINK_PROJECTION}}, "legal": footerUtilityLinks[]${LINK_PROJECTION}}
}`;

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown): UnknownRecord {
  return isRecord(value) ? value : {};
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asPositiveNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
}

/** Maps one projected Sanity link. Returns null for links with no label or no destination. */
export function mapLink(raw: unknown): ChromeLink | null {
  const link = asRecord(raw);
  const label = asText(link.text);
  if (!label) {
    return null;
  }

  const linkType = asText(link.linkType);
  const slug = asText(link.slug);
  const externalReference = asText(link.externalReference);
  const emailReference = asText(link.emailReference);

  if (linkType === "internal" && (slug || asText(link.refType) === "homepage")) {
    return { label, href: internalPath(slug), external: false };
  }
  if (linkType === "email" && emailReference) {
    return { label, href: `mailto:${emailReference}`, external: true };
  }
  if (externalReference) {
    return { label, ...resolveExternalUrl(externalReference) };
  }
  if (slug) {
    return { label, href: internalPath(slug), external: false };
  }
  return null;
}

function mapLinks(raw: unknown): ChromeLink[] {
  return asArray(raw)
    .map(mapLink)
    .filter((link): link is ChromeLink => link !== null);
}

function mapSections(raw: unknown): NavSection[] {
  return asArray(raw)
    .map((section) => {
      const record = asRecord(section);
      return { title: asText(record.title), links: mapLinks(record.links) };
    })
    .filter((section) => section.links.length > 0);
}

function mapLogo(raw: unknown): SiteLogo | null {
  const logo = asRecord(raw);
  const url = asText(logo.url);
  const width = asPositiveNumber(logo.width);
  const height = asPositiveNumber(logo.height);
  if (!url.startsWith("https://cdn.sanity.io/") || !width || !height) {
    return null;
  }
  return { url, alt: asText(logo.alt), width, height };
}

/** Maps the raw `result` of SITE_CHROME_QUERY. Missing parts fall back to the built-in chrome. */
export function mapSiteChrome(raw: unknown): SiteChrome {
  const result = asRecord(raw);
  const settings = asRecord(result.settings);
  const navigation = asRecord(result.navigation);
  const footer = asRecord(result.footer);

  const navGroups = asArray(navigation.groups)
    .map((group): NavGroup | null => {
      const record = asRecord(group);
      const label = asText(record.label);
      const sections = mapSections(record.sections);
      const link = mapLink({ ...asRecord(record.singleLink), text: label });
      if (!label || (sections.length === 0 && !link)) {
        return null;
      }
      return { label, link: sections.length > 0 ? null : link, sections };
    })
    .filter((group): group is NavGroup => group !== null);

  const footerGroups = mapSections(footer.groups);
  const siteName = asText(settings.siteName) || DEFAULT_SITE_NAME;

  return {
    siteName,
    logo: mapLogo(settings.logo),
    navGroups: navGroups.length > 0 ? navGroups : FALLBACK_SITE_CHROME.navGroups,
    footerGroups: footerGroups.length > 0 ? footerGroups : FALLBACK_SITE_CHROME.footerGroups,
    legalLinks: mapLinks(footer.legal),
    copyright: asText(footer.footerCopyrightTitle) || siteName,
    isFallback: false,
  };
}
