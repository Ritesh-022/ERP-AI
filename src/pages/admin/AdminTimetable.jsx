import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'

const FALLBACK = [
  { id:'TT001', day:'Monday',    slot:'09:00-10:00', course_code:'18CS43', course_name:'DBMS',    faculty_id:'FAC003', classroom:'IS201', section:'A', dept:'IS' },
  { id:'TT002', day:'Monday',    slot:'11:00-12:00', course_code:'18CS46', course_name:'AI',      faculty_id:'FAC001', classroom:'IS301', section:'B', dept:'IS' },
  { id:'TT003', day:'Tuesday',   slot:'09:00-10:00', course_code:'18CS42', course_name:'DSA',     faculty_id:'FAC002', classroom:'CS101', section:'A', dept:'CS' },
  { id:'TT004', day:'Wednesday', slot:'14:00-15:00', course_code:'18CS47', course_name:'Web Tech',faculty_id:'FAC001', classroom:'IS102', section:'C', dept:'IS' },
  { id:'TT005', day:'Thursday',  slot:'09:00-10:00', course_code:'18CS45', course_name:'CN',      faculty_id:'FAC004', classroom:'CS102', section:'A', dept:'EC' },
]

export default function AdminTimetable() {
  const [tt,     setTt]     = useState([])
  const [loading,setLoading]= useState(true)
  const [dayF,   setDayF]   = useState('All')
  const [deptF,  setDeptF]  = useState('All')

  useEffect(() => {
    api.getTimetable()
      .then(setTt)
      .catch(() => setTt(FALLBACK))
      .finally(() => setLoading(false))
  }, [])

  const filtered = tt.filter(t =>
    (dayF  === 'All' || t.day  === dayF) &&
    (deptF === 'All' || t.dept === deptF)
  )

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div><h1>Timetable</h1><p>Campus-wide class schedule management</p></div>
          <button className="btn btn-primary btn-sm">+ Add Slot</button>
        </div>

        <div className="filter-bar">
          <div className="filter-group">
            <label>Day</label>
            <select value={dayF} onChange={e => setDayF(e.target.value)}>
              <option value="All">All Days</option>
              {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map(d =>
                <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label>Department</label>
            <select value={deptF} onChange={e => setDeptF(e.target.value)}>
              <option value="All">All</option>
              {['IS','CS','EC','EE','ME','CI'].map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Schedule</h2>
            <span className="badge badge-blue">{filtered.length} slots</span>
          </div>
          {loading ? <p>Loading…</p> : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Day</th><th>Time Slot</th><th>Course</th><th>Section</th><th>Classroom</th><th>Dept</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filtered.length === 0
                    ? <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">📅</div><p>No slots found</p></div></td></tr>
                    : filtered.map(t => (
                      <tr key={t.id}>
                        <td style={{ fontWeight:600 }}>{t.day}</td>
                        <td><span className="badge badge-gray">{t.slot}</span></td>
                        <td>
                          <p style={{ fontWeight:500 }}>{t.course_name}</p>
                          <p style={{ fontSize:'0.8rem', color:'var(--text-secondary)' }}>{t.course_code}</p>
                        </td>
                        <td><span className="badge badge-blue">Sec {t.section}</span></td>
                        <td style={{ fontWeight:600 }}>{t.classroom}</td>
                        <td><span className="badge badge-purple">{t.dept}</span></td>
                        <td>
                          <div style={{ display:'flex', gap:'0.4rem' }}>
                            <button className="btn btn-secondary btn-sm">Edit</button>
                            <button className="btn btn-danger btn-sm">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
