import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const pathname = request.nextUrl.pathname;
  const isAuthPage = pathname.startsWith('/login');
  const isPublicRoute = 
    pathname.startsWith('/embed') || 
    pathname.startsWith('/funnel') || 
    pathname.startsWith('/api') || 
    pathname.startsWith('/track');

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

  let userRole = request.cookies.get('mufasa_user_role')?.value

  if (user && !userRole) {
    const { data: profile } = await supabase
      .from('staff_profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    userRole = profile?.role || (user.user_metadata?.role as string) || 'SUPER_ADMIN'
  }

  const role = userRole || 'SUPER_ADMIN'


  // Restrict HUB_MANAGER from accessing main app / non-hub routes
  if (user && role === 'HUB_MANAGER' && !pathname.startsWith('/hub') && !isAuthPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/hub'
    return NextResponse.redirect(url)
  }

  // Restrict NON-HUB users from accessing hub routes (optional security safeguard)
  if (user && role !== 'HUB_MANAGER' && role !== 'SUPER_ADMIN' && pathname.startsWith('/hub')) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  // If there is a user and the route is /login, redirect to / (or their dashboard)
  if (user && isAuthPage) {
    const url = request.nextUrl.clone()
    switch (role) {
      case 'CALL_CENTER_AGENT':
      case 'CALL_CENTER_SUPERVISOR':
        url.pathname = '/call-center'
        break
      case 'HUB_MANAGER':
        url.pathname = '/hub'
        break
      case 'DELIVERY_DRIVER':
        url.pathname = '/driver'
        break
      case 'WAREHOUSE_MANAGER':
      case 'INVENTORY_CLERK':
        url.pathname = '/warehouse'
        break
      default:
        url.pathname = '/'
    }
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
