import { useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'react-router'
import { supabase } from './supaClient'

type ProjectFields = {
    title: string | null
    description: string | null
    research_area: string | null
}

export default function ProjectForm() {
    const { projectId } = useParams<{ projectId: string }>()

    return <ProjectEditor key={projectId ?? 'new'} projectId={projectId} />
}

function ProjectEditor({ projectId }: { projectId?: string }) {
    const [access, setAccess] = useState<'loading' | 'allowed' | 'denied' | 'error'>('loading')
    const [facultyId, setFacultyId] = useState<number | string | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    const [saveMessage, setSaveMessage] = useState('')
    const [existingProject, setExistingProject] = useState<ProjectFields | null>(null)
    const [projectLoadError, setProjectLoadError] = useState('')

    useEffect(() => {
        let cancelled = false
        
        async function checkFaculty() {
            const { data: { user }, error: authError } = await supabase.auth.getUser()
            if (cancelled) return

            if (authError || !user) {
                setAccess('error')
                return
            }
            const { data: profile, error } = await supabase
                .from('Profiles')
                .select('id, role')
                .eq('user_id', user.id)
                .maybeSingle()
            
            if (cancelled) return

            if (error) {
                setAccess('error')
                return
            }
            if (profile?.role !== 'faculty') {
                setAccess('denied')
                return
            }

            if (projectId) {
                const { data: project, error: projectError } = await supabase
                    .from('Projects')
                    .select('title, description, research_area')
                    .eq('id', projectId)
                    .eq('faculty_id', profile.id)
                    .maybeSingle()

                if (cancelled) return

                if (projectError || !project) {
                    setProjectLoadError(projectError
                        ? 'Could not load this project.'
                        : 'This project was not found among your projects.')
                    setAccess('error')
                    return
                }

                setExistingProject(project)
            }

            setFacultyId(profile.id)
            setAccess('allowed')
        }
        void checkFaculty()

        return () => {
            cancelled = true
        }
    }, [projectId])

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (facultyId === null || isSaving) return

        const form = event.currentTarget
        const data = new FormData(form)
        const title = String(data.get('title') ?? '').trim()
        const description = String(data.get('description') ?? '').trim()
        const researchArea = String(data.get('research_area') ?? '').trim()

        if (!title || !description || !researchArea) {
            setSaveMessage('Fill in all three fields.')
            return
        }

        setIsSaving(true)
        setSaveMessage('')

        const fields = { title, description, research_area: researchArea }
        const { error } = projectId
            ? await supabase
                .from('Projects')
                .update(fields)
                .eq('id', projectId)
                .eq('faculty_id', facultyId)
                .select('id')
                .single()
            : await supabase.from('Projects').insert({ ...fields, faculty_id: facultyId })

        setIsSaving(false)

        if (error) {
            setSaveMessage(`Could not save the project. ${error.message}`)
            return
        }

        if (!projectId) form.reset()
        setSaveMessage(projectId ? 'Changes saved.' : 'Project created.')
    }
    
    if (access === 'loading') return <p role="status">Checking faculty access...</p>
    if (access === 'error') {
        return <p role="alert">{projectLoadError || 'Could not verify faculty access.'}</p>
    }
    if (access === 'denied') return <p>Only faculty can create or edit projects.</p>
    return (
        <section>
            <h1>{projectId ? 'Edit project' : 'Create project'}</h1>

            <form onSubmit={handleSubmit}>
                <div className="mb-3">
                    <label className="form-label" htmlFor="title">Project title</label>
                    <input
                        className="form-control"
                        id="title"
                        name="title"
                        defaultValue={existingProject?.title ?? ''}
                        readOnly={isSaving}
                        required
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label" htmlFor="description">Description</label>
                    <textarea
                        className="form-control"
                        id="description"
                        name="description"
                        rows={5}
                        defaultValue={existingProject?.description ?? ''}
                        readOnly={isSaving}
                        required
                    />
                </div>

                <div className="mb-3">
                    <label className="form-label" htmlFor="research_area">Research area</label>
                    <input
                        className="form-control"
                        id="research_area"
                        name="research_area"
                        defaultValue={existingProject?.research_area ?? ''}
                        readOnly={isSaving}
                        required
                    />
                </div>
                <button className="btn btn-primary" type="submit" disabled={isSaving}>
                    {isSaving ? 'Saving…' : projectId ? 'Save changes' : 'Create project'}
                </button>

                {saveMessage && <p role="status">{saveMessage}</p>}
            </form>
        </section>
    )
}
