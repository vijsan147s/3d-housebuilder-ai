import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { StatCard } from '@/components/admin/stat-card'
import { Users, FolderOpen, Download, TrendingUp, Database, Zap } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface RecentUser {
    id: string
    email: string
    created_at: string
}

interface RecentProject {
    id: string
    title?: string
    created_at: string
    user_id: string
}

export default async function AdminDashboard() {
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

    // Fetch statistics
    const [
        { count: totalUsers },
        { count: totalProjects },
        { count: totalDownloads },
        { data: recentUsers },
        { data: recentProjects }
    ] = await Promise.all([
        supabase.from('users').select('*', { count: 'exact', head: true }),
        supabase.from('projects').select('*', { count: 'exact', head: true }),
        supabase.from('downloads').select('*', { count: 'exact', head: true }),
        supabase.from('users').select('id, email, created_at').order('created_at', { ascending: false }).limit(5),
        supabase.from('projects').select('id, title, created_at, user_id').order('created_at', { ascending: false }).limit(5)
    ])

    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                <p className="text-muted-foreground">
                    Overview of your 3D HouseBuilder AI platform
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <StatCard
                    title="Total Users"
                    value={totalUsers || 0}
                    icon={Users}
                    description="Registered accounts"
                    trend={{ value: 12, label: 'from last month' }}
                />
                <StatCard
                    title="Total Projects"
                    value={totalProjects || 0}
                    icon={FolderOpen}
                    description="Created designs"
                    trend={{ value: 8, label: 'from last month' }}
                />
                <StatCard
                    title="Total Downloads"
                    value={totalDownloads || 0}
                    icon={Download}
                    description="Exports generated"
                />
                <StatCard
                    title="Active Users"
                    value="-"
                    icon={TrendingUp}
                    description="Last 7 days"
                />
                <StatCard
                    title="Storage Used"
                    value="-"
                    icon={Database}
                    description="Total storage"
                />
                <StatCard
                    title="API Calls"
                    value="-"
                    icon={Zap}
                    description="Today"
                />
            </div>

            {/* Recent Activity */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Recent Users */}
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Signups</CardTitle>
                        <CardDescription>Latest user registrations</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {recentUsers && recentUsers.length > 0 ? (
                            <div className="space-y-3">
                                {recentUsers.map((user: RecentUser) => (
                                    <div key={user.id} className="flex items-center justify-between text-sm">
                                        <span className="font-medium">{user.email}</span>
                                        <span className="text-muted-foreground">
                                            {new Date(user.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">No users yet</p>
                        )}
                    </CardContent>
                </Card>

                {/* Recent Projects */}
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Projects</CardTitle>
                        <CardDescription>Latest project creations</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {recentProjects && recentProjects.length > 0 ? (
                            <div className="space-y-3">
                                {recentProjects.map((project: RecentProject) => (
                                    <div key={project.id} className="flex items-center justify-between text-sm">
                                        <span className="font-medium truncate">{project.title || 'Untitled'}</span>
                                        <span className="text-muted-foreground">
                                            {new Date(project.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">No projects yet</p>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>Common admin tasks</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-2 sm:grid-cols-2 md:grid-cols-4">
                    <Link href="/admin/users" className="p-4 rounded-lg border hover:bg-muted transition-colors text-center">
                        <Users className="w-6 h-6 mx-auto mb-2 text-primary" />
                        <p className="text-sm font-medium">Manage Users</p>
                    </Link>
                    <Link href="/admin/projects" className="p-4 rounded-lg border hover:bg-muted transition-colors text-center">
                        <FolderOpen className="w-6 h-6 mx-auto mb-2 text-primary" />
                        <p className="text-sm font-medium">View Projects</p>
                    </Link>
                    <Link href="/admin/analytics" className="p-4 rounded-lg border hover:bg-muted transition-colors text-center">
                        <TrendingUp className="w-6 h-6 mx-auto mb-2 text-primary" />
                        <p className="text-sm font-medium">Analytics</p>
                    </Link>
                    <Link href="/admin/system" className="p-4 rounded-lg border hover:bg-muted transition-colors text-center">
                        <Zap className="w-6 h-6 mx-auto mb-2 text-primary" />
                        <p className="text-sm font-medium">System Health</p>
                    </Link>
                </CardContent>
            </Card>
        </div>
    )
}
