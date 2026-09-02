import { useEffect, useState } from 'react'
import StudentSidebar from '../../components/StudentSidebar'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'
import { Bell, AlertCircle, Info, CheckCircle } from 'lucide-react'

function PriorityIcon({ p }) {
  if (p === 'HIGH')   return <AlertCircle size={17} color="var(--danger-color)"/>
  if (p === 'MEDIUM') return <Info        size={17} color="var(--warning-color)"/>
  return <CheckCircle size={17} color="var(--success-color)"/>
}

export default function StudentNotifications() {
  const { user } = useAuth()
  const [notifs,  setNotifs]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.id) return
    api.getUserNotifications(user.id, 'student')
      .then(setNotifs)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  const markRead = async (n) => {
    try { await api.markNotifRead(n.notif_id, user.id) } catch {}
    setNotifs(prev => prev.map(x => x.notif_id === n.notif_id ? { ...x, read: true } : x))
  }

  const unread = notifs.filter(n => !n.read).length

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div>
            <h1>Notifications</h1>
            <p>Announcements and alerts</p>
          </div>
          {unread > 0 && (
            <span className="badge badge-red" style={{ fontSize:'0.95rem', padding:'0.4rem 0.85rem' }}>
              {unread} unread
            </span>
          )}
        </div>

        <div className="dashboard-section">
          {loading ? (
            <p style={{ color:'var(--text-secondary)' }}>Loading…</p>
          ) : notifs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔔</div>
              <p>No notifications yet.</p>
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
              {notifs.map(n => (
                <div key={n.notif_id} className="card"
                  style={{
                    borderLeft:`4px solid ${n.priority==='HIGH'?'var(--danger-color)':n.priority==='MEDIUM'?'var(--warning-color)':'var(--success-color)'}`,
                    opacity: n.read ? 0.72 : 1,
                    cursor: 'pointer',
                  }}
                  onClick={() => !n.read && markRead(n)}
                >
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.45rem',
                                flexWrap:'wrap', gap:'0.5rem' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.55rem' }}>
                      <PriorityIcon p={n.priority}/>
                      <span style={{ fontWeight: n.read ? 500 : 700 }}>{n.title}</span>
                      {!n.read && <span className="badge badge-blue">New</span>}
                    </div>
                    <span style={{ color:'var(--text-secondary)', fontSize:'0.8rem' }}>
                      {new Date(n.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ color:'var(--text-secondary)', lineHeight:1.6, fontSize:'0.9rem',
                               marginBottom:'0.4rem' }}>{n.message}</p>
                  <p style={{ fontSize:'0.78rem', color:'var(--text-secondary)',
                               display:'flex', alignItems:'center', gap:'0.3rem' }}>
                    <Bell size={11}/> From: {n.from_name}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
