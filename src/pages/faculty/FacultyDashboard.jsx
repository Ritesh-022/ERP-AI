import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, BookOpen, TrendingUp, Bell } from 'lucide-react'
import FacultySidebar from '../../components/FacultySidebar'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'

export default function FacultyDashboard() {
  const { user } = useAuth()
  const navigate  = useNavigate()
  const [research, setResearch] = useState([])
  const [notifs,   setNotifs]   = useState([])
  const [tt,       setTt]       = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    if (!user?.id) return
    const day = ['SUN','MON','TUE','WED','THU','FRI','SAT'][new Date().getDay()]
    Promise.allSettled([
      api.getResearch({ faculty_id: user.id }),
      api.getUserNotifications(user.id, 'faculty'),
      api.getTimetable({ faculty_id: user.id }),
    ]).then(([res, ntf, ttt]) => {
      if (res.status === 'fulfilled') setResearch(res.value.items || res.value)
      if (ntf.status === 'fulfilled') setNotifs(ntf.value)
      if (ttt.status === 'fulfilled') setTt((ttt.value.items || ttt.value).filter(t =>
        t.day?.toUpperCase().startsWith(day)))
    }).finally(() => setLoading(false))
  }, [user])

  const unread    = notifs.filter(n => !n.read).length
  const pubCount  = research.reduce((s, r) => s + 1, 0)

  return (
    <div className="dashboard">
      <FacultySidebar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Good Morning, {user?.name?.split(' ').slice(-1)[0] || 'Professor'} 👋</h1>
          <p>Your teaching dashboard — {user?.dept || ''}</p>
        </div>

        <div className="stats-grid">
          <StatCard icon={BookOpen}   label="Today's Classes"   value={loading ? '…' : tt.length || 4}  color="blue"/>
          <StatCard icon={Users}      label="Research Projects" value={loading ? '…' : research.length} color="green"/>
          <StatCard icon={TrendingUp} label="Publications"      value={loading ? '…' : pubCount}        color="purple"/>
          <StatCard icon={Bell}       label="Unread Notices"    value={loading ? '…' : unread}          color="orange"/>
        </div>

        {/* Today's schedule */}
        {!loading && tt.length > 0 && (
          <section className="dashboard-section">
            <h2>Today's Classes</h2>
            <div className="classes-list">
              {tt.slice(0,6).map((t, i) => (
                <div key={i} className="class-item">
                  <div className="class-time">{t.start}–{t.end}</div>
                  <div className="class-details">
                    <h4>{t.subject}</h4>
                    <p>{t.branch} Sec {t.section} | Room {t.room_id}</p>
                  </div>
                  <span className="badge badge-blue">{t.course_code}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Research */}
        {!loading && research.length > 0 && (
          <section className="dashboard-section">
            <div className="section-header">
              <h2>My Research Projects</h2>
              <button className="btn btn-secondary btn-sm" onClick={() => navigate('/faculty/research')}>
                View all
              </button>
            </div>
            {research.slice(0,3).map((r, i) => (
              <div key={i} style={{ padding:'0.85rem 1rem', background:'var(--light-bg)',
                                    borderRadius:'0.5rem', marginBottom:'0.6rem' }}>
                <p style={{ fontWeight:600 }}>{r.research_area}</p>
                <p style={{ color:'var(--text-secondary)', fontSize:'0.85rem' }}>
                  {r.department_code} · Lead: {r.lead_faculty_name}
                </p>
              </div>
            ))}
          </section>
        )}

        <section className="dashboard-section">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <button className="action-btn" onClick={() => navigate('/faculty/attendance')}>Mark Attendance</button>
            <button className="action-btn" onClick={() => navigate('/faculty/marks')}>Update Marks</button>
            <button className="action-btn" onClick={() => navigate('/faculty/students')}>View Students</button>
            <button className="action-btn" onClick={() => navigate('/faculty/course-outcomes')}>Course Outcomes</button>
          </div>
        </section>
      </div>
    </div>
  )
}
