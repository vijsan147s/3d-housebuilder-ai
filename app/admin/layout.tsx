import { redirect } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { AdminNav } from '@/components/admin/admin-nav'
import { isAdmin } from '@/lib/auth/admin'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // Server-side admin check
    const admin = await isAdmin()

    if (!admin) {
        redirect('/')
    }

    return (
        <div className="flex h-screen overflow-hidden">
            <AdminNav />
            <main className="flex-1 overflow-y-auto bg-background">
                {children}
            </main>
        </div>
    )
}
