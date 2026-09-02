import { useNavigate, useLocation } from 'react-router-dom'
import { 
  Home, User, BookOpen, Clock, LogOut, Users, Microscope
} from 'lucide-react'
import '../styles/sidebar.css'

export default function FacultySidebar() {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/faculty/dashboard' },
    { icon: User, label: 'My Profile', path: '/faculty/profile' },
    { icon: BookOpen, label: 'My Classes', path: '/faculty/classes' },
    { icon: Clock, label: 'Timetable', path: '/faculty/timetable' },
    { icon: Users, label: 'Attendance', path: '/faculty/attendance' },
    { icon: Users, label: 'Students', path: '/faculty/students' },
    { icon: Microscope, label: 'Research', path: '/faculty/research' },
  ]

  const isActive = (path) => location.pathname === path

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
