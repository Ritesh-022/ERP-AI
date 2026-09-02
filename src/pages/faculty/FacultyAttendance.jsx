import { useState, useEffect } from 'react'
import FacultySidebar from '../../components/FacultySidebar'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'
import { Save, Filter } from 'lucide-react'

export default function FacultyAttendance() {
  const { user } = useAuth()
  const [filters, setFilters] = useState({
    dept: user?.dept || 'IS', course: '', section: 'A',
    date: new Date().toISOString().split('T')[0],
  })
  const [students,  setStudents]  = useState([])
  const [status,    setStatus]    = useState({})
  const [attFilter, setAttFilter] = useState('')
  const [loading,   setLoading]   = useState(false)
  const [saving,    setSaving]    = useState(false)
  const [saved,     setSaved]     = useState(false)
  const [courses,   setCourses]   = useState([])

  // Load distinct courses from timetable for this faculty
  useEffect(() => {
    if (!user?.id) return
    api.getTimetable({ faculty_id: user.id })
      .then(d => {
        const items = d.items || d
        const uniq  = [...new Map(items.map(t => [t.course_code, t])).values()]
        setCourses(uniq)
        if (uniq.length) setFilters(f => ({ ...f, course: uniq[0].course_code }))
      }).catch(() => {})
  }, [user])

  // Load students for selected dept/section
  const loadStudents = () => {
    setLoading(true)
    api.getStudents({ dept: filters.dept, section: filters.section, per_page: 60 })
      .then(d => {
        const list = d.items || d
        setStudents(list)
        setStatus(Object.fromEntries(list.map(s => [s.student_id, 'Present'])))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      // Post attendance records for each student
      await Promise.all(students.map(s =>
        api.post('/attendance', {
          student_id:  s.student_id,
          course_code: filters.course,
          department_code: filters.dept,
          semester:    s.semester,
          section:     filters.section,
          date:        filters.date,
          status:      status[s.student_id] || 'Present',
          faculty_id:  user?.id,
        }).catch(() => {})
      ))
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } finally { setSaving(false) }
  }

  const filtered = students.filter(s =>
    !attFilter || parseFloat(s.cgpa || 0) <= parseFloat(attFilter)
  )

  const counts = {
    Present: Object.values(status).filter(v => v === 'Present').length,
    Absent:  Object.values(status).filter(v => v === 'Absent').length,
    Late:    Object.values(status).filter(v => v === 'Late').length,
  }

  return (
    <div className="dashboard">
      <FacultySidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Mark Attendance</h1>
          <p>Select class and mark student attendance</p>
        </div>

        <div className="filter-bar">
          <div className="filter-group">
            <label>Department</label>
            <select value={filters.dept} onChange={e => setFilters(f => ({...f, dept: e.target.value}))}>
              {['IS','CS','EC','EE','ME','CI'].map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label>Course</label>
            <select value={filters.course} onChange={e => setFilters(f => ({...f, course: e.target.value}))}>
              {courses.length === 0
                ? <option value="">— no courses —</option>
                : courses.map(c => <option key={c.course_code} value={c.course_code}>{c.subject || c.course_code}</option>)
              }
            </select>
          </div>
          <div className="filter-group">
            <label>Section</label>
            <select value={filters.section} onChange={e => setFilters(f => ({...f, section: e.target.value}))}>
              {['A','B','C','D'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label>Date</label>
            <input type="date" value={filters.date}
              onChange={e => setFilters(f => ({...f, date: e.target.value}))}/>
          </div>
          <button className="btn btn-primary btn-sm" onClick={loadStudents} disabled={loading}
            style={{ marginTop:'auto' }}>
            <Filter size={13}/> {loading ? 'Loading…' : 'Load Students'}
          </button>
        </div>

        {students.length > 0 && (
          <div className="dashboard-section">
            <div className="section-header">
              <h2>{filters.course} — Sec {filters.section} · {filters.date}</h2>
              <div style={{ display:'flex', gap:'0.6rem' }}>
                <button className="btn btn-secondary btn-sm"
                  onClick={() => setStatus(Object.fromEntries(students.map(s => [s.student_id,'Present'])))}>
                  All Present
                </button>
                <button className="btn btn-danger btn-sm"
                  onClick={() => setStatus(Object.fromEntries(students.map(s => [s.student_id,'Absent'])))}>
                  All Absent
                </button>
                <button className={`btn btn-sm ${saved ? 'btn-success' : 'btn-primary'}`}
                  onClick={handleSave} disabled={saving}>
                  <Save size={13}/> {saved ? 'Saved!' : saving ? 'Saving…' : 'Save'}
                </button>
              </div>
            </div>

            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>#</th><th>USN</th><th>Name</th><th>Year</th><th>CGPA</th><th>Today's Status</th></tr>
                </thead>
                <tbody>
                  {filtered.map((s, i) => (
                    <tr key={s.student_id}>
                      <td style={{ color:'var(--text-secondary)' }}>{i+1}</td>
                      <td><span className="badge badge-gray">{s.student_id}</span></td>
                      <td style={{ fontWeight:500 }}>{s.full_name}</td>
                      <td>Year {s.year}</td>
                      <td style={{ fontWeight:600 }}>{s.cgpa}</td>
                      <td>
                        <div style={{ display:'flex', gap:'0.4rem' }}>
                          {['Present','Absent','Late'].map(opt => (
                            <button key={opt}
                              onClick={() => setStatus(st => ({...st, [s.student_id]: opt}))}
                              style={{
                                padding:'0.3rem 0.7rem', borderRadius:'0.35rem', border:'1px solid var(--border-color)',
                                cursor:'pointer', fontWeight:600, fontSize:'0.8rem',
                                background: status[s.student_id]===opt
                                  ? opt==='Present'?'var(--success-color)':opt==='Absent'?'var(--danger-color)':'var(--warning-color)'
                                  : 'var(--light-bg)',
                                color: status[s.student_id]===opt ? 'white' : 'var(--text-secondary)',
                              }}>{opt}</button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display:'flex', gap:'1.5rem', marginTop:'1rem', fontSize:'0.875rem' }}>
              <span>Present: <strong style={{ color:'var(--success-color)' }}>{counts.Present}</strong></span>
              <span>Absent:  <strong style={{ color:'var(--danger-color)' }}>{counts.Absent}</strong></span>
              <span>Late:    <strong style={{ color:'var(--warning-color)' }}>{counts.Late}</strong></span>
              <span>Total:   <strong>{students.length}</strong></span>
            </div>
          </div>
        )}

        {students.length === 0 && !loading && (
          <div className="dashboard-section">
            <div className="empty-state">
              <div className="empty-icon">👥</div>
              <p>Select filters above and click "Load Students" to begin.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
