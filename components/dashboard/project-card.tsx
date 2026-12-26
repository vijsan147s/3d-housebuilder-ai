'use client'

import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { MoreVertical, Pencil, Trash2, Eye, Globe, Lock, Clock, ArrowUpRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface ProjectCardProps {
    project: {
        id: string
        title: string
        updated_at: string
        preview_url?: string | null
        is_public: boolean
    }
    onDeleteSuccess?: () => void
}

export function ProjectCard({ project, onDeleteSuccess }: ProjectCardProps) {
    const [isDeleting, setIsDeleting] = useState(false)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
            return
        }

        setIsDeleting(true)
        try {
            const response = await fetch(`/api/projects/${project.id}`, {
                method: 'DELETE',
            })

            if (!response.ok) throw new Error('Failed to delete')

            toast.success('Project deleted')
            onDeleteSuccess?.()
        } catch (error) {
            toast.error('Failed to delete project')
            console.error(error)
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <Card className="group relative overflow-hidden transition-all duration-300 hover:shadow-2xl border-primary/10 bg-card/40 backdrop-blur-md glass-panel">
            {/* Hover Overlay */}
            <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary via-accent to-primary scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left z-20" />

            <Link href={`/editor/${project.id}`} className="block relative aspect-video w-full bg-muted overflow-hidden">
                {project.preview_url ? (
                    <img
                        src={project.preview_url}
                        alt={project.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted/50 group-hover:from-primary/10 group-hover:to-accent/10 transition-colors">
                        <Eye className="w-10 h-10 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                    </div>
                )}

                {/* Visual Badges */}
                <div className="absolute top-3 left-3 flex gap-2 z-10">
                    <Badge className={cn(
                        "font-bold text-[10px] uppercase tracking-tighter px-2 py-0.5 rounded-lg backdrop-blur-md border-none",
                        project.is_public ? "bg-green-500/20 text-green-400" : "bg-blue-500/20 text-blue-400"
                    )}>
                        {project.is_public ? <Globe className="w-3 h-3 mr-1" /> : <Lock className="w-3 h-3 mr-1" />}
                        {project.is_public ? 'Public' : 'Private'}
                    </Badge>
                </div>

                {/* Hover Quick Action */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                        <Button size="sm" className="bg-white text-black hover:bg-white/90 rounded-full font-bold">
                            Open Editor
                            <ArrowUpRight className="ml-1.5 w-3.5 h-3.5" />
                        </Button>
                    </div>
                </div>
            </Link>

            <CardHeader className="p-5 pb-2">
                <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                        <CardTitle className="text-lg font-bold truncate group-hover:text-primary transition-colors">
                            <Link href={`/editor/${project.id}`}>
                                {project.title || "Untitled Project"}
                            </Link>
                        </CardTitle>
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-primary/10 hover:text-primary transition-colors shrink-0" disabled={isDeleting}>
                                <MoreVertical className="w-4 h-4" />
                                <span className="sr-only">Open menu</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="glass-panel backdrop-blur-xl border-primary/10">
                            <DropdownMenuItem asChild>
                                <Link href={`/editor/${project.id}`} className="cursor-pointer">
                                    <Pencil className="w-4 h-4 mr-2" />
                                    Edit Design
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="text-destructive focus:text-destructive cursor-pointer"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleDelete();
                                }}
                                disabled={isDeleting}
                            >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete Permanently
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </CardHeader>

            <CardFooter className="p-5 pt-0 mt-auto flex items-center justify-between">
                <div className="flex items-center text-[10px] text-muted-foreground font-medium">
                    <Clock className="w-3 h-3 mr-1.5 opacity-60" />
                    Updated {mounted ? formatDistanceToNow(new Date(project.updated_at), { addSuffix: true }) : 'recent'}
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={`/editor/${project.id}`}>
                        <ArrowUpRight className="w-4 h-4 text-primary" />
                    </Link>
                </div>
            </CardFooter>
        </Card>
    )
}
