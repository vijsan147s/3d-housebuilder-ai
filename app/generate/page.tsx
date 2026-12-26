'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sparkles, Loader2, Save, Download, Wand2, Home, Check, Info } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'

interface GeneratedProject {
    modelUrl: string
    previewImageUrl: string
    metadata: {
        dimensions: { width: number; length: number }
        rooms: unknown[]
        style: string
        [key: string]: unknown
    }
}

const styles = [
    { value: 'modern', label: 'Modern', emoji: '🏢', description: 'Clean lines, large windows, and open floor plans.', image: 'https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?w=400&h=300&fit=crop' },
    { value: 'traditional', label: 'Traditional', emoji: '🏡', description: 'Classic aesthetic with gable roofs and cozy details.', image: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=400&h=300&fit=crop' },
    { value: 'contemporary', label: 'Contemporary', emoji: '🏘️', description: 'Innovative designs with varied materials and unique forms.', image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400&h=300&fit=crop' },
    { value: 'minimalist', label: 'Minimalist', emoji: '⬜', description: 'Simple, functional, and clutter-free architecture.', image: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=400&h=300&fit=crop' },
    { value: 'victorian', label: 'Victorian', emoji: '🏰', description: 'Ornate and decorative historical style.', image: 'https://images.unsplash.com/photo-1572120339554-d7262ffec740?w=400&h=300&fit=crop' },
    { value: 'industrial', label: 'Industrial', emoji: '🏭', description: 'Raw materials like brick, metal, and concrete.', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=300&fit=crop' },
]

export default function GeneratePage() {
    const [prompt, setPrompt] = useState('')
    const [style, setStyle] = useState('modern')
    const [resolution, setResolution] = useState('standard')
    const [isGenerating, setIsGenerating] = useState(false)
    const [generatedProject, setGeneratedProject] = useState<GeneratedProject | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    const router = useRouter()

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            toast.error('Please enter a description')
            return
        }

        setIsGenerating(true)
        setGeneratedProject(null)

        try {
            const response = await fetch('/api/generate-house', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt,
                    style,
                    resolution,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Generation failed')
            }

            setGeneratedProject(data.project)
            toast.success('House generated successfully!')
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : 'Failed to generate house')
            console.error('Generation error:', error)
        } finally {
            setIsGenerating(false)
        }
    }

    const handleSave = async () => {
        if (!generatedProject) return

        setIsSaving(true)
        try {
            const response = await fetch('/api/save-project', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: prompt.slice(0, 50),
                    metadata: generatedProject.metadata,
                    previewUrl: generatedProject.previewImageUrl,
                    modelUrl: generatedProject.modelUrl,
                }),
            })

            if (!response.ok) throw new Error('Failed to save')

            const data = await response.json()
            toast.success('Project saved!')
            router.push(`/editor/${data.projectId}`)
        } catch (error) {
            toast.error('Failed to save project')
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="relative min-h-screen">
            {/* Background Decorations */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full -mr-64 -mt-64" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/10 blur-[120px] rounded-full -ml-64 -mb-64" />
            </div>

            <div className="container py-12 max-w-7xl relative z-10">
                {/* Header Section */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12 text-center max-w-3xl mx-auto"
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-4 border border-primary/20">
                        <Sparkles className="w-3 h-3" />
                        Next-Gen AI Generation
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent leading-tight">
                        AI House Generator
                    </h1>
                    <p className="text-lg text-muted-foreground">
                        Describe your architectural vision and watch our AI transform your words into a professional 3D model in seconds.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Left Panel: Configuration (7 cols) */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="lg:col-span-12 xl:col-span-7 space-y-8"
                    >
                        <Card className="glass-panel glass-shadow border-none">
                            <CardHeader>
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg gradient-primary">
                                        <Wand2 className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-xl">Describe Your Dream House</CardTitle>
                                        <CardDescription>The more specific you are, the better the result.</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-4">
                                    <div className="relative group">
                                        <Textarea
                                            id="prompt"
                                            placeholder="E.g., A sprawling modern villa with double-height ceilings, a floating glass staircase, and an infinity pool overlooking a terraced garden..."
                                            className="min-h-[180px] text-lg bg-background/50 border-primary/20 focus:border-primary/50 transition-all rounded-xl p-6 resize-none"
                                            value={prompt}
                                            onChange={(e) => setPrompt(e.target.value)}
                                        />
                                        <div className="absolute bottom-4 right-4 text-xs font-medium text-muted-foreground/60">
                                            {prompt.length} / 1000
                                        </div>
                                    </div>

                                    {/* Style Grid */}
                                    <div className="space-y-3">
                                        <Label className="text-sm font-semibold text-foreground/80">Architectural Style</Label>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                            {styles.map((s) => (
                                                <button
                                                    key={s.value}
                                                    onClick={() => setStyle(s.value)}
                                                    className={cn(
                                                        "group relative overflow-hidden rounded-xl border-2 transition-all p-0 flex flex-col items-start text-left",
                                                        style === s.value
                                                            ? "border-primary bg-primary/5 ring-4 ring-primary/10 shadow-lg"
                                                            : "border-border/50 hover:border-primary/30 hover:bg-muted/50"
                                                    )}
                                                >
                                                    <div className="relative w-full aspect-video">
                                                        <Image
                                                            src={s.image}
                                                            alt={s.label}
                                                            fill
                                                            className={cn(
                                                                "object-cover transition-transform duration-500",
                                                                style === s.value ? "scale-110" : "group-hover:scale-110"
                                                            )}
                                                        />
                                                        {style === s.value && (
                                                            <div className="absolute top-2 right-2 bg-primary text-white p-1 rounded-full">
                                                                <Check className="w-3 h-3" />
                                                            </div>
                                                        )}
                                                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
                                                        <span className="absolute bottom-2 left-2 text-white text-xs font-medium">
                                                            {s.emoji} {s.label}
                                                        </span>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Quality Row */}
                                    <div className="flex flex-col sm:flex-row gap-6 pt-4">
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center gap-2">
                                                <Label htmlFor="quality" className="text-sm font-semibold">Render Quality</Label>
                                                <Info className="w-3.5 h-3.5 text-muted-foreground" />
                                            </div>
                                            <Select value={resolution} onValueChange={setResolution}>
                                                <SelectTrigger id="quality" className="h-11 bg-background/50 border-primary/20 rounded-lg">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="standard" className="rounded-lg py-2">Standard (AI Optimized)</SelectItem>
                                                    <SelectItem value="hd" className="rounded-lg py-2">HD (High Resolution)</SelectItem>
                                                    <SelectItem value="4k" className="rounded-lg py-2">Ultra HD 4K (Premium)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="xl:min-w-[200px] flex items-end">
                                            <Button
                                                onClick={handleGenerate}
                                                disabled={isGenerating || !prompt.trim()}
                                                className="w-full h-11 gradient-primary text-white hover-glow rounded-lg shadow-lg group"
                                            >
                                                {isGenerating ? (
                                                    <>
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                        Creating Model...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Sparkles className="mr-2 h-4 w-4 group-hover:rotate-12 transition-transform" />
                                                        Generate Now
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Right Panel: Preview (5 cols) */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="lg:col-span-12 xl:col-span-5 flex flex-col"
                    >
                        <div className="sticky top-24 space-y-6">
                            <Card className="glass-panel glass-shadow border-none overflow-hidden flex-1 shrink-0">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <div className="space-y-1">
                                        <CardTitle className="text-xl flex items-center gap-2">
                                            <Home className="w-5 h-5 text-primary" />
                                            Live Preview
                                        </CardTitle>
                                        <CardDescription>Architectural Studio View</CardDescription>
                                    </div>
                                </CardHeader>
                                <CardContent className="min-h-[400px] flex flex-col justify-center p-6">
                                    <AnimatePresence mode="wait">
                                        {isGenerating ? (
                                            <motion.div
                                                key="loading"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="flex flex-col items-center justify-center space-y-6 py-12"
                                            >
                                                <div className="relative">
                                                    <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-150 animate-pulse" />
                                                    <Loader2 className="w-16 h-16 animate-spin text-primary relative z-10" />
                                                </div>
                                                <div className="text-center space-y-2">
                                                    <p className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Generating architectural data...</p>
                                                    <p className="text-sm text-muted-foreground">Our AI agents are designing your floorplan and structure.</p>
                                                </div>
                                                <div className="w-full max-w-xs h-2 bg-muted rounded-full overflow-hidden">
                                                    <motion.div
                                                        className="h-full gradient-primary"
                                                        initial={{ width: "0%" }}
                                                        animate={{ width: "100%" }}
                                                        transition={{ duration: 15, ease: "linear" }}
                                                    />
                                                </div>
                                            </motion.div>
                                        ) : generatedProject ? (
                                            <motion.div
                                                key="preview"
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="space-y-6"
                                            >
                                                <div className="relative group">
                                                    <div className="absolute inset-0 gradient-primary opacity-20 blur-xl group-hover:opacity-30 transition-opacity" />
                                                    <div className="relative aspect-video rounded-2xl overflow-hidden border-2 border-primary/20 shadow-2xl">
                                                        <Image
                                                            src={generatedProject.previewImageUrl}
                                                            alt="Generated house"
                                                            fill
                                                            className="object-cover"
                                                            priority
                                                        />
                                                        <div className="absolute bottom-4 left-4 flex gap-2">
                                                            <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-2">
                                                                <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                                                                Rendering Ready
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="glass-panel p-4 rounded-xl border-border/50">
                                                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1">Architecture</p>
                                                        <p className="font-semibold text-sm capitalize">{generatedProject.metadata.style}</p>
                                                    </div>
                                                    <div className="glass-panel p-4 rounded-xl border-border/50">
                                                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1">Scale</p>
                                                        <p className="font-semibold text-sm">{generatedProject.metadata.dimensions.width}m × {generatedProject.metadata.dimensions.length}m</p>
                                                    </div>
                                                </div>

                                                <Button
                                                    onClick={handleSave}
                                                    disabled={isSaving}
                                                    className="w-full h-12 gradient-accent text-white font-bold text-lg hover-glow shadow-xl"
                                                >
                                                    {isSaving ? (
                                                        <>
                                                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                                            Finalizing Project...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Save className="mr-2 h-5 w-5" />
                                                            Enter 3D Editor
                                                        </>
                                                    )}
                                                </Button>
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="empty"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="flex flex-col items-center justify-center space-y-6 py-12 text-center"
                                            >
                                                <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center relative">
                                                    <div className="absolute inset-0 bg-primary/5 rounded-full animate-ping scale-110" />
                                                    <Sparkles className="w-12 h-12 text-primary" />
                                                </div>
                                                <div className="space-y-2">
                                                    <p className="text-xl font-bold text-foreground/80 lowercase">awaiting your vision</p>
                                                    <p className="text-sm text-muted-foreground max-w-[280px]">
                                                        Enter a description to generate a high-fidelity 3D architectural model
                                                    </p>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </CardContent>
                            </Card>

                            {/* Info Card */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                className="glass-panel p-4 rounded-2xl border-primary/10 flex items-start gap-3"
                            >
                                <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                                    <Info className="w-4 h-4" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-semibold">Pro Tip</p>
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        For the best lighting in the 3D editor, include phrases like &quot;large skylights&quot; or &quot;floor-to-ceiling glass walls&quot; in your description.
                                    </p>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    )
}
