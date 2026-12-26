'use client'

import { useState } from 'react'
import { ProjectCard } from './project-card'

interface Project {
    id: string
    title: string
    updated_at: string
    preview_url?: string | null
    is_public: boolean
    status: string
}

interface ProjectsGridProps {
    initialProjects: Project[]
}

export function ProjectsGrid({ initialProjects }: ProjectsGridProps) {
    const [projects, setProjects] = useState(initialProjects)

    const handleDeleteSuccess = (deletedId: string) => {
        setProjects(projects.filter(p => p.id !== deletedId))
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {projects.map((project) => (
                <ProjectCard
                    key={project.id}
                    project={project}
                    onDeleteSuccess={() => handleDeleteSuccess(project.id)}
                />
            ))}
        </div>
    )
}
