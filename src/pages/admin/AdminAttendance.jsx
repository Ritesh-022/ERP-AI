import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'

export default function AdminAttendance() {
  const [data,    setData]    = useState([])
  const [loading, setLoading] = useState(true)
  const [maxPct,  setMaxPct]  = useState('')
  const [courseF, setCourseF] = useState('')

  useEffect(() => {
    api.getAttendance()
      .then(setData)
      .catch(() => {
        // build fallback from student list
        const students = [
          { id:'ST001', name:'Aarav Sharma' }, { id:'ST002', name:'Priya Mehta' },
          { id:'ST003', name:'Rohit Kumar'  }, { id:'ST004', name:'Sneha Patil' },
        ]
        const courses = ['DBMS','DSA','OS','CN','AI','WT']
        const rows = []
        students.forEach(s => courses.forEach(c => {
          const total = 48, att = Math.floor(Math.random()*15)+33
          rows.push({ id:`${s.id}-${c}`, student_id:s.id, student_name:s.name, course_name:c, total_classes:total, attended:att, percentage:Math.round((att/total)*100) })
        }))
        setData(rows)
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = data.filter(d => {
    const matchPct    = !maxPct    || d.percentage <= parseInt(maxPct)
    const matchCourse = !courseF   || d.course_name?.toLowerCase().includes(courseF.toLowerCase())
    return matchPct && matchCourse
  })

  const below75 = data.filter(d => d.percentage < 75).length

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Attendance Overview</h1>
          <p>Campus-wide attendance monitoring and reporting</p>
        </div>

        <div className="stats-grid" style={{ marginBottom:'1.5rem' }}>
          {[
            { label:'Total Records',   value:data.length,  color:'#6366f1' },
            { label:'Below 75%',       value:below75,       color:'#ef4444' },
            { label:'Above 85%',       value:data.filter(d=>d.percentage>=85).length, color:'#10b981' },
          ].map((s,i) => (
            <div key={i} className="card">
              <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>{s.label}</p>
              <p style={{ fontSize:'2rem', fontWeight:700, color:s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="filter-bar">
          <div className="filter-group">
            <label>Attendance % ≤</label>
            <input type="number" min={0} max={100} placeholder="e.g. 75"
              value={maxPct} onChange={e => setMaxPct(e.target.value)} />
          </div>
          <div className="filter-group">
            <label>Course</label>
            <input type="text" placeholder="e.g. DBMS"
              value={courseF} onChange={e => setCourseF(e.target.value)} />
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Attendance Records</h2>
            <span className="badge badge-blue">{filtered.length} records</span>
          </div>
          {loading ? <p>Loading…</p> : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Student</th><th>Course</th><th>Attended</th><th>Total</th><th>Percentage</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {filtered.slice(0,50).map((r,i) => (
                    <tr key={i}>
                      <td style={{ fontWeight:500 }}>{r.student_name || r.student_id}</td>
                      <td><span className="badge badge-gray">{r.course_name}</span></td>
                      <td>{r.attended}</td>
                      <td>{r.total_classes}</td>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                          <div className="progress-bar" style={{ width:80 }}>
                            <div className={`progress-fill ${r.percentage<75?'danger':''}`} style={{ width:`${r.percentage}%` }}/>
                          </div>
                          <span style={{ fontWeight:600, fontSize:'0.85rem' }}>{r.percentage}%</span>
                        </div>
                      </td>
                      <td><span className={`badge ${r.percentage>=75?'badge-green':'badge-red'}`}>{r.percentage>=75?'Safe':'Short'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length > 50 && <p style={{ padding:'0.75rem', color:'var(--text-secondary)', fontSize:'0.85rem' }}>Showing 50 of {filtered.length} records</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
