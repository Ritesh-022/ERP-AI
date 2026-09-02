import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'

export default function AdminMarks() {
  const [marks,   setMarks]   = useState([])
  const [loading, setLoading] = useState(true)
  const [courseF, setCourseF] = useState('')
  const [maxTotal,setMaxTotal]= useState('')

  useEffect(() => {
    api.getMarks()
      .then(setMarks)
      .catch(() => {
        const students = [
          { id:'ST001',name:'Aarav Sharma'}, { id:'ST002',name:'Priya Mehta'},
          { id:'ST003',name:'Rohit Kumar' }, { id:'ST004',name:'Sneha Patil'},
        ]
        const courses = ['DBMS','DSA','OS','AI']
        const rows = []
        students.forEach(s => courses.forEach(c => {
          const ia1=Math.floor(Math.random()*10)+10, ia2=Math.floor(Math.random()*10)+10, asgn=Math.floor(Math.random()*5)+5
          rows.push({ id:`${s.id}-${c}`, student_id:s.id, student_name:s.name, course_name:c, ia1, ia2, assignment:asgn, total:ia1+ia2+asgn, max_marks:50 })
        }))
        setMarks(rows)
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = marks.filter(m => {
    const matchCourse = !courseF   || m.course_name?.toLowerCase().includes(courseF.toLowerCase())
    const matchTotal  = !maxTotal  || m.total <= parseInt(maxTotal)
    return matchCourse && matchTotal
  })

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Marks Overview</h1>
          <p>Campus-wide internal assessment marks</p>
        </div>

        <div className="filter-bar">
          <div className="filter-group">
            <label>Course</label>
            <input type="text" placeholder="e.g. DBMS" value={courseF} onChange={e=>setCourseF(e.target.value)} />
          </div>
          <div className="filter-group">
            <label>Total ≤</label>
            <input type="number" min={0} max={50} placeholder="e.g. 30" value={maxTotal} onChange={e=>setMaxTotal(e.target.value)} />
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Marks Records</h2>
            <span className="badge badge-blue">{filtered.length} records</span>
          </div>
          {loading ? <p>Loading…</p> : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Student</th><th>Course</th><th>IA-1</th><th>IA-2</th><th>Assignment</th><th>Total /50</th><th>Grade</th></tr>
                </thead>
                <tbody>
                  {filtered.slice(0,50).map((m,i) => {
                    const pct = Math.round((m.total/50)*100)
                    const g   = pct>=90?'O':pct>=80?'A+':pct>=70?'A':pct>=60?'B+':pct>=50?'B':'C'
                    const cls = pct>=70?'badge-green':pct>=50?'badge-yellow':'badge-red'
                    return (
                      <tr key={i}>
                        <td style={{ fontWeight:500 }}>{m.student_name||m.student_id}</td>
                        <td><span className="badge badge-gray">{m.course_name}</span></td>
                        <td>{m.ia1}</td>
                        <td>{m.ia2}</td>
                        <td>{m.assignment}</td>
                        <td style={{ fontWeight:700 }}>{m.total}</td>
                        <td><span className={`badge ${cls}`}>{g}</span></td>
                      </tr>
                    )
                  })}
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
