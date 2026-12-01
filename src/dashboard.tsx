import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from './supaClient'

type Bookmark = {
    id: string
    project_id: number
}

type ProjectSummary = {
    id: number
    title: string | null
    research_area: string | null
}

type BookmarkedProject = ProjectSummary & {
    bookmarkId: string
}

export default function Dashboard() {
    const [projects, setProjects] = useState<BookmarkedProject[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [profileId, setProfileId] = useState<number | string | null>(null)
    const [removingBookmarkId, setRemovingBookmarkId] = useState<string | null>(null)

    //Loads bookmarks.
    useEffect(() => {
        let cancelled = false

        async function loadBookmarks() {
            const { data: { user }, error: authError } = await supabase.auth.getUser()
            if (cancelled) return

            if (authError || !user) {
                setError('Could not load your bookmarks.')
                setIsLoading(false)
                return
            }

            const { data: profile, error: profileError } = await supabase
                .from('Profiles')
                .select('id')
                .eq('user_id', user.id)
                .maybeSingle()

            if (cancelled) return

            if (profileError || !profile) {
                setError('Could not load your profile.')
                setIsLoading(false)
                return
            }

            setProfileId(profile.id)

            const { data: bookmarks, error: bookmarkError } = await supabase
                .from('bookmarks')
                .select('id, project_id')
                .eq('user_id', profile.id)

            if (cancelled) return

            if (bookmarkError) {
                setError('Could not load your bookmarks.')
                setIsLoading(false)
                return
            }

            const bookmarkRows = (bookmarks ?? []) as Bookmark[]
            if (bookmarkRows.length === 0) {
                setProjects([])
                setIsLoading(false)
                return
            }

            const { data: projectRows, error: projectError } = await supabase
                .from('Projects')
                .select('id, title, research_area')
                .in('id', bookmarkRows.map((bookmark) => bookmark.project_id))

            if (cancelled) return

            if (projectError) {
                setError('Could not load your bookmarked projects.')
            } else {
                const projectsById = new Map<number, ProjectSummary>(
                    ((projectRows ?? []) as ProjectSummary[]).map((project) => [project.id, project]),
                )
                setProjects(bookmarkRows.flatMap((bookmark) => {
                    const project = projectsById.get(bookmark.project_id)
                    return project ? [{ ...project, bookmarkId: bookmark.id }] : []
                }))
            }
            setIsLoading(false)
        }

        void loadBookmarks()

        return () => {
            cancelled = true
        }
    }, [])

    // Remove a bookmark and update the displayed list.
    async function removeBookmark(bookmarkId: string) {
        if (profileId === null || removingBookmarkId !== null) return

        setRemovingBookmarkId(bookmarkId)
        setError('')

        const { data, error: removeError } = await supabase
            .from('bookmarks')
            .delete()
            .eq('id', bookmarkId)
            .eq('user_id', profileId)
            .select('id')
            .maybeSingle()

        if (removeError || !data) {
            setError('Could not remove this bookmark.')
        } else {
            setProjects((currentProjects) => currentProjects.filter((project) => project.bookmarkId !== bookmarkId))
        }
        setRemovingBookmarkId(null)
    }

    return (
        <section>
            <h1>Dashboard</h1>
            <p><Link to="/projects">Browse Projects</Link></p>

            {/* Dashboard bookmark list */}
            {isLoading ? (
                <p role="status">Loading bookmarks...</p>
            ) : error ? (
                <p role="alert">{error}</p>
            ) : projects.length === 0 ? (
                <p>You have not bookmarked any projects yet.</p>
            ) : (
                <ul className="list-group">
                    {projects.map((project) => (
                        <li key={project.bookmarkId} className="list-group-item d-flex justify-content-between align-items-start gap-3">
                            <div>
                                <h2>
                                    <Link to={`/projects/${project.id}`}>
                                        {project.title || 'Untitled project'}
                                    </Link>
                                </h2>
                                <p>{project.research_area || 'Research area unspecified'}</p>
                            </div>
                            <button
                                className="btn btn-outline-danger flex-shrink-0"
                                type="button"
                                onClick={() => removeBookmark(project.bookmarkId)}
                                disabled={removingBookmarkId !== null}
                            >
                                {removingBookmarkId === project.bookmarkId ? 'Removing…' : 'Remove'}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}