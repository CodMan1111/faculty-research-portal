import { useState, type FormEvent } from 'react';

type ProfileProps = {
    role: 'student' | 'faculty';
    initialProfile: Record<string, string>;
    onSave: (profile: Record<string, string>) => Promise<void>;
    departments?: string[];
};

function Profile({
    role,
    initialProfile,
    onSave,
    departments = []
}: ProfileProps) {
    const [profile, setProfile] = useState(initialProfile);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const fields = role === 'faculty'
        ? [
            { name: 'name', label: 'Full Name' },
            { name: 'department', label: 'Department' },
            { name: 'contact', label: 'Contact Information' },
            { name: 'interests', label: 'Research Interests' },
            { name: 'expertise', label: 'Skills / Areas of Expertise' },
            { name: 'publications', label: 'Publications' },
            { name: 'projects', label: 'Ongoing Projects' },
            { name: 'collaboration', label: 'Collaboration Interests' }
        ]
        : [
            { name: 'name', label: 'Full Name' },
            { name: 'major', label: 'Major / Program' },
            { name: 'academicLevel', label: 'Academic Level' },
            { name: 'interests', label: 'Areas of Interest' },
            { name: 'skills', label: 'Skills' }
        ];

    function updateField(name: string, value: string) {
        setProfile(current => ({
            ...current,
            [name]: value
        }));
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMessage('');
        setError('');

        if (!profile.name?.trim()) {
            setError('Please enter your full name.');
            return;
        }

        try {
            await onSave(profile);
            setMessage('Profile saved successfully.');
        } catch {
            setError('Unable to save profile.');
        }
    }

    return (
        <main className="portal-page wireframe-page">
            <h1>Profile</h1>

            <p className="profile-description">
                The screen to tell students and faculty about research
            </p>

            <form onSubmit={handleSubmit}>
                {fields.map(field => (
                    <div className="mb-3" key={field.name}>
                        <label
                            className="form-label"
                            htmlFor={field.name}
                        >
                            {field.label}
                        </label>

                        {field.name === 'department' ? (
                            <select
                                id={field.name}
                                className="form-select"
                                value={profile[field.name] || ''}
                                onChange={e => updateField(field.name, e.target.value)}
                            >
                                <option value="">Select department</option>

                                {departments.map(department => (
                                    <option key={department} value={department}>
                                        {department}
                                    </option>
                                ))}
                            </select>
                        ) : field.name === 'interests' ||
                            field.name === 'collaboration' ? (
                            <textarea
                                id={field.name}
                                className="form-control"
                                rows={4}
                                value={profile[field.name] || ''}
                                onChange={e => updateField(field.name, e.target.value)}
                            />
                        ) : (
                            <input
                                id={field.name}
                                className="form-control"
                                value={profile[field.name] || ''}
                                onChange={e => updateField(field.name, e.target.value)}
                            />
                        )}
                    </div>
                ))}

                {error && <p className="text-danger">{error}</p>}
                {message && <p className="text-success">{message}</p>}

                <button className="btn btn-success" type="submit">
                    Save
                </button>
            </form>
        </main>
    );
}

export default Profile;