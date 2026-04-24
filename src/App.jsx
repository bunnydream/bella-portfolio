import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'

import Home from './pages/Home'
import About from './pages/About'
import OtherWork from './pages/OtherWork'
import CaseStudyDetail from './pages/CaseStudyDetail'

import AdminLogin from './pages/admin/AdminLogin'
import AdminLayout from './pages/admin/AdminLayout'
import AdminHome from './pages/admin/AdminHome'
import AdminCaseStudies from './pages/admin/AdminCaseStudies'
import AdminAbout from './pages/admin/AdminAbout'
import AdminOtherWork from './pages/admin/AdminOtherWork'
import AdminResume from './pages/admin/AdminResume'

function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
          <Route path="/other-work" element={<PublicLayout><OtherWork /></PublicLayout>} />
          <Route path="/case-studies/:slug" element={<PublicLayout><CaseStudyDetail /></PublicLayout>} />

          {/* Admin routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminHome />} />
            <Route path="case-studies" element={<AdminCaseStudies />} />
            <Route path="about" element={<AdminAbout />} />
            <Route path="other-work" element={<AdminOtherWork />} />
            <Route path="resume" element={<AdminResume />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
