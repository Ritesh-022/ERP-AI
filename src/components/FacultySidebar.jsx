import { useNavigate, useLocation } from 'react-router-dom'
import {
  Home, User, BookOpen, Clock, LogOut, Users, Microscope,
  BarChart3, GraduationCap, Bell, Calendar
} from 'lucide-react'
import '../styles/sidebar.css'
import { useAuth } from '../context/AuthContext'

export default function FacultySidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()

  const menuItems = [
    { icon: Home,          label: 'Dashboard',       path: '/faculty/dashboard' },
    { icon: User,          label: 'My Profile',      path: '/faculty/profile' },
    { icon: BookOpen,      label: 'My Classes',      path: '/faculty/classes' },
    { icon: Calendar,      label: 'Timetable',       path: '/faculty/timetable' },
    { icon: Clock,         label: 'Attendance',      path: '/faculty/attendance' },
    { icon: BarChart3,     label: 'Marks',           path: '/faculty/marks' },
    { icon: GraduationCap, label: 'Course Outcomes', path: '/faculty/course-outcomes' },
    { icon: Users,         label: 'Students',        path: '/faculty/students' },
    { icon: Microscope,    label: 'Research',        path: '/faculty/research' },
    { icon: Bell,          label: 'Notifications',   path: '/faculty/notifications' },
  ]

  const isActive = (path) => location.pathname === path

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Faculty Portal</h2>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item, idx) => {
          const Icon = item.icon
          return (
            <button
              key={idx}
              className={`sidebar-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-item logout" onClick={handleLogout}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )
}
