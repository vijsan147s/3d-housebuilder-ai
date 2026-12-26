'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Mail, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export function ResetPasswordForm() {
    const [email, setEmail] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isSent, setIsSent] = useState(false)
    const supabase = createClient()

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        try {
            // Use environment variable to avoid hydration mismatch
            const redirectUrl = process.env.NEXT_PUBLIC_APP_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')

            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${redirectUrl}/auth/callback?next=/reset-password/confirm`,
            })

            if (error) {
                toast.error(error.message)
            } else {
                setIsSent(true)
                toast.success('Password reset email sent! Check your inbox.')
            }
        } catch (error) {
            toast.error('An error occurred. Please try again.')
        } finally {
            setIsLoading(false)
        }
    }

    if (isSent) {
        return (
            <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mx-auto">
                    <Mail className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <div>
                    <h3 className="font-semibold text-lg mb-2">Check your email</h3>
                    <p className="text-sm text-muted-foreground">
                        We&apos;ve sent a password reset link to <strong>{email}</strong>
                    </p>
                </div>
                <Button
                    variant="outline"
                    onClick={() => setIsSent(false)}
                    className="w-full"
                >
                    Didn&apos;t receive it? Try again
                </Button>
            </div>
        )
    }

    return (
        <form onSubmit={handleReset} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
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
                    />
                </div>
            </div>

            <Button
                type="submit"
                className="w-full gradient-warm text-white"
                disabled={isLoading}
            >
                {isLoading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                    </>
                ) : (
                    'Send reset link'
                )}
            </Button>
        </form>
    )
}
