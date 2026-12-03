import { NextResponse, type NextRequest } from "next/server";

// POC only. When `npm run poc` sets POC_PUBLIC_ORIGIN, a page opened directly on this app's
// port (not through the edge proxy) is sent to the same path on the proxy. Brochure links such
// as Home or Tickets only work there, because the proxy routes them to the brochure site.
export function proxy(request: NextRequest) {
  const publicOrigin = process.env.POC_PUBLIC_ORIGIN;
  // The edge proxy marks its requests; Next dev adds x-forwarded-* to every request itself.
  if (!publicOrigin || request.headers.get("x-poc-edge") === "1") return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  return NextResponse.redirect(new URL(pathname + search, publicOrigin), 307);
}

export const config = {
  // Pages only: assets, dev endpoints and API routes are left alone.
  matcher: ["/((?!switchback-assets|_next|__nextjs|favicon.ico|shop/api).*)"],
};
