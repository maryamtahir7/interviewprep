import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE_NAME = "ip_session";

function requiredRoleForPath(pathname) {
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) return "USER";
  if (pathname === "/worker" || pathname.startsWith("/worker/")) return "WORKER";
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return "ADMIN";
  return null;
}

async function verifyEdgeToken(token) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16 || !token) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    if (!payload?.sub || !payload?.role) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const requiredRole = requiredRoleForPath(pathname);
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const payload = await verifyEdgeToken(token);

  if (requiredRole) {
    if (!payload) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      const res = NextResponse.redirect(loginUrl);
      if (token) res.cookies.delete(SESSION_COOKIE_NAME);
      return res;
    }

    if (payload.role !== requiredRole) {
      return NextResponse.rewrite(new URL("/unauthorized", request.url), { status: 403 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/worker/:path*", "/admin/:path*"],
};
