import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { accountConfig } from "./lib/accounts/config";

function equivalentLoopbackOrigin(value: string | null, expected: string) {
  if (!value) return false;
  try {
    const actual = new URL(value);
    const configured = new URL(expected);
    const loopback = (hostname: string) =>
      ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
    return (
      actual.protocol === "http:" &&
      configured.protocol === "http:" &&
      loopback(actual.hostname) &&
      loopback(configured.hostname) &&
      actual.port === configured.port
    );
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const config = accountConfig();
  const dev = process.env.NODE_ENV === "development";

  // Fail closed on cross-site mutations, including POSTs to public server actions.
  if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    const host = request.headers.get("host") ?? "";
    const expected = config?.origin ?? "http://" + host;
    const origin = request.headers.get("origin");
    if (
      (origin !== expected &&
        !(config && equivalentLoopbackOrigin(origin, expected))) ||
      request.headers.get("sec-fetch-site") === "cross-site" ||
      (!config &&
        !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host))
    ) {
      return new NextResponse(
        "Open Skill Swapper at its configured address and retry.",
        { status: 403, headers: { "Cache-Control": "no-store" } },
      );
    }
  }
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'nonce-" +
      nonce +
      "' 'strict-dynamic'" +
      (dev ? " 'unsafe-eval'" : ""),
    "style-src 'self' 'unsafe-inline'",
    "connect-src 'self'" + (dev ? " ws: wss:" : ""),
    "img-src 'self' data: blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
  ].join("; ");
  function forward() {
    const headers = new Headers(request.headers);
    headers.set("Content-Security-Policy", csp);
    return NextResponse.next({ request: { headers } });
  }
  let response = forward();
  if (
    config &&
    (request.nextUrl.pathname === "/" ||
      /^\/(sign-in|account|takeoveradmin|lab|teach|questions|explore)(\/|$)/.test(
        request.nextUrl.pathname,
      ))
  ) {
    const client = createServerClient(config.url, config.key, {
      cookieOptions: {
        httpOnly: true,
        secure: config.secure,
        sameSite: "lax",
        path: "/",
      },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (values) => {
          for (const { name, value } of values)
            request.cookies.set(name, value);
          response = forward();
          for (const { name, value, options } of values)
            response.cookies.set(name, value, options);
        },
      },
    });
    await client.auth.getClaims();
  }
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()",
  );
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  if (config?.secure)
    response.headers.set("Strict-Transport-Security", "max-age=31536000");
  return response;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
