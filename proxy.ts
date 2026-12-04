import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const BLOCKED_BOT_UA_RE =
  /python-requests|aiohttp|httpx|curl\/|wget\/|scrapy|go-http-client|libwww-perl|node-fetch|undici|axios\/|gptbot|chatgpt-user|claudebot|anthropic-ai|ccbot|bytespider|amazonbot|perplexitybot|applebot-extended|meta-externalagent|semrushbot|ahrefsbot|mj12bot|dotbot|petalbot|dataforseobot|headlesschrome|phantomjs|playwright|puppeteer|selenium/i;

function isBlockedBot(request: NextRequest): boolean {
  const ua = request.headers.get("user-agent")?.trim() || "";
  if (!ua) return true;
  return BLOCKED_BOT_UA_RE.test(ua);
}

function hasSupabaseAuthCookie(cookies: Array<{ name: string }>): boolean {
  return cookies.some(
    (c) => c.name.startsWith("sb-") && c.name.includes("-auth-token")
  );
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (isBlockedBot(request)) {
    return new NextResponse("Forbidden", {
      status: 403,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const isAdminRoute = pathname.startsWith("/admin");
  const isPublicAdminRoute =
    pathname === "/admin/login" ||
    pathname === "/admin/setup" ||
    pathname === "/admin/reset-password";

  const hasAuthCookie = hasSupabaseAuthCookie(request.cookies.getAll());

  if (!hasAuthCookie) {
    if (isAdminRoute && !isPublicAdminRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isAdminRoute && !isPublicAdminRoute && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/mi-cuenta/:path*", "/reservar/:path*"],
};
