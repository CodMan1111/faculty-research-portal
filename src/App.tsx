import Profile from './profile'
import Bookmarks from './bookmarks'
import './App.css'
import ForgotPassword from './forgot-password'
import Login from './login'
import CreateAccount from './create-account'
import UpdatePassword from './update-password'
import { Routes, Route } from 'react-router'
import ChangePassword from './change-password'

function App() {
    return (
        <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/create-account" element={<CreateAccount />} />
            <Route path="/update-password" element={<UpdatePassword />} />
            <Route path="/change-password" element={<ChangePassword />} />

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