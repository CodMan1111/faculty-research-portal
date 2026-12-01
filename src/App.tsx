import { Link, Route, Routes } from 'react-router'
import './App.css'
import ChangePassword from './change-password'
import CreateAccount from './create-account'
import ForgotPassword from './forgot-password'
import Login from './login'
import PortalLayout from './portal-layout'
import ProjectDetails from './project-details'
import ProtectedRoute from './protected-routes'
import UpdatePassword from './update-password'
import ProjectForm from './project-form'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/create-account" element={<CreateAccount />} />
      <Route path="/update-password" element={<UpdatePassword />} />
      <Route element={<ProtectedRoute><PortalLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={
          <>
          <h1>Dashboard</h1>
          <Link to="/projects/1">Barriers to Preventive Care in Connecticut</Link>
          </>
        } />
        <Route path="/projects/new" element={<ProjectForm />} />
        <Route path="/projects/:projectId/edit" element={<ProjectForm />} />
        <Route path="/projects/:projectId" element={<ProjectDetails />} />
        <Route path="/change-password" element={<ChangePassword />} />
      </Route>
    </Routes>
  )
}

export default App
