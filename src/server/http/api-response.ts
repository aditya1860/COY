import "server-only";
import { NextResponse } from "next/server";

export const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
  Expires: "0",
} as const;

export function jsonPrivate<T>(body: T, status = 200): NextResponse<T> {
  return NextResponse.json(body, {
    status,
    headers: PRIVATE_NO_STORE_HEADERS,
  });
}

export function jsonError(
  status: number,
  code: string,
  message: string
): NextResponse<{ error: string; code: string }> {
  return NextResponse.json(
    { error: message, code },
    {
      status,
      headers: PRIVATE_NO_STORE_HEADERS,
    }
  );
}

/**
 * Verifies same-origin for state-mutating requests when an Origin header is supplied
 * by a browser. Allows non-browser same-host requests without Origin (e.g. curl/tests).
 */
export function isSameOriginMutation(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) {
    return false;
  }

  try {
    const originUrl = new URL(origin);
    return originUrl.host === host;
  } catch {
    return false;
  }
}
