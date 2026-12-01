import { useState, type FormEvent } from 'react';
import logo from './assets/QuinnipiacLogo.jpg';
import jumbotronBackground from './assets/quinnipaic.jpeg';
import { supabase } from './supaClient';

function ChangePassword () {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');
        setMessage('');

        if (newPassword.length < 8) {
            setError('Your new password must be at least 8 characters long.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('The new passwords do not match.');
            return;
        }

        setIsSubmitting(true);

        const { data: { user } } = await supabase.auth.getUser();
        if (!user?.email) {
            setError('You must be logged in to change your password.');
            setIsSubmitting(false);
            return;
        }

        const { error: signInError } = await supabase.auth.signInWithPassword({ email: user.email, password: currentPassword });
        if (signInError) {
            setError('Your current password is incorrect.');
            setIsSubmitting(false);
            return;
        }

        const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
        setIsSubmitting(false);

        if (updateError) {
            setError(updateError.message);
            return;
        }

        setMessage('Your password has been changed.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
    }

    return (
        <section className="login-jumbotron" style={{ backgroundImage: `url(${jumbotronBackground})` }}>
            <form className="login-form" onSubmit={handleSubmit}>
                <div className="login-card">
                    <h1>Change Password</h1>
                    <label htmlFor="current-password">Current password</label>
                    <input id="current-password" type="password" autoComplete="current-password" required
                           value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
                </div>
                <div className="login-card">
                    <label htmlFor="new-password">New password</label>
                    <input id="new-password" type="password" autoComplete="new-password" minLength={8} required
                           value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                </div>
                <div className="login-card">
                    <label htmlFor="confirm-password">Confirm new password</label>
                    <input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required
                           value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                </div>
                {error && <p className="failed-login" role="alert">{error}</p>}
                {message && <p role="status">{message}</p>}
                <button className="btn rounded-pill btn-dark" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Updating...' : 'Update Password'}
                </button>
                <img src={logo} className="image" alt="Quinnipiac University" />
            </form>
        </section>
    );
}

export default ChangePassword;