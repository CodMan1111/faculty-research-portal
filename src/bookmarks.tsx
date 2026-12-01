import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from './supaClient'

type BookmarkRow = { id: string; project_id: number }
type SavedProject = { id: number; title: string | null }
type Bookmark = { id: string; project: SavedProject }

async function loadBookmarks() {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) throw new Error('Could not verify the signed-in user.')

    const { data: profile, error: profileError } = await supabase
        .from('Profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()
    if (profileError) throw profileError

    const { data: rows, error: bookmarkError } = await supabase
        .from('bookmarks')
        .select('id, project_id')
        .eq('user_id', profile.id)
    if (bookmarkError) throw bookmarkError

    const bookmarkRows: BookmarkRow[] = rows ?? []
    if (!bookmarkRows.length) return { profileId: profile.id, bookmarks: [] }

    const { data: projects, error: projectError } = await supabase
        .from('Projects')
        .select('id, title')
        .in('id', bookmarkRows.map(row => row.project_id))
    if (projectError) throw projectError

    const projectsById = new Map(
        ((projects ?? []) as SavedProject[]).map(project => [project.id, project])
    )
    const bookmarks = bookmarkRows.flatMap(row => {
        const project = projectsById.get(row.project_id)
        return project ? [{ id: row.id, project }] : []
    })
    return { profileId: profile.id, bookmarks }
}

export default function Bookmarks() {
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
    const [profileId, setProfileId] = useState<string | number | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [removingId, setRemovingId] = useState<string | null>(null)

    useEffect(() => {
        let active = true
        loadBookmarks().then(result => {
            if (!active) return
            setProfileId(result.profileId)
            setBookmarks(result.bookmarks)
        }).catch(() => {
            if (active) setError('Could not load your bookmarks.')
        }).finally(() => {
            if (active) setIsLoading(false)
        })

        return () => { active = false }
    }, [])

    async function removeBookmark(id: string) {
        if (profileId === null || removingId !== null) return
        setError('')
        setRemovingId(id)

        try {
            const { data, error: removeError } = await supabase
                .from('bookmarks')
                .delete()
                .eq('id', id)
                .eq('user_id', profileId)
                .select('id')
                .maybeSingle()
            if (removeError || !data) throw new Error('Bookmark removal failed.')
            setBookmarks(current => current.filter(bookmark => bookmark.id !== id))
        } catch {
            setError('Unable to remove bookmark.')
        } finally {
            setRemovingId(null)
        }
    }

    return (
        <section className="portal-page wireframe-page">
            <h1>My Bookmarks</h1>

            {error && <p role="alert">{error}</p>}

            {isLoading ? (
                <p role="status">Loading bookmarks…</p>
            ) : profileId !== null && bookmarks.length === 0 ? (
                <p>You have no bookmarked projects.</p>
            ) : bookmarks.length > 0 && (
                <ul className="list-group">
                    {bookmarks.map(({ id, project }) => (
                        <li
                            key={id}
                            className="list-group-item d-flex flex-column flex-sm-row
                            align-items-sm-center justify-content-between gap-3"
                        >
                            <Link to={`/projects/${project.id}`}>
                                {project.title || 'Untitled project'}
                            </Link>
                            <button
                                type="button"
                                className="btn btn-outline-danger"
                                disabled={removingId !== null}
                                onClick={() => removeBookmark(id)}
                            >
                                {removingId === id ? 'Removing…' : 'Remove'}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}
