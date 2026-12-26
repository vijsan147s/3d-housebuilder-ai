'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, TrendingUp, Users, FolderOpen, Download } from 'lucide-react'
import { StatCard } from '@/components/admin/stat-card'

interface AnalyticsData {
    totals: {
        users: number
        projects: number
        downloads: number
    }
    growth: {
        users: Record<string, number>
        projects: Record<string, number>
    }
    downloads: {
        byType: Record<string, number>
    }
}

export default function AnalyticsPage() {
    const [data, setData] = useState<AnalyticsData | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        fetchAnalytics()
    }, [])

    const fetchAnalytics = async () => {
        setIsLoading(true)
        try {
            const response = await fetch('/api/admin/analytics')
            if (!response.ok) throw new Error('Failed to fetch analytics')

            const analyticsData = await response.json()
            setData(analyticsData)
        } catch (error) {
            console.error('Fetch analytics error:', error)
        } finally {
            setIsLoading(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
        )
    }

    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
                <p className="text-muted-foreground">
                    Platform usage and growth metrics
                </p>
            </div>

            {/* Key Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <StatCard
                    title="Total Users"
                    value={data?.totals?.users || 0}
                    icon={Users}
                    description="All registered users"
                />
                <StatCard
                    title="Total Projects"
                    value={data?.totals?.projects || 0}
                    icon={FolderOpen}
                    description="Projects created"
                />
                <StatCard
                    title="Total Downloads"
                    value={data?.totals?.downloads || 0}
                    icon={Download}
                    description="Exports generated"
                />
            </div>

            {/* Growth Data */}
            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>User Growth (Last 30 Days)</CardTitle>
                        <CardDescription>New user registrations</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {data?.growth?.users && Object.keys(data.growth.users).length > 0 ? (
                            <div className="space-y-2">
                                {Object.entries(data.growth.users)
                                    .slice(-10)
                                    .map(([date, count]: [string, number]) => (
                                        <div key={date} className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">{date}</span>
                                            <span className="font-medium">{count} users</span>
                                        </div>
                                    ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">No user growth data</p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Project Growth (Last 30 Days)</CardTitle>
                        <CardDescription>New projects created</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {data?.growth?.projects && Object.keys(data.growth.projects).length > 0 ? (
                            <div className="space-y-2">
                                {Object.entries(data.growth.projects)
                                    .slice(-10)
                                    .map(([date, count]: [string, number]) => (
                                        <div key={date} className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">{date}</span>
                                            <span className="font-medium">{count} projects</span>
                                        </div>
                                    ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">No project growth data</p>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Downloads by Type */}
            <Card>
                <CardHeader>
                    <CardTitle>Downloads by Type</CardTitle>
                    <CardDescription>Export format distribution</CardDescription>
                </CardHeader>
                <CardContent>
                    {data?.downloads?.byType && Object.keys(data.downloads.byType).length > 0 ? (
                        <div className="grid gap-4 sm:grid-cols-3">
                            {Object.entries(data.downloads.byType).map(([type, count]: [string, number]) => (
                                <div key={type} className="p-4 border rounded-lg">
                                    <div className="text-sm font-medium text-muted-foreground uppercase">{type}</div>
                                    <div className="text-2xl font-bold mt-1">{count}</div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">No download data</p>
                    )}
                </CardContent>
            </Card>

            {/* Note about enhanced analytics */}
            <Card className="border-dashed">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" />
                        Enhanced Analytics
                    </CardTitle>
                    <CardDescription>
                        Advanced charts and visualizations will be added using Recharts library.
                        This includes line charts for growth trends, pie charts for user distribution,
                        and bar charts for download statistics.
                    </CardDescription>
                </CardHeader>
            </Card>
        </div>
    )
}
