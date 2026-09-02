import FacultySidebar from '../../components/FacultySidebar'
import '../../styles/pages/dashboard.css'
import { Bell, AlertCircle, Info, CheckCircle } from 'lucide-react'

const notifications = [
  { id: 1, title: 'IA-2 Schedule Released',        message: 'The Internal Assessment 2 schedule has been released. Please submit marks within 3 days after the exam.', from: 'Dean Academics',  priority: 'HIGH',   time: '3 hours ago', read: false },
  { id: 2, title: 'Faculty Meeting — September 6', message: 'Mandatory faculty meeting scheduled for September 6 at 10:00 AM in the Conference Hall.', from: 'HOD, IS Dept.',  priority: 'HIGH',   time: '1 day ago',   read: false },
  { id: 3, title: 'Research Grant Disbursement',   message: 'DST–SERB grant for project "AI-based Crop Disease Detection" has been disbursed. Check finance portal.', from: 'Finance Dept.', priority: 'MEDIUM', time: '2 days ago',  read: true  },
  { id: 4, title: 'Timetable Update — Week 5',     message: 'Timetable has been revised for Week 5. Please check updated schedule.', from: 'Time Table Comm.', priority: 'LOW', time: '3 days ago',  read: true  },
]

function PriorityIcon({ p }) {
  if (p === 'HIGH')   return <AlertCircle size={18} color="var(--danger-color)" />
  if (p === 'MEDIUM') return <Info size={18} color="var(--warning-color)" />
  return <CheckCircle size={18} color="var(--success-color)" />
}

export default function FacultyNotifications() {
  const unread = notifications.filter(n => !n.read).length

  return (
    <div className="dashboard">
      <FacultySidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>Notifications</h1>
            <p>Faculty announcements and alerts</p>
          </div>
          {unread > 0 && <span className="badge badge-red" style={{ fontSize: '0.95rem', padding: '0.4rem 0.85rem' }}>{unread} unread</span>}
        </div>

        <div className="dashboard-section">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {notifications.map(n => (
              <div key={n.id} className="card" style={{
                borderLeft: `4px solid ${n.priority === 'HIGH' ? 'var(--danger-color)' : n.priority === 'MEDIUM' ? 'var(--warning-color)' : 'var(--success-color)'}`,
                opacity: n.read ? 0.75 : 1,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <PriorityIcon p={n.priority} />
                    <span style={{ fontWeight: n.read ? 500 : 700 }}>{n.title}</span>
                    {!n.read && <span className="badge badge-blue">New</span>}
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{n.time}</span>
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
