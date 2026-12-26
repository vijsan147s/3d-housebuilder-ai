'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Moon, Sun, Home, User, LogOut, ChevronDown } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function Navigation() {
    const pathname = usePathname()
    const { theme, setTheme } = useTheme()
    const [mounted, setMounted] = useState(false)
    const [user, setUser] = useState<any>(null)
    const router = useRouter()
    const supabase = createClient()

    useEffect(() => {
        const timer = setTimeout(() => setMounted(true), 0)

        // Check initial session
        const checkUser = async () => {
            try {
                const { data: { session }, error } = await supabase.auth.getSession()
                if (error) {
                    console.error('Session check error:', error.message)
                    if (error.message.includes('Refresh Token Not Found')) {
                        console.warn('Invalid refresh token - signing out')
                        await supabase.auth.signOut()
                        setUser(null)
                    }
                } else {
                    setUser(session?.user ?? null)
                }
            } catch (err) {
                console.error('Unexpected auth check error:', err)
            }
        }
        checkUser()

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            console.log('Auth event:', event)
            setUser(session?.user ?? null)
        })

        return () => {
            clearTimeout(timer)
            subscription.unsubscribe()
        }
    }, [supabase])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/')
        router.refresh()
    }

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
                    <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                        <Home className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-bold text-xl hidden sm:inline-block">
                        3D HouseBuilder AI
                    </span>
                    <span className="font-bold text-xl sm:hidden">
                        3D Builder
                    </span>
                </Link>

                {/* Navigation Links */}
                <div className="hidden md:flex items-center space-x-6">
                    <Link
                        href="/generate"
                        className={`text-sm font-medium transition-colors hover:text-primary ${pathname?.startsWith('/generate') ? 'text-foreground' : 'text-foreground/60'
                            }`}
                    >
                        Generate
                    </Link>
                    <Link
                        href="/projects"
                        className={`text-sm font-medium transition-colors hover:text-primary ${pathname?.startsWith('/projects') ? 'text-foreground' : 'text-foreground/60'
                            }`}
                    >
                        Projects
                    </Link>
                </div>

                {/* Right Side Actions */}
                <div className="flex items-center space-x-4">
                    {/* Theme Toggle - Only render after mount to prevent hydration mismatch */}
                    {mounted && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            className="hover-glow"
                        >
                            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                            <span className="sr-only">Toggle theme</span>
                        </Button>
                    )}

                    {/* Auth Status / Login Buttons */}
                    <div className="flex items-center space-x-2">
                        {user ? (
                            <div className="flex items-center space-x-2">
                                <Button variant="ghost" asChild className="hidden sm:inline-flex">
                                    <Link href="/projects">Projects</Link>
                                </Button>
                                <div className="flex items-center space-x-2 px-2 py-1 bg-primary/5 rounded-full">
                                    <User className="w-4 h-4 text-primary" />
                                    <span className="text-xs font-medium max-w-[100px] truncate">
                                        {user.email?.split('@')[0]}
                                    </span>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleLogout}
                                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                >
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Logout
                                </Button>
                            </div>
                        ) : (
                            <>
                                <Button variant="ghost" asChild>
                                    <Link href="/login">Login</Link>
                                </Button>
                                <Button asChild className="gradient-primary text-white">
                                    <Link href="/signup">Get Started</Link>
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    )
}
