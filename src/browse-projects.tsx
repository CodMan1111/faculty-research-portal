import { useEffect, useState } from 'react'
import { supabase } from './supaClient'
import { Link } from 'react-router'

type ProjectSummary = {
    id: number
    title: string | null
    research_area: string | null
}
export default function BrowseProjects() {
    const [projects, setProjects] = useState<ProjectSummary[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')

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
    const searchTerm = search.trim().toLowerCase()
    const visibleProjects = projects.filter((project) =>
        (project.title ?? '').toLowerCase().includes(searchTerm),
    )
    return (
        <section>
            <h1>Browse Projects</h1>
            <div className="mb-3">
                <label className="form-label" htmlFor="project-search">
                    Search by project title
                </label>
                <input
                    className="form-control"
                    id="project-search"
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />
            </div>
            {isLoading ? (
                <p role="status">Loading projects...</p>
            ) : error ? (
                <p role="alert">{error}</p>
            ) : projects.length === 0 ? (
                <p>No projects have been added yet.</p>
            ) : visibleProjects.length === 0? (
                <p>No projects match your search.</p>
            ) : (
                <ul className="list-group">
                    {visibleProjects.map((project) => (
                        <li key={project.id} className="list-group-item">
                           <h2>
                               <Link to={`/projects/${project.id}`}>
                                    {project.title || 'Untitled project'}
                                </Link>
                           </h2>
                            <p>{project.research_area || 'Research area unspecified'}</p>
                        </li>
                    ))}
                </ul>
                )}
        </section>
    )
}
