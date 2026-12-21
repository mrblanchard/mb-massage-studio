import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { EDITOR_COOKIE } from "@/lib/edit/editor-cookie";

// Admin pages a signed-out visitor may open.
const PUBLIC_ADMIN_PATHS = new Set(["/admin/login", "/admin/forgot-password", "/admin/reset-password"]);

// Bots try every site for WordPress and leaked config files. None exist
// here, so they're turned away before any page is built.
const PROBE = /\.(php|asp|aspx|cgi|env|ini|sql|bak)$|^\/(wp-|wordpress|\.env|\.git|xmlrpc|phpmyadmin|cgi-bin)/i;

export default auth((req) => {
  const { pathname } = req.nextUrl;
  if (PROBE.test(pathname)) {
    return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=86400" } });
  }

  const isLoggedIn = !!req.auth;

  if (pathname.startsWith("/admin") && !PUBLIC_ADMIN_PATHS.has(pathname) && !isLoggedIn) {
    const loginUrl = new URL("/admin/login", req.nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname);
    const res = NextResponse.redirect(loginUrl);
    res.cookies.delete(EDITOR_COOKIE);
    return res;
  }

  if (pathname === "/admin/login" && isLoggedIn) {
    return NextResponse.redirect(new URL("/admin", req.nextUrl));
  }

  // Marks this browser as an editor's, so the (cached) public pages know
  // to check for edit access. Cleared once signed out.
  const res = NextResponse.next();
  if (isLoggedIn) {
    res.cookies.set(EDITOR_COOKIE, "1", { path: "/", sameSite: "lax", secure: true, maxAge: 60 * 60 * 24 * 30 });
  } else {
    res.cookies.delete(EDITOR_COOKIE);
  }
  return res;
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/(.*\\.(?:php|asp|aspx|cgi|env|ini|sql|bak))",
    "/(wp-.*|wordpress.*|\\.env.*|\\.git.*|xmlrpc.*|phpmyadmin.*|cgi-bin.*)",
  ],
};
