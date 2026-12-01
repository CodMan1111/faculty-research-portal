import { useEffect, useState } from 'react'
import { supabase } from './supaClient'

type ProjectSummary = {
    id: number
    title: string | null
    research_area: string | null
}
export default function BrowseProjects() {
    const [projects, setProjects] = useState<ProjectSummary[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false

        async function loadProjects() {
            const { data, error } = await supabase
               .from('Projects')
               .select('id, title, research_area')
               .order('title')
               .order('id')
            if (cancelled) return

            if (error) {
                setError('Could not load projects. Refresh the page to try again.')
            } else {
                setProjects(data ?? [])
            }
            setIsLoading(false)
        }
        void loadProjects()

        return () => {
            cancelled = true
        }
    }, [])

    return (
        <section>
            <h1>Browse Projects</h1>

            {isLoading ? (
                <p role="status">Loading projects...</p>
            ) : error ? (
                <p role="alert">{error}</p>
            ) : projects.length === 0 ? (
                <p>No projects have been added yet.</p>
            ) : (
                <ul className="list-group">
                    {projects.map((project) => (
                        <li key={project.id} className="list-group-item">
                            <h2>{project.title || 'Untitled project'}</h2>
                            <p>{project.research_area || 'Research area unspecified'}</p>
                        </li>
                    ))}
                </ul>
                )}
        </section>
    )
}