import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, BookOpen, Users, BarChart3, Bell, Brain, Library, UtensilsCrossed, Building2 } from 'lucide-react'
import StudentSidebar from '../../components/StudentSidebar'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'


export default function StudentDashboard() {
  const { user } = useAuth()
  const navigate  = useNavigate()
  const [attendance, setAttendance] = useState([])
  const [marks,      setMarks]      = useState([])
  const [events,     setEvents]     = useState([])
  const [canteen,    setCanteen]    = useState(null)
  const [libOcc,     setLibOcc]     = useState(null)
  const [notifs,     setNotifs]     = useState([])
  const [loading,    setLoading]    = useState(true)

  useEffect(() => {
    if (!user?.id) return
    Promise.allSettled([
      api.getStudentAttendance(user.id),
      api.getStudentMarks(user.id),
      api.getEvents({ upcoming: 'true' }),
      api.getCanteens(),
      api.getLibraryOccupancy(),
      api.getUserNotifications(user.id, user.role),
    ]).then(([att, mrk, evt, can, lib, ntf]) => {
      if (att.status === 'fulfilled') setAttendance(att.value)
      if (mrk.status === 'fulfilled') setMarks(mrk.value)
      if (evt.status === 'fulfilled') setEvents(evt.value.slice(0, 3))
      if (can.status === 'fulfilled') setCanteen(can.value)
      if (lib.status === 'fulfilled') setLibOcc(lib.value)
      if (ntf.status === 'fulfilled') setNotifs(ntf.value)
    }).finally(() => setLoading(false))
  }, [user])

  // Compute overall attendance %
  const overallAtt = attendance.length
    ? Math.round(attendance.reduce((s, a) => s + (a.percentage || 0), 0) / attendance.length)
    : null

  const avgCgpa = user?.cgpa || '—'
  const todayClasses = 4  // from timetable — static until timetable page loads
  const unread = notifs.filter(n => !n.read).length

  const libPct  = libOcc?.summary?.occupancy_percentage
    ? parseFloat(libOcc.summary.occupancy_percentage).toFixed(1)
    : '—'
  const canPct  = canteen
    ? Math.round((canteen.occupied_seats / canteen.total_seats) * 100)
    : '—'

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">

        <div className="dashboard-header">
          <h1>Good Morning, {user?.name?.split(' ')[0] || 'Student'}</h1>
          <p>Here's your campus snapshot for today</p>
        </div>

        <div className="stats-grid">
          <StatCard icon={BarChart3} label="Overall Attendance"
            value={loading ? '…' : overallAtt != null ? `${overallAtt}%` : '—'}
            color={overallAtt != null && overallAtt < 75 ? 'orange' : 'blue'} />
          <StatCard icon={BookOpen}  label="Today's Classes"  value={todayClasses}     color="purple" />
          <StatCard icon={Bell}      label="Unread Notices"   value={loading ? '…' : unread}  color="orange" />
          <StatCard icon={Brain}     label="Ask Genie"        value="AI Ready"         color="green" />
        </div>

        {/* Attendance summary */}
        {!loading && attendance.length > 0 && (
          <section className="dashboard-section">
            <div className="section-header">
              <h2>Attendance Summary</h2>
              <button className="btn btn-secondary btn-sm" onClick={() => navigate('/student/attendance')}>
                View all
              </button>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Course</th><th>Code</th><th>Attended</th><th>Total</th><th>%</th></tr>
                </thead>
                <tbody>
                  {attendance.slice(0, 5).map((a, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 500 }}>{a.course_name}</td>
                      <td><span className="badge badge-blue">{a.course_code}</span></td>
                      <td>{a.present}</td>
                      <td>{a.total}</td>
                      <td>
                        <span className={`badge ${a.percentage >= 75 ? 'badge-green' : 'badge-red'}`}>
                          {a.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Campus Live */}
        <section className="dashboard-section">
          <h2>Campus Live</h2>
          <div className="campus-live-grid">
            <div className="live-card">
              <div className="live-icon"><BookOpen size={22} /></div>
              <div className="live-info">
                <p className="live-name">Library</p>
                <p className="live-status">{loading ? '…' : `${libPct}% occupied`}</p>
              </div>
            </div>
            <div className="live-card">
              <div className="live-icon"><UtensilsCrossed size={22} /></div>
              <div className="live-info">
                <p className="live-name">Canteen</p>
                <p className="live-status">{loading ? '…' : `${canPct}% occupied`}</p>
              </div>
            </div>
            <div className="live-card">
              <div className="live-icon"><Building2 size={22} /></div>
              <div className="live-info">
                <p className="live-name">Classrooms</p>
                <p className="live-status">Live data</p>
              </div>
            </div>
          </div>
        </section>

        {/* Upcoming Events */}
        {!loading && events.length > 0 && (
          <section className="dashboard-section">
            <div className="section-header">
              <h2>Upcoming Events</h2>
              <button className="btn btn-secondary btn-sm" onClick={() => navigate('/student/events')}>
                View all
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {events.map((e, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', padding: '0.85rem 1rem',
                  background: 'var(--light-bg)', borderRadius: '0.5rem' }}>
                  <div>
                    <p style={{ fontWeight: 600 }}>{e.title}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {e.date} · {e.venue}
                    </p>
                  </div>
                  <span className="badge badge-blue">{e.category}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Quick Actions */}
        <section className="dashboard-section">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <button className="action-btn" onClick={() => navigate('/student/attendance')}>My Attendance</button>
            <button className="action-btn" onClick={() => navigate('/student/marks')}>My Marks</button>
            <button className="action-btn" onClick={() => navigate('/student/library')}>Library Seats</button>
            <button className="action-btn" onClick={() => navigate('/campusverse')}>Ask Genie</button>
          </div>
        </section>

      </div>
    </div>
  )
}
