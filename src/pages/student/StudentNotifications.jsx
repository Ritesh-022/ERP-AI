import StudentSidebar from '../../components/StudentSidebar'
import '../../styles/pages/dashboard.css'
import { Bell, AlertCircle, Info, CheckCircle } from 'lucide-react'

const notifications = [
  { id: 1, title: 'Internal Assessment Schedule', message: 'IA-2 examinations will commence from September 15, 2026. Timetable has been uploaded to the portal.', from: 'Administration', priority: 'HIGH',   time: '2 hours ago',  read: false },
  { id: 2, title: 'Attendance Warning',           message: 'Your attendance in Web Technology (18CS47) has fallen below 75%. Please attend all upcoming classes.', from: 'Faculty Office', priority: 'HIGH',   time: '1 day ago',    read: false },
  { id: 3, title: 'Library Book Due',             message: 'The book "Database System Concepts" is overdue. Please return it at the earliest to avoid fine.', from: 'Library',        priority: 'MEDIUM', time: '2 days ago',   read: true  },
  { id: 4, title: 'Hackathon Registration Open',  message: 'National Hackathon 2026 registrations are open. Last date: September 7. Register via the Events portal.', from: 'Coding Club',    priority: 'LOW',    time: '3 days ago',   read: true  },
  { id: 5, title: 'Campus Maintenance Notice',    message: 'Block B classrooms will be unavailable on September 8 due to scheduled maintenance.', from: 'Administration', priority: 'MEDIUM', time: '4 days ago',   read: true  },
]

function PriorityIcon({ p }) {
  if (p === 'HIGH')   return <AlertCircle size={18} color="var(--danger-color)" />
  if (p === 'MEDIUM') return <Info size={18} color="var(--warning-color)" />
  return <CheckCircle size={18} color="var(--success-color)" />
}

function priorityBadge(p) {
  if (p === 'HIGH')   return <span className="badge badge-red">High</span>
  if (p === 'MEDIUM') return <span className="badge badge-yellow">Medium</span>
  return <span className="badge badge-green">Low</span>
}

export default function StudentNotifications() {
  const unread = notifications.filter(n => !n.read).length

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>Notifications</h1>
            <p>Announcements and alerts from admin and faculty</p>
          </div>
          {unread > 0 && (
            <span className="badge badge-red" style={{ fontSize: '0.95rem', padding: '0.4rem 0.85rem' }}>
              {unread} unread
            </span>
          )}
        </div>

        <div className="dashboard-section">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {notifications.map((n) => (
              <div key={n.id} className="card" style={{
                borderLeft: `4px solid ${n.priority === 'HIGH' ? 'var(--danger-color)' : n.priority === 'MEDIUM' ? 'var(--warning-color)' : 'var(--success-color)'}`,
                opacity: n.read ? 0.75 : 1,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <PriorityIcon p={n.priority} />
                    <span style={{ fontWeight: n.read ? 500 : 700 }}>{n.title}</span>
                    {!n.read && <span className="badge badge-blue">New</span>}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {priorityBadge(n.priority)}
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{n.time}</span>
                  </div>
                </div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.9rem', marginBottom: '0.5rem' }}>{n.message}</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Bell size={12} /> From: {n.from}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
