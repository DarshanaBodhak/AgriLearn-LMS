import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Login from './pages/Login'
import Register from './pages/Register'
import Courses from './pages/Courses'
import CourseView from './pages/CourseView'
import Dashboard from './pages/Dashboard'
import ManageCourse from './pages/ManageCourse'

const Protected = ({ children }) => {
  const token = localStorage.getItem('token')
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <div className="container py-4">
        <Routes>
          <Route path="/" element={<Courses />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/course/:id" element={<CourseView />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <Protected>
                <Dashboard />
              </Protected>
            }
          />
          <Route
            path="/manage"
            element={
              <Protected>
                <ManageCourse />
              </Protected>
            }
          />
          {/* Optional: 404 route */}
          {/* <Route path="*" element={<Navigate to="/" replace />} /> */}
        </Routes>
      </div>
      <Footer /> {/* ✅ Footer appears on all pages */}
    </BrowserRouter>
  )
}
