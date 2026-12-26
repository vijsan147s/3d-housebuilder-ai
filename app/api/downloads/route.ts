import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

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
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        // Get query parameters
        const { searchParams } = new URL(request.url)
        const limit = parseInt(searchParams.get('limit') || '50')
        const offset = parseInt(searchParams.get('offset') || '0')
        const fileType = searchParams.get('type')

        // Build query
        let query = supabase
            .from('downloads')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1)

        if (fileType) {
            query = query.eq('file_type', fileType)
        }

        const { data, error, count } = await query

        if (error) {
            console.error('Fetch downloads error:', error)
            return NextResponse.json(
                { error: 'Failed to fetch downloads' },
                { status: 500 }
            )
        }

        return NextResponse.json({
            downloads: data,
            total: count,
            limit,
            offset
        })

    } catch (error) {
        console.error('Download history error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function POST(request: Request) {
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
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const body = await request.json()
        const { projectId, fileType, fileName, fileSize, resolution, fileUrl, metadata } = body

        // Track download
        const { data, error } = await supabase
            .from('downloads')
            .insert({
                user_id: user.id,
                project_id: projectId,
                file_type: fileType,
                file_name: fileName,
                file_size: fileSize,
                resolution,
                file_url: fileUrl,
                status: 'completed',
                metadata: metadata || {}
            })
            .select()
            .single()

        if (error) {
            console.error('Track download error:', error)
            return NextResponse.json(
                { error: 'Failed to track download' },
                { status: 500 }
            )
        }

        return NextResponse.json({ download: data })

    } catch (error) {
        console.error('Track download error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
