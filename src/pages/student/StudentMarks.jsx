import { useEffect, useState } from 'react'
import StudentSidebar from '../../components/StudentSidebar'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

function grade(total) {
  const pct = (total / 50) * 100
  if (pct >= 90) return { g:'O',  cls:'badge-green' }
  if (pct >= 80) return { g:'A+', cls:'badge-green' }
  if (pct >= 70) return { g:'A',  cls:'badge-blue'  }
  if (pct >= 60) return { g:'B+', cls:'badge-blue'  }
  if (pct >= 50) return { g:'B',  cls:'badge-yellow' }
  return             { g:'C',  cls:'badge-red'   }
}

export default function StudentMarks() {
  const { user } = useAuth()
  const [marks,   setMarks]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  useEffect(() => {
    if (!user?.id) return
    api.getStudentMarks(user.id)
      .then(setMarks)
      .catch(() => setError('Could not load marks. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [user])

  const chartData = marks.map(m => ({
    name:       m.course_code,
    IA1:        parseInt(m.ia1)         || 0,
    IA2:        parseInt(m.ia2)         || 0,
    Assignment: parseInt(m.assignment)  || 0,
  }))

  const avgTotal = marks.length
    ? Math.round(marks.reduce((s, m) => s + parseInt(m.total || 0), 0) / marks.length)
    : 0

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>My Marks</h1>
          <p>Internal Assessment Records — {user?.dept || ''}</p>
        </div>

        {error && (
          <div style={{ background:'#fee2e2', padding:'0.85rem 1rem', borderRadius:'0.5rem',
                        color:'#991b1b', marginBottom:'1.5rem' }}>{error}</div>
        )}

        <div className="stats-grid" style={{ marginBottom:'2rem' }}>
          {[
            { label:'Subjects',      value: loading ? '…' : marks.length,                           color:'#6366f1' },
            { label:'Average Total', value: loading ? '…' : `${avgTotal}/50`,                        color:'#10b981' },
            { label:'Best Subject',  value: loading || !marks.length ? '—' :
              marks.reduce((b, m) => parseInt(m.total)>parseInt(b.total)?m:b).course_code,            color:'#8b5cf6' },
            { label:'Needs Work',    value: loading ? '…' : marks.filter(m=>parseInt(m.total)<25).length, color:'#f59e0b' },
          ].map((s, i) => (
            <div key={i} className="card">
              <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>{s.label}</p>
              <p style={{ fontSize:'1.75rem', fontWeight:700, color:s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="dashboard-section">
          <h2>Internal Assessment Marks</h2>
          {loading ? (
            <p style={{ color:'var(--text-secondary)' }}>Loading from server…</p>
          ) : marks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📝</div><p>No marks found.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Subject</th><th>Code</th>
                    <th>IA-1 /20</th><th>IA-2 /20</th><th>Assignment /10</th>
                    <th>Total /50</th><th>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {marks.map((m, i) => {
                    const tot = parseInt(m.total || 0)
                    const { g, cls } = grade(tot)
                    return (
                      <tr key={i}>
                        <td style={{ fontWeight:500 }}>{m.course_name}</td>
                        <td><span className="badge badge-blue">{m.course_code}</span></td>
                        <td style={{ fontWeight:600 }}>{m.ia1}</td>
                        <td style={{ fontWeight:600 }}>{m.ia2}</td>
                        <td style={{ fontWeight:600 }}>{m.assignment}</td>
                        <td style={{ fontWeight:700 }}>{tot}</td>
                        <td><span className={`badge ${cls}`}>{g}</span></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {!loading && chartData.length > 0 && (
          <div className="dashboard-section">
            <h2>Marks Overview</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} margin={{ top:5, right:20, left:0, bottom:5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
                <XAxis dataKey="name" tick={{ fontSize:11 }}/>
                <YAxis domain={[0,20]}/>
                <Tooltip/>
                <Legend/>
                <Bar dataKey="IA1"        fill="#6366f1" radius={[4,4,0,0]}/>
                <Bar dataKey="IA2"        fill="#8b5cf6" radius={[4,4,0,0]}/>
                <Bar dataKey="Assignment" fill="#10b981" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}
