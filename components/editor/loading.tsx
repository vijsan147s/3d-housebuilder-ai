'use client'

import { Html, useProgress } from '@react-three/drei'

export function Loading() {
    const { progress } = useProgress()

    return (
        <Html center>
            <div className="flex flex-col items-center justify-center bg-background/80 backdrop-blur-md p-4 rounded-lg border border-border shadow-lg">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-2" />
                <p className="text-sm font-medium text-foreground">{progress.toFixed(0)}% loaded</p>
            </div>
        </Html>
    )
}
