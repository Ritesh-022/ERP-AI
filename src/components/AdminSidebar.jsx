import { useNavigate, useLocation } from 'react-router-dom'
import { 
  Home, Users, BarChart3, LogOut, Building2, BookOpen, Users2, Settings
} from 'lucide-react'
import '../styles/sidebar.css'

export default function AdminSidebar() {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: Users, label: 'Students', path: '/admin/students' },
    { icon: Users2, label: 'Faculty', path: '/admin/faculty' },
    { icon: Building2, label: 'Campus Occupancy', path: '/admin/campus-occupancy' },
    { icon: BookOpen, label: 'Library', path: '/admin/library' },
    { icon: BarChart3, label: 'Analytics', path: '/admin/analytics' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ]

  const isActive = (path) => location.pathname === path

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Admin Portal</h2>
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
