import { Suspense } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { UserPlus, ArrowLeft, Loader2 } from 'lucide-react'
import { SignupForm } from '@/components/auth/signup-form'

function SignupContent() {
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
                    <div className="w-12 h-12 rounded-xl gradient-accent flex items-center justify-center mb-4">
                        <UserPlus className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
                    <CardDescription>
                        Start designing your dream home in minutes
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <SignupForm />
                </CardContent>
                <CardFooter className="flex flex-col space-y-4">
                    <div className="text-sm text-center text-muted-foreground">
                        Already have an account?{' '}
                        <Link href="/login" className="text-primary hover:underline font-medium">
                            Sign in
                        </Link>
                    </div>
                </CardFooter>
            </Card>

            <div className="mt-6 rounded-lg border bg-card/50 p-4">
                <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                        <div className="w-8 h-8 rounded-full gradient-warm flex items-center justify-center">
                            <span className="text-white text-sm font-bold">✓</span>
                        </div>
                    </div>
                    <div className="flex-1 space-y-1">
                        <h4 className="font-semibold text-sm">Free Tier Includes:</h4>
                        <ul className="text-xs text-muted-foreground space-y-1">
                            <li>• 3 AI generations per day</li>
                            <li>• Basic 3D editor access</li>
                            <li>• Standard quality exports</li>
                            <li>• Community support</li>
                        </ul>
                    </div>
                </div>
            </div>

            <p className="text-center text-xs text-muted-foreground mt-6">
                By creating an account, you agree to our{' '}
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

export default function SignupPage() {
    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 animated-gradient opacity-20"></div>

            <Suspense fallback={
                <div className="relative z-10 w-full max-w-md flex flex-col items-center justify-center p-8 bg-card rounded-xl border border-border shadow-lg">
                    <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
                    <p className="text-muted-foreground">Loading signup form...</p>
                </div>
            }>
                <SignupContent />
            </Suspense>
        </div>
    )
}
