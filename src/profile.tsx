import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from './supaClient';

type ProfileProps = {
    role: 'student' | 'faculty';
    initialProfile: Record<string, string>;
    onSave: (profile: Record<string, string>) => Promise<void>;
};

function Profile({
    role,
    initialProfile,
    onSave
}: ProfileProps) {
    const [profile, setProfile] = useState(initialProfile);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const fields = role === 'faculty'
        ? [
            { name: 'name', label: 'Full Name' },
            { name: 'department', label: 'Department' },
            { name: 'email', label: 'Contact Email' },
            { name: 'research_interests', label: 'Research Interests' },
            { name: 'areas_of_expertise', label: 'Skills / Areas of Expertise' },
            { name: 'publications', label: 'Publications' },
            { name: 'ongoing_projects', label: 'Ongoing Projects' },
            { name: 'collaboration_interests', label: 'Collaboration Interests' }
        ]
        : [
            { name: 'name', label: 'Full Name' },
            { name: 'major', label: 'Major / Program' },
            { name: 'academic_level', label: 'Academic Level' },
            { name: 'research_interests', label: 'Areas of Interest' },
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
        if (saving) return;
        setMessage('');
        setError('');

        if (!profile.name?.trim()) {
            setError('Please enter your full name.');
            return;
        }

        setSaving(true);
        try {
            await onSave(Object.fromEntries(
                fields.map(({ name }) => [name, (profile[name] ?? '').trim()])
            ));
            setMessage('Profile saved successfully.');
        } catch {
            setError('Unable to save profile.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="portal-page wireframe-page">
            <h1>My Profile</h1>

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

                        {field.name === 'research_interests' ||
                            field.name === 'collaboration_interests' ? (
                            <textarea
                                id={field.name}
                                className="form-control"
                                rows={4}
                                placeholder={field.name === 'collaboration_interests'
                                    ? 'Which project and what kind of collaborators are you looking for?'
                                    : undefined}
                                value={profile[field.name] || ''}
                                onChange={e => updateField(field.name, e.target.value)}
                            />
                        ) : (
                            <input
                                type={field.name === 'email' ? 'email' : 'text'}
                                required={field.name === 'name'}
                                id={field.name}
                                className="form-control"
                                value={profile[field.name] || ''}
                                onChange={e => updateField(field.name, e.target.value)}
                            />
                        )}
                    </div>
                ))}

                {error && <p className="text-danger" role="alert">{error}</p>}
                {message && <p className="text-success" role="status">{message}</p>}

                <button className="btn btn-success" type="submit" disabled={saving}>
                    {saving ? 'Saving…' : 'Save'}
                </button>
            </form>
        </section>
    );
}

type LoadedProfile = {
    userId: string;
    role: ProfileProps['role'];
    values: ProfileProps['initialProfile'];
};

async function loadProfile(): Promise<LoadedProfile> {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) throw new Error('Could not verify the signed-in user.');

    const { data, error } = await supabase
        .from('Profiles')
        .select('role, name, department, email, research_interests, skills, areas_of_expertise, publications, ongoing_projects, collaboration_interests, major, academic_level')
        .eq('user_id', user.id)
        .single();

    if (error) throw error;
    const { role, ...fields } = data;
    if (role !== 'student' && role !== 'faculty') {
        throw new Error('No supported profile role.');
    }

    const values = Object.fromEntries(
        Object.entries(fields).map(([key, value]) => [key, value ?? ''])
    );
    if (role === 'faculty' && fields.areas_of_expertise === null) {
        values.areas_of_expertise = values.skills;
    }

    return { userId: user.id, role, values };
}

export default function ProfilePage() {
    const [loaded, setLoaded] = useState<LoadedProfile | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        loadProfile().then(profile => {
            if (active) setLoaded(profile);
        }).catch(() => {
            if (active) setError('Could not load your profile.');
        });
        return () => { active = false; };
    }, []);

    if (error) return <p role="alert">{error}</p>;
    if (!loaded) return <p role="status">Loading profile…</p>;

    const { userId, role, values } = loaded;

    async function saveProfile(fields: Record<string, string>) {
        const { error } = await supabase
            .from('Profiles')
            .update(fields)
            .eq('user_id', userId)
            .eq('role', role)
            .select('id')
            .single();
        if (error) throw error;
    }

    return <Profile role={role} initialProfile={values} onSave={saveProfile} />;
}
