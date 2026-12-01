import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { supabase } from './supaClient'

export default function PortalLayout() {
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')

  const [isFaculty, setIsFaculty] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function checkFaculty() {
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (cancelled || authError || !user) return

        const { data: profile, error } = await supabase
            .from('Profiles')
            .select('role')
            .eq('user_id', user.id)
            .maybeSingle()

        if (!cancelled && !error) {
            setIsFaculty(profile?.role === 'faculty')
        }
    }

    void checkFaculty()

    return () => {
      cancelled = true
    }
  }, [])

  async function signOut() {
    setIsSigningOut(true)
    setSignOutError('')

    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) {
      setSignOutError(error.message)
    }

    setIsSigningOut(false)
  }

  return (
    <>
      <header className="portal-header">
        <div className="portal-header-inner">
          <Link className="portal-brand" to="/dashboard">Faculty Research Portal</Link>
          <nav className="portal-nav" aria-label="Portal navigation">
            <NavLink to="/dashboard" end>Dashboard</NavLink>
            <NavLink to="/projects" end>Browse Projects</NavLink>
            <NavLink to="/bookmarks">My Bookmarks</NavLink>
            <NavLink to="/profile">My Profile</NavLink>
            {isFaculty && (
              <NavLink className="portal-create-project" to="/projects/new">
                Create project
              </NavLink>
            )}
            <NavLink to="/change-password">Change Password</NavLink>
            <button type="button" onClick={signOut} disabled={isSigningOut}>
              {isSigningOut ? 'Signing out…' : 'Sign out'}
            </button>
          </nav>
        </div>
      </header>
      <main className="portal-content">
        {signOutError && <p role="alert">Could not sign out. {signOutError}</p>}
        <Outlet />
      </main>
    </>
  )
}
