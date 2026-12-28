import type { NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

// Proxy Next.js 16 (ancien middleware.ts) : garde la session Supabase à jour.
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Toutes les pages, sauf les fichiers statiques et les images
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
