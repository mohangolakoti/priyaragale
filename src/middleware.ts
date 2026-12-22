import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

async function isAdminEmail(email: string): Promise<boolean> {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) return false;

  const normalized = email.toLowerCase().trim();
  const endpoint = `${url.replace(/\/+$/, "")}/rest/v1/admins?select=email&email=ilike.${encodeURIComponent(
    normalized
  )}&limit=1`;

  const res = await fetch(endpoint, {
    headers: {
      apikey: secretKey,
      Authorization: `Bearer ${secretKey}`,
    },
    cache: "no-store",
  });

  if (!res.ok) return false;
  const rows = (await res.json()) as Array<{ email: string }>;
  return rows.length > 0;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isLoginPage = pathname === "/admin/login";
  const isApiAdmin = pathname.startsWith("/api/admin/");
  const isExemptApi =
    pathname === "/api/admin/verify" || pathname === "/api/admin/logout";

  if (isExemptApi) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    if (isLoginPage) return response;
    if (isApiAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: Array<{
          name: string;
          value: string;
          options?: CookieOptions;
        }>
      ) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({
          request: { headers: request.headers },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const authorized =
    user?.email ? await isAdminEmail(user.email).catch(() => false) : false;

  if (isLoginPage) {
    if (authorized) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return response;
  }

  if (!authorized) {
    if (isApiAdmin) {
      return NextResponse.json(
        { error: user ? "Forbidden" : "Unauthorized" },
        { status: user ? 403 : 401 }
      );
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
