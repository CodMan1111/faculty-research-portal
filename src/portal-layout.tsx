import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { supabase } from './supaClient'

export default function PortalLayout() {
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')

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
            <NavLink to="/projects">Browse Projects</NavLink>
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
