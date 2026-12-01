import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { isTheme, THEME_COOKIE, THEME_HEADER, THEME_PARAM } from "@/lib/themes";

/* 1. Theme: "?theme=classic|modern|luxury" on any page is saved in a cookie and
 *    passed to the root layout in a request header, so the very first render
 *    already uses it (see src/lib/themes.ts).
 * 2. Edge gate for the admin panel. Verifies the session cookie (no DB) and
 * redirects unauthenticated users to the login page. Defence-in-depth: every
 * Server Action re-checks the session + role server-side. */

const SESSION_COOKIE = "cm_session";

function secret(): Uint8Array {
  return new TextEncoder().encode(process.env.AUTH_SECRET || "");
}

/** Applies "?theme=" (if valid): forwards it to the layout and remembers it for a year. */
function withTheme(req: NextRequest): NextResponse {
  const theme = req.nextUrl.searchParams.get(THEME_PARAM);
  if (!isTheme(theme)) return NextResponse.next();
  const headers = new Headers(req.headers);
  headers.set(THEME_HEADER, theme);
  const out = NextResponse.next({ request: { headers } });
  out.cookies.set(THEME_COOKIE, theme, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return out;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Public pages: only the theme parameter matters here.
  if (!pathname.startsWith("/admin")) return withTheme(req);

  // Login, password-reset and auth API are public; everything else under /admin is gated.
  const PUBLIC = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];
  if (PUBLIC.includes(pathname) || pathname.startsWith("/api/auth/")) {
    return withTheme(req);
  }

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  let valid = false;
  if (token) {
    try {
      await jwtVerify(token, secret());
      valid = true;
    } catch {
      valid = false;
    }
  }

  if (!valid) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  return withTheme(req);
}

export const config = {
  // Admin (session gate) and every page (theme). API routes and static files are skipped.
  matcher: ["/admin/:path*", "/((?!api|_next/static|_next/image|images|brand|brochures|favicon|robots.txt|sitemap.xml).*)"],
};
