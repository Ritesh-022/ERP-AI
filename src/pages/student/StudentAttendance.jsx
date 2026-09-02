import { useEffect, useState } from 'react'
import StudentSidebar from '../../components/StudentSidebar'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'

export default function StudentAttendance() {
  const { user } = useAuth()
  const [data,    setData]    = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  useEffect(() => {
    if (!user?.id) return
    api.getStudentAttendance(user.id)
      .then(setData)
      .catch(() => setError('Could not load attendance. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [user])

  const overall = data.length
    ? Math.round(data.reduce((s, a) => s + (a.percentage || 0), 0) / data.length)
    : 0
  const short  = data.filter(a => a.percentage < 75)
  const totalPresent = data.reduce((s, a) => s + (a.present || 0), 0)
  const totalClasses = data.reduce((s, a) => s + (a.total  || 0), 0)

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>My Attendance</h1>
          <p>Semester {user?.semester || ''} — {user?.dept || ''}</p>
        </div>

        {error && (
          <div style={{ background:'#fee2e2', padding:'0.85rem 1rem', borderRadius:'0.5rem',
                        color:'#991b1b', marginBottom:'1.5rem' }}>{error}</div>
        )}

        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom:'2rem' }}>
          {[
            { label:'Overall Attendance', value: loading ? '…' : `${overall}%`,
              color: overall >= 75 ? '#10b981' : '#ef4444' },
            { label:'Total Classes',      value: loading ? '…' : totalClasses, color:'#6366f1' },
            { label:'Classes Attended',   value: loading ? '…' : totalPresent, color:'#8b5cf6' },
            { label:'Subjects Short',     value: loading ? '…' : short.length,
              color: short.length > 0 ? '#ef4444' : '#10b981' },
          ].map((s, i) => (
            <div key={i} className="card">
              <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>{s.label}</p>
              <p style={{ fontSize:'2rem', fontWeight:700, color:s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="dashboard-section">
          <h2>Subject-wise Attendance</h2>
          {loading ? (
            <p style={{ color:'var(--text-secondary)' }}>Loading from server…</p>
          ) : data.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p>No attendance records found for your account.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Subject</th><th>Code</th><th>Faculty</th>
                    <th>Attended / Total</th><th>Percentage</th><th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((a, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight:500 }}>{a.course_name}</td>
                      <td><span className="badge badge-blue">{a.course_code}</span></td>
                      <td style={{ color:'var(--text-secondary)', fontSize:'0.85rem' }}>{a.faculty_id}</td>
                      <td>{a.present} / {a.total}</td>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                          <div className="progress-bar" style={{ width:100 }}>
                            <div
                              className={`progress-fill ${a.percentage < 75 ? 'danger' : a.percentage < 85 ? 'warning' : ''}`}
                              style={{ width:`${a.percentage}%` }}
                            />
                          </div>
                          <span style={{ fontWeight:600,
                            color: a.percentage < 75 ? 'var(--danger-color)' : 'var(--success-color)' }}>
                            {a.percentage}%
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${a.percentage >= 75 ? 'badge-green' : 'badge-red'}`}>
                          {a.percentage >= 75 ? 'Safe' : 'Short'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Shortage Warning */}
        {!loading && short.length > 0 && (
          <div className="dashboard-section" style={{ borderLeft:'4px solid var(--danger-color)' }}>
            <h2 style={{ color:'var(--danger-color)' }}>⚠️ Shortage Warning</h2>
            <p style={{ color:'var(--text-secondary)', marginBottom:'1rem' }}>
              You are below 75% in {short.length} subject{short.length > 1 ? 's' : ''}.
            </p>
            {short.map((s, i) => {
              const needed = Math.ceil((0.75 * s.total - s.present) / 0.25)
              return (
                <div key={i} className="card" style={{ marginBottom:'0.75rem',
                  display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <p style={{ fontWeight:600 }}>{s.course_name}</p>
                    <p style={{ color:'var(--text-secondary)', fontSize:'0.85rem' }}>
                      {s.present}/{s.total} classes attended
                    </p>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <p style={{ color:'var(--danger-color)', fontWeight:700, fontSize:'1.25rem' }}>
                      {s.percentage}%
                    </p>
                    <p style={{ color:'var(--text-secondary)', fontSize:'0.8rem' }}>
                      Need {needed} more class{needed !== 1 ? 'es' : ''}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
