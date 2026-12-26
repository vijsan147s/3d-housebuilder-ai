import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Plus, FolderOpen, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProjectsGrid } from '@/components/dashboard/projects-grid'
import { Separator } from '@/components/ui/separator'

export default async function ProjectsPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: projects, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })

    return (
        <div className="relative min-h-screen">
            {/* Background Decorations */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full -mr-64 -mt-64 opacity-50" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 blur-[120px] rounded-full -ml-64 -mb-64 opacity-50" />
            </div>

            <div className="container mx-auto py-12 px-4 relative z-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider border border-primary/20">
                            <FolderOpen className="w-3 h-3" />
                            Project Library
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                            My Projects
                        </h1>
                        <p className="text-muted-foreground text-lg max-w-xl">
                            Manage and edit your 3D house designs. Choose a project to continue building or start a fresh design.
                        </p>
                    </div>
                    <Link href="/generate">
                        <Button size="lg" className="gradient-primary text-white hover-glow shadow-xl rounded-xl px-8 h-12 text-base font-semibold group">
                            <Plus className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
                            New Design
                        </Button>
                    </Link>
                </div>

                <div className="space-y-8">
                    {projects && projects.length > 0 ? (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                            <ProjectsGrid initialProjects={projects} />
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 px-8 rounded-3xl border border-dashed border-border bg-card/30 backdrop-blur-md text-center max-w-2xl mx-auto border-2">
                            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6 relative">
                                <Plus className="w-10 h-10 text-primary" />
                                <div className="absolute inset-0 bg-primary/5 rounded-full animate-ping scale-110" />
                            </div>
                            <h3 className="text-2xl font-bold mb-3">No projects yet</h3>
                            <p className="text-muted-foreground mb-10 text-lg leading-relaxed">
                                Your project library is empty. Start your first 3D home design with our AI generator or a blank canvas.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                                <Link href="/generate" className="w-full sm:w-auto">
                                    <Button size="lg" className="w-full gradient-primary text-white hover-glow shadow-lg rounded-xl px-8">
                                        <Sparkles className="w-4 h-4 mr-2" />
                                        Generate with AI
                                    </Button>
                                </Link>
                                <Link href="/editor/new" className="w-full sm:w-auto">
                                    <Button size="lg" variant="outline" className="w-full rounded-xl px-8 border-primary/20 hover:bg-primary/5 transition-colors">
                                        Manual Build
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
