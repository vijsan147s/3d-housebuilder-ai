import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const createClient = (request: NextRequest) => {
    // Create an unmodified response
    let supabaseResponse = NextResponse.next({
        request: {
            headers: request.headers,
        },
    })

    const supabase = createServerClient(
        supabaseUrl!,
        supabaseKey!,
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
        },
    )

    return { supabase, response: supabaseResponse }
}

export async function middleware(request: NextRequest) {
    // Skip auth check if Supabase is not configured
    if (!supabaseUrl || !supabaseKey) {
        console.log('Supabase not configured - skipping auth check')
        return NextResponse.next({
            request: {
                headers: request.headers,
            },
        })
    }

    const { supabase, response } = createClient(request)

    const {
        data: { user },
        error
    } = await supabase.auth.getUser()

    if (error) {
        console.error('Auth error in middleware:', error.message)

        // If the refresh token is invalid or not found, we should ensure the user is treated as logged out
        if (error.message.includes('Refresh Token Not Found') || error.message.includes('invalid refresh token')) {
            console.warn('Invalid refresh token detected - treating as logged out')
        }
    }

    // Protected routes
    const protectedRoutes = ['/generate', '/editor', '/projects', '/expert', '/admin']
    const isProtectedRoute = protectedRoutes.some((route) =>
        request.nextUrl.pathname.startsWith(route)
    )

    // Redirect to login if accessing protected route without authentication
    if (isProtectedRoute && !user) {
        const redirectUrl = request.nextUrl.clone()
        redirectUrl.pathname = '/login'
        redirectUrl.searchParams.set('redirect', request.nextUrl.pathname)
        return NextResponse.redirect(redirectUrl)
    }

    // Admin route protection
    if (request.nextUrl.pathname.startsWith('/admin')) {
        if (!user) {
            return NextResponse.redirect(new URL('/login', request.url))
        }

        const { data: userData } = await supabase
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single()

        if (userData?.role !== 'admin') {
            return NextResponse.redirect(new URL('/', request.url))
        }
    }

    // Redirect authenticated users away from auth pages
    const authRoutes = ['/login', '/signup']
    const isAuthRoute = authRoutes.some((route) =>
        request.nextUrl.pathname.startsWith(route)
    )

    if (isAuthRoute && user && user.aud === 'authenticated') {
        return NextResponse.redirect(new URL('/', request.url))
    }

    return response
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
