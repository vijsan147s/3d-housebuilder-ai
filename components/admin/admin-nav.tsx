'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
    LayoutDashboard,
    Users,
    FolderOpen,
    BarChart3,
    Download,
    Activity,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'

const navItems = [
    {
        title: 'Dashboard',
        href: '/admin',
        icon: LayoutDashboard,
    },
    {
        title: 'Users',
        href: '/admin/users',
        icon: Users,
    },
    {
        title: 'Projects',
        href: '/admin/projects',
        icon: FolderOpen,
    },
    {
        title: 'Analytics',
        href: '/admin/analytics',
        icon: BarChart3,
    },
    {
        title: 'Downloads',
        href: '/admin/downloads',
        icon: Download,
    },
    {
        title: 'System',
        href: '/admin/system',
        icon: Activity,
    },
    {
        title: 'Settings',
        href: '/admin/settings',
        icon: Settings,
    },
]

export function AdminNav() {
    const pathname = usePathname()
    const [collapsed, setCollapsed] = useState(false)

    return (
        <div
            className={cn(
                'flex flex-col h-full bg-card border-r transition-all duration-300',
                collapsed ? 'w-16' : 'w-64'
            )}
        >
            {/* Header */}
            <div className="p-4 border-b flex items-center justify-between">
                {!collapsed && (
                    <div>
                        <h2 className="font-bold text-lg">Admin</h2>
                        <p className="text-xs text-muted-foreground">Dashboard</p>
                    </div>
                )}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCollapsed(!collapsed)}
                    className="ml-auto"
                >
                    {collapsed ? (
                        <ChevronRight className="w-4 h-4" />
                    ) : (
                        <ChevronLeft className="w-4 h-4" />
                    )}
                </Button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-2 space-y-1">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/admin' && pathname?.startsWith(item.href))
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                                isActive
                                    ? 'bg-primary text-primary-foreground'
                                    : 'hover:bg-muted text-muted-foreground hover:text-foreground',
                                collapsed && 'justify-center'
                            )}
                            title={collapsed ? item.title : undefined}
                        >
                            <item.icon className="w-5 h-5 flex-shrink-0" />
                            {!collapsed && <span>{item.title}</span>}
                        </Link>
                    )
                })}
            </nav>

            {/* Footer */}
            <div className="p-2 border-t">
                <Button
                    variant="ghost"
                    className={cn(
                        'w-full justify-start gap-3',
                        collapsed && 'justify-center px-0'
                    )}
                    asChild
                >
                    <Link href="/">
                        <LogOut className="w-5 h-5 flex-shrink-0" />
                        {!collapsed && <span>Exit Admin</span>}
                    </Link>
                </Button>
            </div>
        </div>
    )
}
