'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Loader2, ArrowLeft, Trash2, Save } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'
import { toast } from 'sonner'

interface User {
    id: string
    email: string
    full_name?: string
    role: string
    tier: string
    created_at: string
    updated_at: string
    last_sign_in_at?: string
}

export default function UserDetailPage() {
    const params = useParams()
    const router = useRouter()
    const userId = params.id as string

    const [user, setUser] = useState<User | null>(null)
    const [stats, setStats] = useState({ projects: 0, downloads: 0 })
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const [selectedRole, setSelectedRole] = useState('')

    useEffect(() => {
        fetchUserDetails()
    }, [userId])

    const fetchUserDetails = async () => {
        setIsLoading(true)
        try {
            const response = await fetch(`/api/admin/users/${userId}`)
            if (!response.ok) throw new Error('Failed to fetch user')

            const data = await response.json()
            setUser(data.user)
            setStats(data.stats)
            setSelectedRole(data.user.role)
        } catch (error) {
            console.error('Fetch user error:', error)
            toast.error('Failed to load user details')
        } finally {
            setIsLoading(false)
        }
    }

    const handleUpdateRole = async () => {
        if (!user || selectedRole === user.role) return

        setIsSaving(true)
        try {
            const response = await fetch(`/api/admin/users/${userId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role: selectedRole }),
            })

            if (!response.ok) throw new Error('Failed to update user')

            const data = await response.json()
            setUser(data.user)
            toast.success('User role updated')
        } catch (error) {
            console.error('Update user error:', error)
            toast.error('Failed to update user')
        } finally {
            setIsSaving(false)
        }
    }

    const handleDeleteUser = async () => {
        try {
            const response = await fetch(`/api/admin/users/${userId}`, {
                method: 'DELETE',
            })

            if (!response.ok) throw new Error('Failed to delete user')

            toast.success('User deleted')
            router.push('/admin/users')
        } catch (error) {
            console.error('Delete user error:', error)
            toast.error('Failed to delete user')
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
        )
    }

    if (!user) {
        return (
            <div className="p-8">
                <p>User not found</p>
            </div>
        )
    }

    return (
        <div className="p-8 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/admin/users">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">{user.email}</h1>
                        <p className="text-muted-foreground">
                            User ID: {user.id}
                        </p>
                    </div>
                </div>
                <Button
                    variant="destructive"
                    onClick={() => setShowDeleteDialog(true)}
                >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete User
                </Button>
            </div>

            {/* User Info */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>User Information</CardTitle>
                        <CardDescription>Account details and status</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label className="text-sm font-medium">Email</label>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Full Name</label>
                            <p className="text-sm text-muted-foreground">{user.full_name || 'Not provided'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Current Role</label>
                            <div className="mt-1">
                                <Badge>{user.role}</Badge>
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Joined</label>
                            <p className="text-sm text-muted-foreground">
                                {format(new Date(user.created_at), 'MMMM d, yyyy')}
                            </p>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Last Sign In</label>
                            <p className="text-sm text-muted-foreground">
                                {user.last_sign_in_at
                                    ? format(new Date(user.last_sign_in_at), 'MMMM d, yyyy h:mm a')
                                    : 'Never'}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Usage Statistics</CardTitle>
                        <CardDescription>User activity and content</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Projects Created</span>
                            <span className="text-2xl font-bold">{stats.projects}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Downloads</span>
                            <span className="text-2xl font-bold">{stats.downloads}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Role Management */}
            <Card>
                <CardHeader>
                    <CardTitle>Role Management</CardTitle>
                    <CardDescription>Change user role and permissions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-end gap-4">
                        <div className="flex-1">
                            <label className="text-sm font-medium">Select Role</label>
                            <Select value={selectedRole} onValueChange={setSelectedRole}>
                                <SelectTrigger className="mt-1">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="user">User</SelectItem>
                                    <SelectItem value="pro">Pro</SelectItem>
                                    <SelectItem value="enterprise">Enterprise</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <Button
                            onClick={handleUpdateRole}
                            disabled={isSaving || selectedRole === user.role}
                        >
                            {isSaving ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4 mr-2" />
                                    Update Role
                                </>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the user account
                            and all associated data (projects, downloads, etc.).
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteUser} className="bg-destructive hover:bg-destructive/90">
                            Delete User
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
