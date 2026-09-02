import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './App.css'

// ── Public ──────────────────────────────────────────────────────────────
import Home      from './pages/public/Home'
import About     from './pages/public/About'
import Academics from './pages/public/Academics'

// ── Auth ────────────────────────────────────────────────────────────────
import ERPLogin     from './pages/auth/ERPLogin'
import StudentLogin from './pages/auth/StudentLogin'
import FacultyLogin from './pages/auth/FacultyLogin'
import AdminLogin   from './pages/auth/AdminLogin'

// ── Student portal ──────────────────────────────────────────────────────
import StudentDashboard     from './pages/student/StudentDashboard'
import StudentProfile       from './pages/student/StudentProfile'
import StudentAttendance    from './pages/student/StudentAttendance'
import StudentMarks         from './pages/student/StudentMarks'
import StudentCourseOutcomes from './pages/student/StudentCourseOutcomes'
import StudentTimetable     from './pages/student/StudentTimetable'
import StudentLibrary       from './pages/student/StudentLibrary'
import StudentCanteen       from './pages/student/StudentCanteen'
import StudentClubs         from './pages/student/StudentClubs'
import StudentEvents        from './pages/student/StudentEvents'
import StudentNotifications from './pages/student/StudentNotifications'

// ── Faculty portal ──────────────────────────────────────────────────────
import FacultyDashboard      from './pages/faculty/FacultyDashboard'
import FacultyProfile        from './pages/faculty/FacultyProfile'
import FacultyClasses        from './pages/faculty/FacultyClasses'
import FacultyTimetable      from './pages/faculty/FacultyTimetable'
import FacultyAttendance     from './pages/faculty/FacultyAttendance'
import FacultyMarks          from './pages/faculty/FacultyMarks'
import FacultyCourseOutcomes from './pages/faculty/FacultyCourseOutcomes'
import FacultyStudents       from './pages/faculty/FacultyStudents'
import FacultyResearch       from './pages/faculty/FacultyResearch'
import FacultyNotifications  from './pages/faculty/FacultyNotifications'

// ── Admin portal ────────────────────────────────────────────────────────
import AdminDashboard       from './pages/admin/AdminDashboard'
import AdminStudents        from './pages/admin/AdminStudents'
import AdminFaculty         from './pages/admin/AdminFaculty'
import AdminDepartments     from './pages/admin/AdminDepartments'
import AdminCourses         from './pages/admin/AdminCourses'
import AdminClassrooms      from './pages/admin/AdminClassrooms'
import AdminTimetable       from './pages/admin/AdminTimetable'
import AdminAttendance      from './pages/admin/AdminAttendance'
import AdminMarks           from './pages/admin/AdminMarks'
import AdminCampusOccupancy from './pages/admin/AdminCampusOccupancy'
import AdminLibrary         from './pages/admin/AdminLibrary'
import AdminCanteen         from './pages/admin/AdminCanteen'
import AdminClubs           from './pages/admin/AdminClubs'
import AdminEvents          from './pages/admin/AdminEvents'
import AdminResearch        from './pages/admin/AdminResearch'
import AdminNotifications   from './pages/admin/AdminNotifications'

// ── CampusVerse AI ──────────────────────────────────────────────────────
import GenieChat          from './pages/campusverse/GenieChat'
import DigitalTwin        from './pages/campusverse/DigitalTwin'
import OpportunityMatcher from './pages/campusverse/OpportunityMatcher'
import WhatIfSimulator    from './pages/campusverse/WhatIfSimulator'
import CampusAnalytics    from './pages/campusverse/CampusAnalytics'

function App() {
  return (
    <Router>
      <Routes>

        {/* ── Public ── */}
        <Route path="/"          element={<Home />} />
        <Route path="/about"     element={<About />} />
        <Route path="/academics" element={<Academics />} />

        {/* ── Auth ── */}
        <Route path="/erp"            element={<ERPLogin />} />
        <Route path="/login/student"  element={<StudentLogin />} />
        <Route path="/login/faculty"  element={<FacultyLogin />} />
        <Route path="/login/admin"    element={<AdminLogin />} />

        {/* ── Student ── */}
        <Route path="/student/dashboard"      element={<StudentDashboard />} />
        <Route path="/student/profile"        element={<StudentProfile />} />
        <Route path="/student/attendance"     element={<StudentAttendance />} />
        <Route path="/student/marks"          element={<StudentMarks />} />
        <Route path="/student/course-outcomes" element={<StudentCourseOutcomes />} />
        <Route path="/student/timetable"      element={<StudentTimetable />} />
        <Route path="/student/library"        element={<StudentLibrary />} />
        <Route path="/student/canteen"        element={<StudentCanteen />} />
        <Route path="/student/clubs"          element={<StudentClubs />} />
        <Route path="/student/events"         element={<StudentEvents />} />
        <Route path="/student/notifications"  element={<StudentNotifications />} />

        {/* ── Faculty ── */}
        <Route path="/faculty/dashboard"       element={<FacultyDashboard />} />
        <Route path="/faculty/profile"         element={<FacultyProfile />} />
        <Route path="/faculty/classes"         element={<FacultyClasses />} />
        <Route path="/faculty/timetable"       element={<FacultyTimetable />} />
        <Route path="/faculty/attendance"      element={<FacultyAttendance />} />
        <Route path="/faculty/marks"           element={<FacultyMarks />} />
        <Route path="/faculty/course-outcomes" element={<FacultyCourseOutcomes />} />
        <Route path="/faculty/students"        element={<FacultyStudents />} />
        <Route path="/faculty/research"        element={<FacultyResearch />} />
        <Route path="/faculty/notifications"   element={<FacultyNotifications />} />

        {/* ── Admin ── */}
        <Route path="/admin/dashboard"       element={<AdminDashboard />} />
        <Route path="/admin/students"        element={<AdminStudents />} />
        <Route path="/admin/faculty"         element={<AdminFaculty />} />
        <Route path="/admin/departments"     element={<AdminDepartments />} />
        <Route path="/admin/courses"         element={<AdminCourses />} />
        <Route path="/admin/classrooms"      element={<AdminClassrooms />} />
        <Route path="/admin/timetable"       element={<AdminTimetable />} />
        <Route path="/admin/attendance"      element={<AdminAttendance />} />
        <Route path="/admin/marks"           element={<AdminMarks />} />
        <Route path="/admin/campus-occupancy" element={<AdminCampusOccupancy />} />
        <Route path="/admin/library"         element={<AdminLibrary />} />
        <Route path="/admin/canteen"         element={<AdminCanteen />} />
        <Route path="/admin/clubs"           element={<AdminClubs />} />
        <Route path="/admin/events"          element={<AdminEvents />} />
        <Route path="/admin/research"        element={<AdminResearch />} />
        <Route path="/admin/notifications"   element={<AdminNotifications />} />

        {/* ── CampusVerse AI ── */}
        <Route path="/campusverse"            element={<GenieChat />} />
        <Route path="/campusverse/twin"       element={<DigitalTwin />} />
        <Route path="/campusverse/matcher"    element={<OpportunityMatcher />} />
        <Route path="/campusverse/simulator"  element={<WhatIfSimulator />} />
        <Route path="/campusverse/analytics"  element={<CampusAnalytics />} />

      </Routes>
    </Router>
  )
}

export default App
