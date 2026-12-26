import { Suspense } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Lock, ArrowLeft, Loader2 } from 'lucide-react'
import { LoginForm } from '@/components/auth/login-form'

function LoginContent() {
    return (
        <div className="relative z-10 w-full max-w-md">
            {/* Back Button */}
            <Link
                href="/"
                className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to home
            </Link>

            <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardHeader className="space-y-1">
                    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4">
                        <Lock className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
                    <CardDescription>
                        Sign in to your account to continue
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <LoginForm />
                </CardContent>
                <CardFooter className="flex flex-col space-y-4">
                    <div className="text-sm text-center text-muted-foreground">
                        Don&apos;t have an account?{' '}
                        <Link href="/signup" className="text-primary hover:underline font-medium">
                            Sign up
                        </Link>
                    </div>
                </CardFooter>
            </Card>

            <p className="text-center text-xs text-muted-foreground mt-6">
                By signing in, you agree to our{' '}
                <Link href="/terms" className="hover:text-foreground underline">
                    Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="hover:text-foreground underline">
                    Privacy Policy
                </Link>
            </p>
        </div>
    )
}

export default function LoginPage() {
    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 animated-gradient opacity-20"></div>

            <Suspense fallback={
                <div className="relative z-10 w-full max-w-md flex flex-col items-center justify-center p-8 bg-card rounded-xl border border-border shadow-lg">
                    <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
                    <p className="text-muted-foreground">Loading login form...</p>
                </div>
            }>
                <LoginContent />
            </Suspense>
        </div>
    )
}
