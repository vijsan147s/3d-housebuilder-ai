import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

//GET /api/admin/analytics - Get analytics data
export async function GET() {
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

        // Fetch analytics data
        const [
            { count: totalUsers },
            { count: totalProjects },
            { count: totalDownloads },
            { data: userGrowth },
            { data: projectGrowth },
            { data: downloadsByType }
        ] = await Promise.all([
            supabase.from('users').select('*', { count: 'exact', head: true }),
            supabase.from('projects').select('*', { count: 'exact', head: true }),
            supabase.from('downloads').select('*', { count: 'exact', head: true }),
            // User growth (last 30 days)
            supabase.from('users')
                .select('created_at')
                .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
                .order('created_at', { ascending: true }),
            // Project growth (last 30 days)
            supabase.from('projects')
                .select('created_at')
                .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
                .order('created_at', { ascending: true }),
            // Downloads by type
            supabase.from('downloads').select('file_type')
        ])

        // Process user growth data
        const usersByDay = userGrowth?.reduce((acc: Record<string, number>, user: { created_at: string }) => {
            const date = new Date(user.created_at).toISOString().split('T')[0]
            acc[date] = (acc[date] || 0) + 1
            return acc
        }, {} as Record<string, number>)

        // Process project growth data
        const projectsByDay = projectGrowth?.reduce((acc: Record<string, number>, project: { created_at: string }) => {
            const date = new Date(project.created_at).toISOString().split('T')[0]
            acc[date] = (acc[date] || 0) + 1
            return acc
        }, {} as Record<string, number>)

        // Process downloads by type
        const downloadTypeCount = downloadsByType?.reduce((acc: Record<string, number>, download: { file_type: string }) => {
            acc[download.file_type] = (acc[download.file_type] || 0) + 1
            return acc
        }, {} as Record<string, number>)

        return NextResponse.json({
            totals: {
                users: totalUsers || 0,
                projects: totalProjects || 0,
                downloads: totalDownloads || 0,
            },
            growth: {
                users: usersByDay || {},
                projects: projectsByDay || {},
            },
            downloads: {
                byType: downloadTypeCount || {},
            },
        })
    } catch (error) {
        console.error('Admin analytics API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
