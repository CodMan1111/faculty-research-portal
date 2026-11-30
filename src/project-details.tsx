import { Link, useParams } from 'react-router'

const projects = [
    {
        id: '1',
        title: 'Barriers to Preventive Care in Connecticut',
        abstract:
        'This study examines how transportation, appointment availability, and cost affect access to preventive care.',
        principalInvestigator: 'Dr. Morgan Lee',
        department: 'Public Health',
        status: 'Data collection',
    },
]

export default function ProjectDetails() {
    const { projectId } = useParams<{ projectId: string }>()
    const project = projects.find((item) => item.id === projectId)

    return (
        <article>
            <Link to="/dashboard">← Back to dashboard</Link>

            {project ? (
                <>
                <h1>{project.title}</h1>

                <dl>
                    <dt>Project lead</dt>
                    <dd>{project.principalInvestigator}</dd>

                    <dt>Department</dt>
                    <dd>{project.department}</dd>

                    <dt>Status</dt>
                    <dd>{project.status}</dd>
                </dl>

                <section aria-labelledby="abstract-heading">
                    <h2 id="abstract-heading">Abstract</h2>
                    <p>{project.abstract}</p>
                </section>
                </>
            ) : (
                <>
                <h1>Project not found</h1>
                <p>Return to the dashboard to select another project.</p>
                </>
            )}
        </article>
    )
}