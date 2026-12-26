import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Sparkles,
  Pencil,
  Palette,
  Home as HomeIcon,
  FolderOpen,
  DollarSign,
  ArrowRight,
  Zap,
  Shield,
  Users
} from 'lucide-react'

export default function HomePage() {
  const categories = [
    {
      title: '🎨 Generate',
      description: 'Create stunning 3D houses from text prompts',
      href: '/generate',
      icon: Sparkles,
      gradient: 'gradient-primary',
    },
    {
      title: '✏️ Editor',
      description: 'Professional 3D editing tools',
      href: '/projects',
      icon: Pencil,
      gradient: 'gradient-secondary',
    },
    {
      title: '🏠 Interior',
      description: 'AI-powered interior design',
      href: '/generate?type=interior',
      icon: Palette,
      gradient: 'gradient-accent',
    },
    {
      title: '🌳 Exterior',
      description: 'Beautiful exterior designs',
      href: '/generate?type=exterior',
      icon: HomeIcon,
      gradient: 'gradient-warm',
    },
    {
      title: '📁 Projects',
      description: 'Manage your creations',
      href: '/projects',
      icon: FolderOpen,
      gradient: 'gradient-cool',
    },
  ]

  const features = [
    {
      icon: Zap,
      title: 'AI-Powered Generation',
      description: 'Transform your ideas into detailed 3D models in seconds',
    },
    {
      icon: Pencil,
      title: 'Professional Editor',
      description: 'Full-featured 3D editor with intuitive controls',
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Your designs are safe with enterprise-grade security',
    },
    {
      icon: Users,
      title: 'Expert Support',
      description: 'Request human expert assistance anytime',
    },
  ]

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32 lg:pb-32">
        <div className="absolute inset-0 animated-gradient opacity-30 dark:opacity-20"></div>
        <div className="container relative z-10">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent">
              Design Your Dream Home
              <br />
              with AI
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground max-w-2xl mx-auto">
              The most advanced AI-powered 3D home design platform. Generate, edit, and export
              professional-quality house models in minutes, not days.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button size="lg" asChild className="gradient-primary text-white hover-glow text-lg px-8 py-6">
                <Link href="/generate">
                  Start Creating
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="text-lg px-8 py-6">
                <Link href="/projects">View Projects</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
              Everything You Need
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Professional tools and AI assistance to bring your architectural vision to life
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group relative rounded-2xl border bg-card p-6 hover-glow transition-all"
              >
                <div className={`mb-4 inline-flex p-3 rounded-xl ${index % 2 === 0 ? 'gradient-primary' : 'gradient-accent'
                  }`}>
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category Cards */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
              Explore Categories
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Choose from our powerful tools to start designing
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category, index) => (
              <Link
                key={index}
                href={category.href}
                className="group block"
              >
                <Card className="h-full transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl border-2 hover:border-primary/50">
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-xl ${category.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <category.icon className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-xl">{category.title}</CardTitle>
                    <CardDescription className="text-base">
                      {category.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-sm font-medium text-primary group-hover:gap-2 transition-all">
                      Get started
                      <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 gradient-cool opacity-20"></div>
        <div className="container relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-5xl mb-6">
              Ready to Build Your Dream Home?
            </h2>
            <p className="text-lg text-muted-foreground mb-10">
              Join thousands of architects, designers, and homeowners creating amazing 3D designs
            </p>
            <Button size="lg" asChild className="gradient-primary text-white hover-glow text-lg px-10 py-6">
              <Link href="/signup">
                Get Started Free
                <Sparkles className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <p className="mt-6 text-sm text-muted-foreground">
              Free tier includes 3 generations per day • No credit card required
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
