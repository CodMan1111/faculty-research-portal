import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { supabase } from './supaClient'

type Project = {
    title: string | null
    description: string | null
    research_area: string | null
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
    const [result, setResult] = useState<ProjectResult>({ status: 'loading' })

    useEffect(() => {
        let cancelled = false

        async function loadProject() {
            if (!/^\d+$/.test(projectId)) {
                setResult({ status: 'missing' })
                return
            }

            const { data, error } = await supabase
                .from('Projects')
                .select('title, description, research_area')
                .eq('id', projectId)
                .maybeSingle()

            if (cancelled) return

            if (error) {
                setResult({ status: 'error' })
            } else if (data) {
                setResult({ status: 'ready', project: data })
            } else {
                setResult({ status: 'missing' })
            }
        }

        void loadProject()

        return () => {
            cancelled = true
        }
    }, [projectId])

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

                    <section className="mt-4" aria-labelledby="description-heading">
                        <h2 id="description-heading">Description</h2>
                        <p>{result.project.description || 'No description available.'}</p>
                    </section>
                </>
            )}
        </article>
    )
}
