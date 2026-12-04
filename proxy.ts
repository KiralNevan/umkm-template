import { NextResponse, type NextRequest } from "next/server";

import { features } from "@/lib/feature-flags";
import { isPathAllowed } from "@/lib/route-access";

export function proxy(request: NextRequest) {
  if (!isPathAllowed(request.nextUrl.pathname, features)) {
    return new NextResponse("Not found", { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/pesan-paket/:path*",
    "/instansi/:path*",
    "/daftar-harga/:path*",
    "/galeri-acara/:path*",
    "/faq/:path*",
    "/api/price-list/:path*",
    "/admin/paket/:path*",
    "/admin/kalender/:path*",
    "/admin/harga/:path*",
    "/admin/inbox/:path*",
    "/admin/galeri/:path*",
    "/admin/faq/:path*",
  ],
};
