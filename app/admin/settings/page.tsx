'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Settings as SettingsIcon, Save } from 'lucide-react'

export default function SettingsPage() {
    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Admin Settings</h1>
                <p className="text-muted-foreground">
                    Configure platform settings and preferences
                </p>
            </div>

            {/* Site Settings */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <SettingsIcon className="w-5 h-5" />
                        Site Configuration
                    </CardTitle>
                    <CardDescription>Manage site-wide settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Site Name</Label>
                        <Input defaultValue="3D HouseBuilder AI" />
                    </div>
                    <div className="space-y-2">
                        <Label>Support Email</Label>
                        <Input type="email" defaultValue="support@housebuilder.ai" />
                    </div>
                    <Button>
                        <Save className="w-4 h-4 mr-2" />
                        Save Settings
                    </Button>
                </CardContent>
            </Card>

            {/* Announcements */}
            <Card>
                <CardHeader>
                    <CardTitle>Site Announcement</CardTitle>
                    <CardDescription>Display a banner message to all users</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Announcement Title</Label>
                        <Input placeholder="Important Update" />
                    </div>
                    <div className="space-y-2">
                        <Label>Announcement Message</Label>
                        <Textarea
                            placeholder="We'll be performing scheduled maintenance..."
                            rows={3}
                        />
                    </div>
                    <Button>
                        <Save className="w-4 h-4 mr-2" />
                        Publish Announcement
                    </Button>
                </CardContent>
            </Card>

            {/* Feature Flags */}
            <Card>
                <CardHeader>
                    <CardTitle>Feature Flags</CardTitle>
                    <CardDescription>Enable or disable platform features</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-sm text-muted-foreground">
                        Feature flag management will be added here. This includes toggles for:
                        <ul className="list-disc list-inside mt-2 space-y-1">
                            <li>AI generation</li>
                            <li>Expert requests</li>
                            <li>High-resolution renders</li>
                            <li>New user signups</li>
                        </ul>
                    </div>
                </CardContent>
            </Card>

            {/* Maintenance Mode */}
            <Card className="border-yellow-500/50">
                <CardHeader>
                    <CardTitle className="text-yellow-600">Maintenance Mode</CardTitle>
                    <CardDescription>Put the site into maintenance mode</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                        When enabled, all users except admins will see a maintenance page.
                    </p>
                    <Button variant="outline" className="border-yellow-500 text-yellow-600">
                        Enable Maintenance Mode
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}
