import { useState, type FormEvent } from 'react';

type ProfileProps = {
    role: 'student' | 'faculty';
    initialProfile: Record<string, string>;
    onSave: (profile: Record<string, string>) => Promise<void>;
};

function Profile({ role, initialProfile, onSave }: ProfileProps) {
    const [profile, setProfile] = useState(initialProfile);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const fields = role === 'student'
        ? [
            { name: 'name', label: 'Full Name' },
            { name: 'major', label: 'Major / Program' },
            { name: 'academicLevel', label: 'Academic Level' },
            { name: 'interests', label: 'Areas of Interest' },
            { name: 'skills', label: 'Skills' }
        ]
        : [
            { name: 'name', label: 'Full Name' },
            { name: 'department', label: 'Department / School' },
            { name: 'contact', label: 'Contact Information' },
            { name: 'interests', label: 'Research Interests' },
            { name: 'expertise', label: 'Areas of Expertise' },
            { name: 'publications', label: 'Publications' },
            { name: 'projects', label: 'Ongoing Projects' },
            { name: 'collaboration', label: 'Collaboration Interests' }
        ];

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setMessage('');
        setError('');

        if (!profile.name?.trim()) {
            setError('Please enter your full name.');
            return;
        }

        setSaving(true);

        try {
            await onSave(profile);
            setMessage('Profile saved successfully.');
        } catch {
            setError('Unable to save profile. Please try again.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <main className="container py-5">
            <div className="card shadow-sm p-4 mx-auto"
                 style={{ maxWidth: '800px' }}>

                <h1>My Profile</h1>
                <p>{role === 'faculty' ? 'Faculty' : 'Student'} Profile</p>

                <form onSubmit={handleSubmit}>
                    {fields.map(field => (
                        <div className="mb-3 text-start" key={field.name}>
                            <label className="form-label"
                                   htmlFor={field.name}>
                                {field.label}
                            </label>

                            <input
                                id={field.name}
                                className="form-control"
                                value={profile[field.name] || ''}
                                required={field.name === 'name'}
                                onChange={e => setProfile({
                                    ...profile,
                                    [field.name]: e.target.value
                                })}
                            />
                        </div>
                    ))}

                    {error && (
                        <div className="alert alert-danger">{error}</div>
                    )}

                    {message && (
                        <div className="alert alert-success">{message}</div>
                    )}

                    <button
                        className="btn btn-primary"
                        type="submit"
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : 'Save Profile'}
                    </button>
                </form>
            </div>
        </main>
    );
}

export default Profile;