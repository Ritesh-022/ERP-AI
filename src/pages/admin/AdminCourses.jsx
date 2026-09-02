import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'

const FALLBACK = [
  { id:'CRS001', code:'18CS42', name:'Data Structures & Algorithms', dept:'IS', semester:'VI', credits:4, faculty_id:'FAC002' },
  { id:'CRS002', code:'18CS43', name:'Database Management Systems',  dept:'IS', semester:'VI', credits:4, faculty_id:'FAC003' },
  { id:'CRS003', code:'18CS44', name:'Operating Systems',            dept:'CS', semester:'VI', credits:4, faculty_id:'FAC002' },
  { id:'CRS004', code:'18CS45', name:'Computer Networks',            dept:'EC', semester:'VI', credits:3, faculty_id:'FAC004' },
  { id:'CRS005', code:'18CS46', name:'Artificial Intelligence',      dept:'IS', semester:'VI', credits:4, faculty_id:'FAC001' },
  { id:'CRS006', code:'18CS47', name:'Web Technology',               dept:'IS', semester:'VI', credits:3, faculty_id:'FAC001' },
  { id:'CRS007', code:'18IS51', name:'Data Analytics',               dept:'IS', semester:'V',  credits:4, faculty_id:'FAC003' },
]

export default function AdminCourses() {
  const [courses,  setCourses]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [deptFilter, setDept]   = useState('All')
  const [semFilter,  setSem]    = useState('All')

  useEffect(() => {
    api.getCourses()
      .then(setCourses)
      .catch(() => setCourses(FALLBACK))
      .finally(() => setLoading(false))
  }, [])

  const filtered = courses.filter(c =>
    (deptFilter === 'All' || c.dept === deptFilter) &&
    (semFilter  === 'All' || c.semester === semFilter)
  )

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div>
            <h1>Courses</h1>
            <p>All registered courses across departments</p>
          </div>
          <button className="btn btn-primary btn-sm">+ Add Course</button>
        </div>

        <div className="filter-bar">
          <div className="filter-group">
            <label>Department</label>
            <select value={deptFilter} onChange={e => setDept(e.target.value)}>
              <option value="All">All</option>
              {['IS','CS','EC','EE','ME','CI'].map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label>Semester</label>
            <select value={semFilter} onChange={e => setSem(e.target.value)}>
              <option value="All">All</option>
              {['I','II','III','IV','V','VI','VII','VIII'].map(s => <option key={s} value={s}>Sem {s}</option>)}
            </select>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Course List</h2>
            <span className="badge badge-blue">{filtered.length} courses</span>
          </div>
          {loading ? <p>Loading…</p> : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Code</th><th>Course Name</th><th>Dept</th><th>Semester</th><th>Credits</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filtered.map(c => (
                    <tr key={c.id}>
                      <td><span className="badge badge-blue">{c.code}</span></td>
                      <td style={{ fontWeight:500 }}>{c.name}</td>
                      <td><span className="badge badge-gray">{c.dept}</span></td>
                      <td>Sem {c.semester}</td>
                      <td>{c.credits}</td>
                      <td>
                        <div style={{ display:'flex', gap:'0.4rem' }}>
                          <button className="btn btn-secondary btn-sm">Edit</button>
                          <button className="btn btn-danger btn-sm">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
