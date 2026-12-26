import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { logAdminAction } from '@/lib/auth/admin'

// GET /api/admin/users - List all users
export async function GET(request: Request) {
    try {
        const cookieStore = await cookies()
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                cookies: {
                    get(name: string) {
                        return cookieStore.get(name)?.value
                    },
                },
            }
        )

        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Check if user is admin
        const { data: userData } = await supabase
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single()

        if (userData?.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        // Get query parameters
        const { searchParams } = new URL(request.url)
        const search = searchParams.get('search') || ''
        const role = searchParams.get('role')
        const limit = parseInt(searchParams.get('limit') || '50')
        const offset = parseInt(searchParams.get('offset') || '0')

        // Build query
        let query = supabase
            .from('users')
            .select('*', { count: 'exact' })
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1)

        if (search) {
            query = query.or(`email.ilike.%${search}%,full_name.ilike.%${search}%`)
        }

        if (role) {
            query = query.eq('role', role)
        }

        const { data: users, error, count } = await query

        if (error) {
            console.error('Fetch users error:', error)
            return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
        }

        // Log action
        await logAdminAction('view_users', 'users', undefined, { count: users?.length })

        return NextResponse.json({
            users: users || [],
            total: count || 0,
            limit,
            offset,
        })
    } catch (error) {
        console.error('Admin users API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
