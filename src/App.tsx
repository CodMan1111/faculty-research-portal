import Profile from './profile'
import Bookmarks from './bookmarks'
import { Route, Routes } from 'react-router'
import './App.css'
import ChangePassword from './change-password'
import CreateAccount from './create-account'
import Dashboard from './dashboard'
import ForgotPassword from './forgot-password'
import Login from './login'
import PortalLayout from './portal-layout'
import ProjectDetails from './project-details'
import ProtectedRoute from './protected-routes'
import UpdatePassword from './update-password'
import ProjectForm from './project-form'
import BrowseProjects from './browse-projects'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/create-account" element={<CreateAccount />} />
      <Route path="/update-password" element={<UpdatePassword />} />
      <Route element={<ProtectedRoute><PortalLayout /></ProtectedRoute>}>
        {/* Book marks in the dashboard page */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/projects" element={<BrowseProjects />} />
        <Route path="/projects/new" element={<ProjectForm />} />
        <Route path="/projects/:projectId/edit" element={<ProjectForm />} />
        <Route path="/projects/:projectId" element={<ProjectDetails />} />
        <Route path="/change-password" element={<ChangePassword />} />
      </Route>
      {import.meta.env.DEV && (
        <Route
          path="/profile-preview"
          element={
            <Profile
              role="faculty"
              initialProfile={{}}
              onSave={async () => {
                throw new Error('Preview only');
              }}
            />
          }
        />
      )}

      {import.meta.env.DEV && (
        <Route
          path="/bookmarks-preview"
          element={
            <Bookmarks
              initialBookmarks={[
                { id: 1, title: 'Sample Research Project 1' },
                { id: 2, title: 'Sample Research Project 2' }
              ]}
              onRemove={() => Promise.resolve()}
            />
          }
        />
      )}
    </Routes>
  )
}

export default App
