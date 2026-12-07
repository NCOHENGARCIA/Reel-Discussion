import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    ok: true,
    services: {
      reelWatcherPath: process.env.REEL_WATCHER_DIR ?? "tools/reel-watcher",
      localVideoMode: true,
    },
  }, { headers: { "Cache-Control": "no-store" } });
}
