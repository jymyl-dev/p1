import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(
  request: NextRequest,
): Promise<NextResponse> {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll(): { name: string; value: string }[] {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: object }[]): void {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Public routes that don't require authentication
  const publicPaths = ["/login"];
  const isPublicPath = publicPaths.some((path) => request.nextUrl.pathname.startsWith(path));

  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    // Auth service unreachable — allow public paths, redirect others to login
    if (isPublicPath) return supabaseResponse;
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (!user && !isPublicPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (user && isPublicPath) {
    // Redirect authenticated users away from login
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  // Role-based route protection
  if (user) {
    const userRole = (user.app_metadata?.user_role as string | undefined) ?? "";
    const pathname = request.nextUrl.pathname;

    const roleRouteMap: Record<string, string> = {
      "/super-admin": "super_admin",
      "/admin": "admin",
      "/employee": "employee",
    };

    for (const [routePrefix, requiredRole] of Object.entries(roleRouteMap)) {
      if (pathname.startsWith(routePrefix) && userRole !== requiredRole) {
        const url = request.nextUrl.clone();
        // Redirect to their appropriate dashboard
        if (userRole === "super_admin") url.pathname = "/super-admin/dashboard";
        else if (userRole === "admin") url.pathname = "/admin/dashboard";
        else if (userRole === "employee") url.pathname = "/employee/dashboard";
        else url.pathname = "/login";
        return NextResponse.redirect(url);
      }
    }
  }

  return supabaseResponse;
}
