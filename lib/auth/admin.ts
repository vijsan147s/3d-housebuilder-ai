import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * Check if the current user is an admin
 */
export async function isAdmin(): Promise<boolean> {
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

        if (!user) return false

        // Check user role from database
        const { data: userData } = await supabase
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single()

        return userData?.role === 'admin'
    } catch (error) {
        console.error('Admin check error:', error)
        return false
    }
}

/**
 * Get current admin user or throw error
 */
export async function requireAdmin() {
    const admin = await isAdmin()
    if (!admin) {
        throw new Error('Unauthorized: Admin access required')
    }
    return true
}

/**
 * Log admin action to audit trail
 */
export async function logAdminAction(
    action: string,
    targetType?: string,
    targetId?: string,
    metadata?: Record<string, unknown>
) {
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

        if (!user) return

        await supabase.from('admin_logs').insert({
            admin_id: user.id,
            action,
            target_type: targetType,
            target_id: targetId,
            metadata: metadata || {},
        })
    } catch (error) {
        console.error('Admin log error:', error)
    }
}
