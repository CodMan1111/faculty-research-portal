import { useEffect, useState } from 'react'
import { supabase } from './supaClient'
import { Link } from 'react-router'

type ProjectSummary = {
    id: number
    title: string | null
    research_area: string | null
    isBookmarked: boolean
}

type Bookmark = {
    project_id: number
}

export default function BrowseProjects() {
    const [projects, setProjects] = useState<ProjectSummary[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')
    const [bookmarkProfileId, setBookmarkProfileId] = useState<number | string | null>(null)
    const [isUpdatingBookmark, setIsUpdatingBookmark] = useState(false)
    const [bookmarkError, setBookmarkError] = useState('')

    // Load projects and determine which ones the signed-in user bookmarked.
    useEffect(() => {
        let cancelled = false

        async function loadProjects() {
            const { data: { user }, error: authError } = await supabase.auth.getUser()
            if (cancelled) return

            let profileId: number | string | null = null
            let bookmarkedProjectIds = new Set<number>()

            if (!authError && user) {
                const { data: profile, error: profileError } = await supabase
                    .from('Profiles')
                    .select('id')
                    .eq('user_id', user.id)
                    .maybeSingle()

                if (!cancelled && !profileError && profile) {
                    profileId = profile.id
                    setBookmarkProfileId(profile.id)

                    const { data: bookmarks, error: bookmarkError } = await supabase
                        .from('bookmarks')
                        .select('project_id')
                        .eq('user_id', profile.id)

                    if (!cancelled && !bookmarkError) {
                        bookmarkedProjectIds = new Set((bookmarks as Bookmark[] | null)?.map((bookmark) => bookmark.project_id) ?? [])
                    }
                }
            }

            const { data, error } = await supabase
               .from('Projects')
               .select('id, title, research_area')
               .order('title')
               .order('id')
            if (cancelled) return

            if (error) {
                setError('Could not load projects. Refresh the page to try again.')
            } else {
                setProjects((data ?? []).map((project) => ({
                    ...project,
                    isBookmarked: bookmarkedProjectIds.has(project.id),
                })))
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

    // Toggle a bookmark while avoiding duplicate inserts.
    async function toggleBookmark(projectId: number) {
        if (bookmarkProfileId === null || isUpdatingBookmark) return

        const project = projects.find((item) => item.id === projectId)
        if (!project) return

        setIsUpdatingBookmark(true)
        setBookmarkError('')

        if (project.isBookmarked) {
            const { data, error } = await supabase
                .from('bookmarks')
                .delete()
                .eq('user_id', bookmarkProfileId)
                .eq('project_id', projectId)
                .select('id')
                .maybeSingle()

            if (error || !data) {
                setBookmarkError('Could not remove this bookmark.')
            } else {
                setProjects((currentProjects) => currentProjects.map((item) =>
                    item.id === projectId ? { ...item, isBookmarked: false } : item,
                ))
            }
        } else {
            const { data, error } = await supabase
                .from('bookmarks')
                .insert({ user_id: bookmarkProfileId, project_id: projectId })
                .select('id')
                .maybeSingle()

            if (error || !data) {
                setBookmarkError('Could not add this bookmark.')
            } else {
                setProjects((currentProjects) => currentProjects.map((item) =>
                    item.id === projectId ? { ...item, isBookmarked: true } : item,
                ))
            }
        }

        setIsUpdatingBookmark(false)
    }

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
                        <li key={project.id} className="list-group-item d-flex justify-content-between align-items-start gap-3">
                            <div>
                                <h2>
                                    <Link to={`/projects/${project.id}`}>
                                        {project.title || 'Untitled project'}
                                    </Link>
                                </h2>
                                <p>{project.research_area || 'Research area unspecified'}</p>
                            </div>
                            {/* Bookmark control stays on the right of each project. */}
                            {bookmarkProfileId !== null && (
                                <button
                                    className="btn btn-outline-primary flex-shrink-0"
                                    type="button"
                                    onClick={() => toggleBookmark(project.id)}
                                    disabled={isUpdatingBookmark}
                                >
                                    {isUpdatingBookmark ? 'Updating…' : project.isBookmarked ? 'Remove bookmark' : 'Bookmark'}
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
                )}
            {bookmarkError && <p role="alert">{bookmarkError}</p>}
        </section>
    )
}
