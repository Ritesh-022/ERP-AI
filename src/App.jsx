import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './App.css'

// Public pages
import Home from './pages/public/Home'
import About from './pages/public/About'
import Academics from './pages/public/Academics'

// Auth pages
import ERPLogin from './pages/auth/ERPLogin'
import StudentLogin from './pages/auth/StudentLogin'
import FacultyLogin from './pages/auth/FacultyLogin'
import AdminLogin from './pages/auth/AdminLogin'

// Student portal
import StudentDashboard from './pages/student/StudentDashboard'
import StudentProfile from './pages/student/StudentProfile'
import StudentAttendance from './pages/student/StudentAttendance'
import StudentTimetable from './pages/student/StudentTimetable'
import StudentLibrary from './pages/student/StudentLibrary'
import StudentCanteen from './pages/student/StudentCanteen'
import StudentClubs from './pages/student/StudentClubs'

// Faculty portal
import FacultyDashboard from './pages/faculty/FacultyDashboard'
import FacultyClasses from './pages/faculty/FacultyClasses'
import FacultyAttendance from './pages/faculty/FacultyAttendance'

// Admin portal
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminStudents from './pages/admin/AdminStudents'
import AdminFaculty from './pages/admin/AdminFaculty'
import AdminCampusOccupancy from './pages/admin/AdminCampusOccupancy'

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/academics" element={<Academics />} />

        {/* Auth Routes */}
        <Route path="/erp" element={<ERPLogin />} />
        <Route path="/login/student" element={<StudentLogin />} />
        <Route path="/login/faculty" element={<FacultyLogin />} />
        <Route path="/login/admin" element={<AdminLogin />} />

        {/* Student Routes */}
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/profile" element={<StudentProfile />} />
        <Route path="/student/attendance" element={<StudentAttendance />} />
        <Route path="/student/timetable" element={<StudentTimetable />} />
        <Route path="/student/library" element={<StudentLibrary />} />
        <Route path="/student/canteen" element={<StudentCanteen />} />
        <Route path="/student/clubs" element={<StudentClubs />} />

        {/* Faculty Routes */}
        <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
        <Route path="/faculty/classes" element={<FacultyClasses />} />
        <Route path="/faculty/attendance" element={<FacultyAttendance />} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/students" element={<AdminStudents />} />
        <Route path="/admin/faculty" element={<AdminFaculty />} />
        <Route path="/admin/campus-occupancy" element={<AdminCampusOccupancy />} />
      </Routes>
    </Router>
  )
}

export default App
