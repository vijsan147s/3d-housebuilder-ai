'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Download, FileImage, Box, Image, ExternalLink, Loader2 } from 'lucide-react'
import { formatBytes } from '@/lib/export/gltf-exporter'
import { format } from 'date-fns'
import { toast } from 'sonner'

interface DownloadItem {
    id: string
    file_type: string
    file_name: string
    file_size: number
    resolution: string
    file_url: string
    status: string
    created_at: string
}

export function DownloadsPanel() {
    const [downloads, setDownloads] = useState<DownloadItem[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        fetchDownloads()
    }, [])

    const fetchDownloads = async () => {
        try {
            const response = await fetch('/api/downloads?limit=20')
            if (!response.ok) throw new Error('Failed to fetch downloads')

            const data = await response.json()
            setDownloads(data.downloads || [])
        } catch (error) {
            console.error('Fetch downloads error:', error)
            toast.error('Failed to load download history')
        } finally {
            setIsLoading(false)
        }
    }

    const getFileIcon = (fileType: string) => {
        switch (fileType) {
            case 'png':
                return <FileImage className="w-5 h-5 text-blue-500" />
            case 'glb':
                return <Box className="w-5 h-5 text-purple-500" />
            case 'render':
                return <Image className="w-5 h-5 text-green-500" />
            default:
                return <Download className="w-5 h-5" />
        }
    }

    const getFileTypeLabel = (fileType: string) => {
        switch (fileType) {
            case 'png':
                return 'Screenshot'
            case 'glb':
                return '3D Model'
            case 'render':
                return 'Render'
            default:
                return fileType.toUpperCase()
        }
    }

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Download History</CardTitle>
                    <CardDescription>Your exported files</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Download History</CardTitle>
                <CardDescription>
                    {downloads.length} {downloads.length === 1 ? 'export' : 'exports'}
                </CardDescription>
            </CardHeader>
            <CardContent>
                {downloads.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        <Download className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No exports yet</p>
                        <p className="text-sm mt-1">Export your designs to see them here</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {downloads.map((download) => (
                            <div key={download.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                                <div className="flex items-center gap-3 flex-1">
                                    {getFileIcon(download.file_type)}
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <p className="font-medium text-sm">{download.file_name || 'Untitled'}</p>
                                            <Badge variant="secondary" className="text-xs">
                                                {getFileTypeLabel(download.file_type)}
                                            </Badge>
                                        </div>
                                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                                            {download.resolution && <span>{download.resolution}</span>}
                                            {download.file_size && (
                                                <>
                                                    <span>•</span>
                                                    <span>{formatBytes(download.file_size)}</span>
                                                </>
                                            )}
                                            <span>•</span>
                                            <span>{format(new Date(download.created_at), 'MMM d, yyyy')}</span>
                                        </div>
                                    </div>
                                </div>
                                {download.file_url && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => window.open(download.file_url, '_blank')}
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                    </Button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
