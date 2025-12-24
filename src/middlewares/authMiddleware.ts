import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { routing as i18n } from "@/i18n/routing";
import { getToken } from "next-auth/jwt";

export function authMiddleware(middleware) {
  return async function (req, event, response) {
    // Check for session token
    const session = await getToken({
      req,
      secret: process.env.NEXTAUTH_SECRET,
    });

    const { accessToken } = session || {};
    const baseUrl = `${req.nextUrl.protocol}/${req.nextUrl.host}`;
    const pathname = req.nextUrl.pathname;
    const isAuthenticated = Boolean(accessToken);
    const localeFromPathname = pathname.split("/").filter(Boolean)[0];

    const locale = i18n.locales.includes(
      localeFromPathname as Exclude<any, "en">
    )
      ? localeFromPathname
      : null;

    // if (String(pathname).endsWith("/login") && isAuthenticated) {
    //   return NextResponse.redirect(new URL("/", baseUrl));
    // }
    // if (String(pathname).endsWith("/register") && isAuthenticated) {
    //   return NextResponse.redirect(new URL("/", baseUrl));
    // }
    return middleware(req, event, response);
  };
}
