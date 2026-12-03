"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { SiteLink } from "@/components/SiteLink";
import type { NavGroup } from "@/lib/sanity/site-chrome";

export type HeaderNavProps = {
  groups: NavGroup[];
  /** Cart and account controls, shown at the right of the bar on every screen size. */
  actions?: ReactNode;
};

const FOCUS =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus";
const PANEL_LINK = `font-body text-lg text-primary hover:text-button-primary hover:underline underline-offset-4 ${FOCUS}`;

/**
 * The main navigation, laid out like the brochure site's header: at 1280px and up the Sanity
 * menus sit after the logo and each opens a full-width panel; below that a menu button opens a
 * stacked panel. Escape or a click outside closes whatever is open.
 */
export function HeaderNav({ groups, actions }: HeaderNavProps) {
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<number | null>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);

  const closeAll = useCallback((returnFocus: boolean) => {
    setOpenIndex((current) => {
      if (returnFocus && current !== null) triggerRefs.current[current]?.focus();
      return null;
    });
    setMobileOpen((current) => {
      if (returnFocus && current) mobileToggleRef.current?.focus();
      return false;
    });
  }, []);

  const anyOpen = openIndex !== null || mobileOpen;

  useEffect(() => {
    if (!anyOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeAll(true);
    }
    function onPointerDown(event: PointerEvent) {
      if (!(event.target instanceof Element) || !event.target.closest("[data-header-nav]")) {
        closeAll(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [anyOpen, closeAll]);

  const openGroup = openIndex === null ? null : groups[openIndex];
  const panelId = `${baseId}-panel`;
  const mobileId = `${baseId}-mobile`;

  return (
    <>
      <nav aria-label="Main" data-header-nav className="ml-10 hidden h-full xl:block">
        <ul className="flex h-full items-center gap-8">
          {groups.map((group, index) => {
            const isOpen = openIndex === index;
            return (
              <li key={group.label} className="relative flex h-full items-center">
                {group.link ? (
                  <SiteLink
                    href={group.link.href}
                    external={group.link.external}
                    className={`flex h-full items-center whitespace-nowrap font-navigation text-lg font-bold text-primary hover:text-button-primary ${FOCUS}`}
                  >
                    {group.label}
                  </SiteLink>
                ) : (
                  <button
                    type="button"
                    ref={(element) => {
                      triggerRefs.current[index] = element;
                    }}
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? panelId : undefined}
                    onClick={() => {
                      setMobileOpen(false);
                      setOpenIndex(isOpen ? null : index);
                    }}
                    className={`flex h-full items-center whitespace-nowrap font-navigation text-lg font-bold hover:text-button-primary ${isOpen ? "text-button-primary" : "text-primary"} ${FOCUS}`}
                  >
                    {group.label}
                  </button>
                )}
                {isOpen && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-2.5 bg-button-primary"
                  />
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="ml-auto flex h-full items-center">
        {actions}
        <button
          type="button"
          ref={mobileToggleRef}
          data-header-nav
          aria-expanded={mobileOpen}
          aria-controls={mobileOpen ? mobileId : undefined}
          aria-label={mobileOpen ? "Close main menu" : "Open main menu"}
          onClick={() => {
            setOpenIndex(null);
            setMobileOpen(!mobileOpen);
          }}
          className={`flex size-10 items-center justify-center text-primary xl:hidden ${FOCUS}`}
        >
          {mobileOpen ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          )}
        </button>
      </div>

      {openGroup && (
        <div
          id={panelId}
          data-header-nav
          role="region"
          aria-label={`${openGroup.label} menu`}
          className="absolute inset-x-0 top-full hidden border-b border-default-surface-track bg-default-surface-main shadow-md xl:block"
        >
          <div className="relative px-10 pb-12 pt-14">
            <button
              type="button"
              aria-label={`Close ${openGroup.label} menu`}
              onClick={() => closeAll(true)}
              className={`absolute right-10 top-5 text-primary hover:text-button-primary ${FOCUS}`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
            <div className="flex">
              {openGroup.sections.map((section) => (
                <div
                  key={`${section.title}|${section.links[0]?.href}`}
                  className="flex w-[292px] flex-col gap-5 border-r border-primary pr-5 [&:not(:first-child)]:pl-10"
                >
                  {section.title && (
                    <h2 className="font-heading text-heading-h4 font-bold text-primary">
                      {section.title}
                    </h2>
                  )}
                  <ul className="flex flex-col gap-5">
                    {section.links.map((link) => (
                      <li key={`${link.label}-${link.href}`}>
                        <SiteLink
                          href={link.href}
                          external={link.external}
                          onClick={() => closeAll(false)}
                          className={PANEL_LINK}
                        >
                          {link.label}
                        </SiteLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {mobileOpen && (
        <nav
          id={mobileId}
          aria-label="Main"
          data-header-nav
          className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-b border-default-surface-track bg-default-surface-main xl:hidden"
        >
          <ul>
            {groups.map((group, index) => {
              const expanded = mobileExpanded === index;
              const sectionId = `${mobileId}-${index}`;
              return (
                <li key={group.label} className="border-b border-primary">
                  {group.link ? (
                    <SiteLink
                      href={group.link.href}
                      external={group.link.external}
                      onClick={() => closeAll(false)}
                      className={`flex w-full items-center px-5 py-5 font-navigation text-base font-bold text-primary ${FOCUS}`}
                    >
                      {group.label}
                    </SiteLink>
                  ) : (
                    <>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={sectionId}
                        onClick={() => setMobileExpanded(expanded ? null : index)}
                        className={`flex w-full items-center justify-between px-5 py-5 font-navigation text-base font-bold text-primary ${FOCUS}`}
                      >
                        {group.label}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className={`size-5 transition-transform ${expanded ? "rotate-90" : ""}`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        >
                          <path d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                      <div
                        id={sectionId}
                        hidden={!expanded}
                        className="flex flex-col gap-6 px-5 pb-6"
                      >
                        {group.sections.map((section) => (
                          <div
                            key={`${section.title}|${section.links[0]?.href}`}
                            className="flex flex-col gap-3"
                          >
                            {section.title && (
                              <h2 className="font-heading text-heading-h6 font-bold text-primary">
                                {section.title}
                              </h2>
                            )}
                            <ul className="flex flex-col gap-3">
                              {section.links.map((link) => (
                                <li key={`${link.label}-${link.href}`}>
                                  <SiteLink
                                    href={link.href}
                                    external={link.external}
                                    onClick={() => closeAll(false)}
                                    className={PANEL_LINK}
                                  >
                                    {link.label}
                                  </SiteLink>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}
