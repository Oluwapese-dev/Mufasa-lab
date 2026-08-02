import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { hasAccessToRoute, getDefaultRouteForRole } from '@/lib/rbac'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const pathname = request.nextUrl.pathname;
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/auth');
  const isPublicRoute = 
    pathname.startsWith('/embed') || 
    pathname.startsWith('/funnel') || 
    pathname.startsWith('/api') || 
    pathname.startsWith('/track') ||
    pathname.startsWith('/_next') ||
    pathname === '/favicon.ico';

  // Fast path for public routes - completely bypass auth checks and cookies
  if (isPublicRoute) {
    if (pathname.startsWith('/embed')) {
      try {
        supabaseResponse.headers.delete('X-Frame-Options');
        supabaseResponse.headers.set('Content-Security-Policy', "frame-ancestors *");
      } catch (e) {}
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder',
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // If there is no user and the route is not /login, and is not public, redirect to /login
  if (!user && !isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (user) {
    // Fetch user role from staff_profiles for real-time accuracy
    const { data: profile } = await supabase
      .from('staff_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    const role = (profile?.role || (user.user_metadata?.role as string) || 'SUPER_ADMIN').toUpperCase();

    // If user is logged in and visits login page, redirect to their home dashboard
    if (isAuthPage) {
      const url = request.nextUrl.clone();
      url.pathname = getDefaultRouteForRole(role);
      return NextResponse.redirect(url);
    }

    // Check Route-level access using RBAC
    if (!hasAccessToRoute(role, pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = getDefaultRouteForRole(role);
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}
