// "Served by" ribbon injected into every HTML response. Pure functions, no I/O.

export const RIBBON_COOKIE = "poc_ribbon";

const LABELS = {
  legacy: "Served by: Brochure Site (Next.js)",
  app: "Served by: Account + Ecomm Frontend",
};

/**
 * Work out whether the ribbon shows, and whether to (re)set its cookie.
 * `?ribbon=1` / `?ribbon=0` win over the cookie and persist the choice.
 * @param {URLSearchParams} searchParams
 * @param {Record<string,string>} cookies
 */
export function ribbonPreference(searchParams, cookies = {}) {
  const q = searchParams?.get("ribbon");
  if (q === "1" || q === "0") {
    return {
      visible: q === "1",
      setCookie: `${RIBBON_COOKIE}=${q}; Path=/; Max-Age=31536000; SameSite=Lax`,
    };
  }
  return { visible: cookies[RIBBON_COOKIE] === "1", setCookie: null };
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Markup for the ribbon (inline styles + a tiny Shift+R toggle script). */
export function ribbonHtml({ upstream, port, visible, handoff }) {
  const handoffLabel = handoff
    ? ` · hand-off: ${handoff === "aspenware" ? "Aspenware" : "new storefront"}`
    : "";
  const label = `${LABELS[upstream] || upstream} · port ${port}${handoffLabel}`;
  const style = [
    `display:${visible ? "block" : "none"}`,
    "position:fixed",
    "left:8px",
    "bottom:8px",
    "z-index:2147483647",
    "max-width:calc(100vw - 16px)",
    "padding:4px 10px",
    "border:2px solid #D7D5FD",
    "border-radius:4px",
    "background:#0B111F",
    "color:#FFFFFF",
    "font:600 12px/1.4 'DM Mono',ui-monospace,SFMono-Regular,Menlo,monospace",
    "letter-spacing:0",
    "box-shadow:0 2px 6px rgba(0,0,0,.35)",
    "pointer-events:none",
    "white-space:nowrap",
    "overflow:hidden",
    "text-overflow:ellipsis",
  ].join(";");
  // The script keeps the ribbon attached (React may re-render <body>) and toggles it on
  // Shift+R outside form fields, persisting the choice in the poc_ribbon cookie.
  const script =
    "(function(){var id='poc-ribbon',el=document.getElementById(id);" +
    "function keep(){if(el&&document.body&&!document.getElementById(id))document.body.appendChild(el);}" +
    "setInterval(keep,1000);" +
    "document.addEventListener('keydown',function(e){" +
    "if(!e.shiftKey||e.ctrlKey||e.metaKey||e.altKey||(e.key||'').toLowerCase()!=='r')return;" +
    "var t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;" +
    "if(!el)return;keep();var show=el.style.display==='none';el.style.display=show?'block':'none';" +
    `document.cookie='${RIBBON_COOKIE}='+(show?'1':'0')+'; path=/; max-age=31536000; SameSite=Lax';` +
    "});})();";
  return (
    `<div id="poc-ribbon" role="status" aria-live="polite" data-upstream="${escapeHtml(upstream)}" ` +
    `style="${style}">${escapeHtml(label)}</div><script>${script}</script>`
  );
}

/** Insert the ribbon before the last `</body>` (or append when there is none). */
export function injectRibbon(html, opts) {
  const snippet = ribbonHtml(opts);
  const idx = html.toLowerCase().lastIndexOf("</body>");
  if (idx === -1) return html + snippet;
  return html.slice(0, idx) + snippet + html.slice(idx);
}
