import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { supabase } from './supaClient'

type Project = {
    title: string | null
    description: string | null
    research_area: string | null
    faculty_id: number | string | null
}

type FacultyContact = {
    name: string | null
    email: string | null
}

type ProjectResult =
    | { status: 'loading' }
    | { status: 'error' }
    | { status: 'missing' }
    | { status: 'ready'; project: Project }

export default function ProjectDetails() {
    const { projectId } = useParams<{ projectId: string }>()

    return <ProjectRecord key={projectId} projectId={projectId ?? ''} />
}

function ProjectRecord({ projectId }: { projectId: string }) {
    const navigate = useNavigate()
    const [result, setResult] = useState<ProjectResult>({ status: 'loading' })
    const [canDelete, setCanDelete] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [deleteError, setDeleteError] = useState('')
    const [facultyContact, setFacultyContact] = useState<FacultyContact | null>(null)

    // Load the project and its creator's contact details.
    useEffect(() => {
        let cancelled = false

        async function loadProject() {
            if (!/^\d+$/.test(projectId)) {
                setResult({ status: 'missing' })
                return
            }

            const { data, error } = await supabase
                .from('Projects')
                .select('title, description, research_area, faculty_id')
                .eq('id', projectId)
                .maybeSingle()

            if (cancelled) return

            if (error) {
                setResult({ status: 'error' })
            } else if (data) {
                setResult({ status: 'ready', project: data })

                if (data.faculty_id !== null) {
                    const { data: faculty } = await supabase
                        .from('Profiles')
                        .select('name, email')
                        .eq('id', data.faculty_id)
                        .maybeSingle()

                    if (!cancelled && faculty) setFacultyContact(faculty)
                }

                const { data: { user }, error: authError } = await supabase.auth.getUser()
                if (cancelled || authError || !user) return

                const { data: profile, error: profileError } = await supabase
                    .from('Profiles')
                    .select('id, role')
                    .eq('user_id', user.id)
                    .maybeSingle()

                if (!cancelled && !profileError && profile && data.faculty_id !== null && profile.role === 'faculty' && String(profile.id) === String(data.faculty_id)) {
                    setCanDelete(true)
                }
            } else {
                setResult({ status: 'missing' })
            }
        }

        void loadProject()

        return () => {
            cancelled = true
        }
    }, [projectId])

    async function deleteProject() {
        if (!canDelete || isDeleting || result.status !== 'ready') return
        if (!window.confirm('Permanently delete this project?')) return

        setIsDeleting(true)
        setDeleteError('')

        const { data, error } = await supabase
            .from('Projects')
            .delete()
            .eq('id', projectId)
            .eq('faculty_id', result.project.faculty_id)
            .select('id')
            .maybeSingle()

        if (error || !data) {
            setDeleteError('Could not delete this project. It may have already been removed, your access may have changed, or the project may have linked records.')
            setIsDeleting(false)
            return
        }

        navigate('/projects', { replace: true })
    }

    return (
        <article>
            <Link to="/projects">← Back to Browse Projects</Link>

            {result.status === 'loading' && <p role="status">Loading project…</p>}
            {result.status === 'error' && <p role="alert">Could not load this project.</p>}
            {result.status === 'missing' && <h1>Project not found</h1>}

            {result.status === 'ready' && (
                <>
                    <h1>{result.project.title || 'Untitled project'}</h1>
                    <p>{result.project.research_area || 'Research area unspecified'}</p>

                    {/*Puts in the email of peron who crated project*/}
                    {facultyContact?.email ? (
                        <p>
                            {facultyContact.name && <span>{facultyContact.name}: </span>}
                            <a href={`mailto:${facultyContact.email}`}>
                                {facultyContact.email}
                            </a>
                        </p>
                    ) : (
                        <p>No contact available</p>
                    )}

                    <section className="mt-4" aria-labelledby="description-heading">
                        <h2 id="description-heading">Description</h2>
                        <p>{result.project.description || 'No description available.'}</p>
                    </section>

                    {canDelete && (
                        <button
                            className="btn btn-outline-danger mt-4"
                            type="button"
                            onClick={deleteProject}
                            disabled={isDeleting}
                        >
                            {isDeleting ? 'Deleting…' : 'Delete project'}
                        </button>
                    )}
                    {deleteError && <p role="alert">{deleteError}</p>}
                </>
            )}
        </article>
    )
}
