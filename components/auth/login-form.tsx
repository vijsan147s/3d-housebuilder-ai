'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Mail, Lock, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import Link from 'next/link'

export function LoginForm() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isGoogleLoading, setIsGoogleLoading] = useState(false)
    const router = useRouter()
    const searchParams = useSearchParams()
    const supabase = createClient()

    const redirect = searchParams.get('redirect') || '/projects'

    const handleEmailLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        try {
            const trimmedEmail = email.trim()
            const { data, error } = await supabase.auth.signInWithPassword({
                email: trimmedEmail,
                password,
            })

            if (error) {
                console.error('Full Login Error object:', JSON.stringify(error, null, 2))
                console.log('Using Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)

                if (process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder')) {
                    console.error('🚨 Supabase URL is still a placeholder!')
                }

                // Get code for cleaner checks
                const errorCode = (error as any).code || ''

                // Provide more specific error messages
                if (errorCode === 'invalid_credentials' || error.message?.includes('Invalid login credentials')) {
                    toast.error('Invalid email or password. Please check your credentials and try again.')
                } else if (errorCode === 'email_not_confirmed' || error.message?.includes('Email not confirmed')) {
                    toast.error('Please verify your email address before logging in.')
                } else if (errorCode === 'user_not_found' || error.message?.includes('User not found')) {
                    toast.error('No account found with this email. Please sign up first.')
                } else if (error.message?.includes('fetch')) {
                    toast.error('Unable to connect to authentication service. Please check your internet connection.')
                } else {
                    toast.error(error.message || 'An error occurred during login.')
                }

                // Log for debugging in development
                if (process.env.NODE_ENV === 'development') {
                    console.error('Login error:', error)
                }
            } else {
                toast.success('Welcome back!')
                router.push(redirect)
                router.refresh()
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'

            // Check if it's a configuration issue
            if (errorMessage.includes('placeholder')) {
                toast.error('Authentication not configured. Please add Supabase credentials to .env.local')
            } else {
                toast.error('An error occurred. Please try again.')
            }

            if (process.env.NODE_ENV === 'development') {
                console.error('Login exception:', error)
            }
        } finally {
            setIsLoading(false)
        }
    }

    const handleGoogleLogin = async () => {
        setIsGoogleLoading(true)

        try {
            // Use environment variable to avoid hydration mismatch
            const redirectUrl = process.env.NEXT_PUBLIC_APP_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')

            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${redirectUrl}/auth/callback`,
                },
            })

            if (error) {
                if (error.message.includes('OAuth')) {
                    toast.error('Google sign-in not configured. Please contact support.')
                } else {
                    toast.error(error.message)
                }

                if (process.env.NODE_ENV === 'development') {
                    console.error('Google OAuth error:', error)
                }
                setIsGoogleLoading(false)
            }
        } catch (error) {
            toast.error('An error occurred with Google sign-in. Please try again.')
            if (process.env.NODE_ENV === 'development') {
                console.error('Google OAuth exception:', error)
            }
            setIsGoogleLoading(false)
        }
    }

    return (
        <div className="space-y-4">
            {/* Google Sign In */}
            <Button
                variant="outline"
                className="w-full"
                onClick={handleGoogleLogin}
                disabled={isGoogleLoading}
            >
                {isGoogleLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                        <path
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            fill="#4285F4"
                        />
                        <path
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            fill="#34A853"
                        />
                        <path
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            fill="#FBBC05"
                        />
                        <path
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            fill="#EA4335"
                        />
                    </svg>
                )}
                Continue with Google
            </Button>

            <div className="relative">
                <Separator />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
                    Or continue with email
                </span>
            </div>

            {/* Email/Password Form */}
            <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            className="pl-10"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            suppressHydrationWarning
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="password">Password</Label>
                        <Link
                            href="/reset-password"
                            className="text-xs text-primary hover:underline"
                        >
                            Forgot password?
                        </Link>
                    </div>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            className="pl-10"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            suppressHydrationWarning
                        />
                    </div>
                </div>

                <Button
                    type="submit"
                    className="w-full gradient-primary text-white"
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Signing in...
                        </>
                    ) : (
                        'Sign in'
                    )}
                </Button>
            </form>
        </div>
    )
}
