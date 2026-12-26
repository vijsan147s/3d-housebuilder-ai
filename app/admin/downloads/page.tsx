'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import { formatBytes } from '@/lib/export/gltf-exporter'

interface Download {
    id: string
    file_type: string
    file_name: string
    file_size: number
    resolution: string
    created_at: string
    users: {
        email: string
    }
}

export default function DownloadsPage() {
    const [downloads, setDownloads] = useState<Download[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        fetchDownloads()
    }, [])

    const fetchDownloads = async () => {
        setIsLoading(true)
        try {
            const response = await fetch('/api/downloads?limit=50')
            if (!response.ok) throw new Error('Failed to fetch downloads')

            const data = await response.json()
            // Note: This would need admin permissions in production
            setDownloads([])
        } catch (error) {
            console.error('Fetch downloads error:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const getFileTypeBadge = (type: string) => {
        switch (type) {
            case 'png':
                return <Badge variant="secondary">PNG</Badge>
            case 'glb':
                return <Badge>GLB</Badge>
            case 'render':
                return <Badge variant="default">Render</Badge>
            default:
                return <Badge variant="outline">{type}</Badge>
        }
    }

    return (
        <div className="p-8 space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Downloads</h1>
                <p className="text-muted-foreground">
                    Monitor platform-wide download activity
                </p>
            </div>

            {/* Downloads Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Recent Downloads</CardTitle>
                    <CardDescription>Latest export activity across all users</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : downloads.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            No downloads yet
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>File Type</TableHead>
                                    <TableHead>File Name</TableHead>
                                    <TableHead>Size</TableHead>
                                    <TableHead>Resolution</TableHead>
                                    <TableHead>Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {downloads.map((download) => (
                                    <TableRow key={download.id}>
                                        <TableCell className="font-medium">{download.users?.email || '-'}</TableCell>
                                        <TableCell>{getFileTypeBadge(download.file_type)}</TableCell>
                                        <TableCell className="text-sm">{download.file_name}</TableCell>
                                        <TableCell className="text-sm">{formatBytes(download.file_size)}</TableCell>
                                        <TableCell className="text-sm">{download.resolution || '-'}</TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                            {format(new Date(download.created_at), 'MMM d, yyyy h:mm a')}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
