import { useNavigate, useLocation } from 'react-router-dom'
import {
  Home, Users, LogOut, Building2, BookOpen, Users2,
  BarChart3, Bell, Calendar, UtensilsCrossed, Trophy,
  GraduationCap, Microscope, Clock, BookMarked
} from 'lucide-react'
import '../styles/sidebar.css'
import { useAuth } from '../context/AuthContext'

export default function AdminSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()

  const menuItems = [
    { icon: Home,            label: 'Dashboard',        path: '/admin/dashboard' },
    { icon: Users,           label: 'Students',         path: '/admin/students' },
    { icon: Users2,          label: 'Faculty',          path: '/admin/faculty' },
    { icon: GraduationCap,   label: 'Departments',      path: '/admin/departments' },
    { icon: BookMarked,      label: 'Courses',          path: '/admin/courses' },
    { icon: Building2,       label: 'Classrooms',       path: '/admin/classrooms' },
    { icon: Calendar,        label: 'Timetable',        path: '/admin/timetable' },
    { icon: Clock,           label: 'Attendance',       path: '/admin/attendance' },
    { icon: BarChart3,       label: 'Marks',            path: '/admin/marks' },
    { icon: Building2,       label: 'Campus Occupancy', path: '/admin/campus-occupancy' },
    { icon: BookOpen,        label: 'Library',          path: '/admin/library' },
    { icon: UtensilsCrossed, label: 'Canteen',          path: '/admin/canteen' },
    { icon: Trophy,          label: 'Clubs',            path: '/admin/clubs' },
    { icon: Calendar,        label: 'Events',           path: '/admin/events' },
    { icon: Microscope,      label: 'Research',         path: '/admin/research' },
    { icon: Bell,            label: 'Notifications',    path: '/admin/notifications' },
  ]

  const isActive = (path) => location.pathname === path

  const handleLogout = () => { logout(); navigate('/') }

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
