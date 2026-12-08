import { NextResponse, type NextRequest } from "next/server";
import { verifyAdminToken } from "./src/shared/firebase/adminApp";
import { SESSION_COOKIE_NAME } from "./src/shared/firebase/lib/constants";

export async function proxy(request: NextRequest) {
  const allowed = await verifyAdminToken(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  const response = allowed
    ? NextResponse.next()
    : NextResponse.redirect(new URL("/", request.url));
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/studio/:path*", "/admin/:path*"] };
