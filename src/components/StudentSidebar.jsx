import { useNavigate, useLocation } from 'react-router-dom'
import { 
  Home, User, BookOpen, Calendar, Clock, LogOut,
  Users, BarChart3, Settings
} from 'lucide-react'
import '../styles/sidebar.css'

export default function StudentSidebar() {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/student/dashboard' },
    { icon: User, label: 'My Profile', path: '/student/profile' },
    { icon: BookOpen, label: 'Academics', path: '/student/academics' },
    { icon: Clock, label: 'Attendance', path: '/student/attendance' },
    { icon: Calendar, label: 'Timetable', path: '/student/timetable' },
    { icon: BookOpen, label: 'Library', path: '/student/library' },
    { icon: Users, label: 'Canteen', path: '/student/canteen' },
    { icon: Users, label: 'Clubs', path: '/student/clubs' },
  ]

  const isActive = (path) => location.pathname === path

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
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <button
          className="sidebar-item logout"
          onClick={() => navigate('/')}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )
}
