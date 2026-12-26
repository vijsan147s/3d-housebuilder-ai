'use client'

import { useEffect, useState, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Loader2, Database, HardDrive, Activity, RefreshCw, CheckCircle2, XCircle } from 'lucide-react'

export default function SystemPage() {
    const [isLoading, setIsLoading] = useState(true)
    const [metrics, setMetrics] = useState({
        dbConnected: true,
        dbSize: '-',
        storageUsed: '-',
        apiStatus: 'healthy',
    })

    const fetchSystemMetrics = useCallback(async () => {
        setIsLoading(true)
        try {
            // Simulate system metrics (in production, these would be real API calls)
            setTimeout(() => {
                setMetrics({
                    dbConnected: true,
                    dbSize: '125 MB',
                    storageUsed: '2.4 GB',
                    apiStatus: 'healthy',
                })
                setIsLoading(false)
            }, 500)
        } catch (error) {
            console.error('Fetch system metrics error:', error)
            setIsLoading(false)
        }
    }, [])

    // Fetch metrics on mount
    useEffect(() => {
        void fetchSystemMetrics()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">System Health</h1>
                    <p className="text-muted-foreground">
                        Monitor system status and performance
                    </p>
                </div>
                <Button onClick={fetchSystemMetrics} disabled={isLoading}>
                    <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {/* Status Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Database</CardTitle>
                        <Database className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2">
                            {metrics.dbConnected ? (
                                <>
                                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                                    <Badge variant="default" className="bg-green-500">Connected</Badge>
                                </>
                            ) : (
                                <>
                                    <XCircle className="w-5 h-5 text-red-500" />
                                    <Badge variant="destructive">Disconnected</Badge>
                                </>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                            Size: {metrics.dbSize}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Storage</CardTitle>
                        <HardDrive className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{metrics.storageUsed}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Supabase Storage
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">API Status</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                            <Badge variant="default" className="bg-green-500">Healthy</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                            All endpoints operational
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Activity */}
            <Card>
                <CardHeader>
                    <CardTitle>Recent Admin Activity</CardTitle>
                    <CardDescription>Latest admin actions and logs</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-sm text-muted-foreground text-center py-8">
                        Admin activity logs will appear here
                    </div>
                </CardContent>
            </Card>

            {/* System Information */}
            <Card>
                <CardHeader>
                    <CardTitle>System Information</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <div className="text-sm font-medium">Environment</div>
                            <div className="text-sm text-muted-foreground">Development</div>
                        </div>
                        <div>
                            <div className="text-sm font-medium">Node Version</div>
                            <div className="text-sm text-muted-foreground">{process.version || 'Unknown'}</div>
                        </div>
                        <div>
                            <div className="text-sm font-medium">Next.js Version</div>
                            <div className="text-sm text-muted-foreground">15.x</div>
                        </div>
                        <div>
                            <div className="text-sm font-medium">Database</div>
                            <div className="text-sm text-muted-foreground">Supabase PostgreSQL</div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
