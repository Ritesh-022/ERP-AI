import { useNavigate, useLocation } from 'react-router-dom'
import {
  Home, User, BookOpen, Calendar, Clock, LogOut,
  Users, UtensilsCrossed, Trophy, Bell, Brain, BarChart3, GraduationCap
} from 'lucide-react'
import '../styles/sidebar.css'
import { useAuth } from '../context/AuthContext'

export default function StudentSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()

  const menuItems = [
    { icon: Home,            label: 'Dashboard',       path: '/student/dashboard' },
    { icon: User,            label: 'My Profile',      path: '/student/profile' },
    { icon: Clock,           label: 'Attendance',      path: '/student/attendance' },
    { icon: BarChart3,       label: 'Marks',           path: '/student/marks' },
    { icon: GraduationCap,   label: 'Course Outcomes', path: '/student/course-outcomes' },
    { icon: Calendar,        label: 'Timetable',       path: '/student/timetable' },
    { icon: BookOpen,        label: 'Library',         path: '/student/library' },
    { icon: UtensilsCrossed, label: 'Canteen',         path: '/student/canteen' },
    { icon: Trophy,          label: 'Clubs',           path: '/student/clubs' },
    { icon: Calendar,        label: 'Events',          path: '/student/events' },
    { icon: Bell,            label: 'Notifications',   path: '/student/notifications' },
    { icon: Brain,           label: 'CampusVerse AI',  path: '/campusverse' },
  ]

  const isActive = (path) => location.pathname === path

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Student Portal</h2>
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
