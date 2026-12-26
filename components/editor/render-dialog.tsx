'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Sparkles, Loader2, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { toast } from 'sonner'

interface RenderDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    projectId: string
    userTier?: 'free' | 'pro' | 'enterprise'
}

const RESOLUTION_OPTIONS = {
    '1920x1080': { label: 'Full HD (1080p)', tier: 'free' },
    '3840x2160': { label: '4K (2160p)', tier: 'pro' },
    '6144x3160': { label: '6K', tier: 'enterprise' },
}

const QUALITY_OPTIONS = {
    medium: { label: 'Medium', renderTime: '~2 min' },
    high: { label: 'High', renderTime: '~5 min' },
    ultra: { label: 'Ultra', renderTime: '~10 min' },
}

export function RenderDialog({ open, onOpenChange, projectId, userTier = 'free' }: RenderDialogProps) {
    const [resolution, setResolution] = useState('1920x1080')
    const [quality, setQuality] = useState<keyof typeof QUALITY_OPTIONS>('high')
    const [isRendering, setIsRendering] = useState(false)
    const [renderStatus, setRenderStatus] = useState<'idle' | 'queued' | 'processing' | 'completed' | 'failed'>('idle')

    const handleStartRender = async () => {
        setIsRendering(true)
        setRenderStatus('queued')

        try {
            const response = await fetch('/api/render', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    projectId,
                    resolution,
                    quality,
                }),
            })

            if (!response.ok) throw new Error('Failed to start render')

            const data = await response.json()
            toast.success('Render queued successfully!')

            setRenderStatus('processing')

            // Poll for render status (in production, use websockets or server-sent events)
            pollRenderStatus(data.renderJob.id)

        } catch (error) {
            toast.error('Failed to start render')
            console.error(error)
            setRenderStatus('failed')
            setIsRendering(false)
        }
    }

    const pollRenderStatus = async (renderId: string) => {
        const checkStatus = async () => {
            try {
                const response = await fetch('/api/render')
                if (!response.ok) throw new Error('Failed to check status')

                const data = await response.json()
                const render = data.renders?.find((r: { id: string; status: string }) => r.id === renderId)

                if (render) {
                    if (render.status === 'completed') {
                        setRenderStatus('completed')
                        setIsRendering(false)
                        toast.success('Render completed!')
                        return
                    } else if (render.status === 'failed') {
                        setRenderStatus('failed')
                        setIsRendering(false)
                        toast.error('Render failed')
                        return
                    }
                }

                // Continue polling
                setTimeout(checkStatus, 2000)
            } catch (error) {
                console.error('Poll status error:', error)
                setTimeout(checkStatus, 2000)
            }
        }

        checkStatus()
    }

    const getStatusIcon = () => {
        switch (renderStatus) {
            case 'queued':
                return <Clock className="w-4 h-4 text-yellow-500 animate-pulse" />
            case 'processing':
                return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
            case 'completed':
                return <CheckCircle2 className="w-4 h-4 text-green-500" />
            case 'failed':
                return <XCircle className="w-4 h-4 text-red-500" />
            default:
                return null
        }
    }

    const getStatusText = () => {
        switch (renderStatus) {
            case 'queued':
                return 'Queued...'
            case 'processing':
                return 'Rendering...'
            case 'completed':
                return 'Completed!'
            case 'failed':
                return 'Failed'
            default:
                return 'Ready'
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[450px]">
                <DialogHeader>
                    <DialogTitle>High-Resolution Render</DialogTitle>
                    <DialogDescription>
                        Generate a high-quality render of your design
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label>Resolution</Label>
                        <Select value={resolution} onValueChange={setResolution}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(RESOLUTION_OPTIONS).map(([value, config]) => (
                                    <SelectItem
                                        key={value}
                                        value={value}
                                        disabled={
                                            (config.tier === 'pro' && userTier === 'free') ||
                                            (config.tier === 'enterprise' && userTier !== 'enterprise')
                                        }
                                    >
                                        <div className="flex items-center gap-2">
                                            <span>{config.label}</span>
                                            {config.tier !== 'free' && (
                                                <Badge variant="secondary" className="text-xs">
                                                    {config.tier}
                                                </Badge>
                                            )}
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Quality</Label>
                        <Select value={quality} onValueChange={(v) => setQuality(v as keyof typeof QUALITY_OPTIONS)}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(QUALITY_OPTIONS).map(([value, config]) => (
                                    <SelectItem key={value} value={value}>
                                        {config.label} ({config.renderTime})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <Separator />

                    {renderStatus !== 'idle' && (
                        <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
                            {getStatusIcon()}
                            <span className="text-sm font-medium">{getStatusText()}</span>
                        </div>
                    )}

                    <Button
                        onClick={handleStartRender}
                        disabled={isRendering}
                        className="w-full"
                    >
                        {isRendering ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Rendering...
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4 mr-2" />
                                Start Render
                            </>
                        )}
                    </Button>

                    <p className="text-xs text-muted-foreground text-center">
                        Renders are processed in the background. You&apos;ll be notified when complete.
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    )
}
