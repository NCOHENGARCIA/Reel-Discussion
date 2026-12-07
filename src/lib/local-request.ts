import type { NextRequest } from "next/server";

const loopbackHosts = new Set(["localhost", "127.0.0.1", "::1"]);

export function isLocalRequest(request: Pick<NextRequest, "nextUrl" | "headers">): boolean {
  const hostName = request.nextUrl.hostname.replace(/^\[|\]$/g, "");
  if (!loopbackHosts.has(hostName)) return false;

  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const originHost = new URL(origin).hostname.replace(/^\[|\]$/g, "");
    return loopbackHosts.has(originHost) && originHost === hostName;
  } catch {
    return false;
  }
}
