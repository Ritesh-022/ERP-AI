import { useState } from 'react'
import FacultySidebar from '../../components/FacultySidebar'
import '../../styles/pages/dashboard.css'
import { Save, Filter } from 'lucide-react'

const students = [
  { id: 'ST001', name: 'Aarav Sharma',   usn: '1IS22CS001', attendance: 92 },
  { id: 'ST002', name: 'Priya Mehta',    usn: '1IS22CS002', attendance: 84 },
  { id: 'ST003', name: 'Rohit Kumar',    usn: '1IS22CS003', attendance: 71 },
  { id: 'ST004', name: 'Sneha Patil',    usn: '1IS22CS004', attendance: 88 },
  { id: 'ST005', name: 'Arjun Nair',     usn: '1IS22CS005', attendance: 63 },
  { id: 'ST006', name: 'Divya Rao',      usn: '1IS22CS006', attendance: 95 },
  { id: 'ST007', name: 'Kiran Iyer',     usn: '1IS22CS007', attendance: 79 },
  { id: 'ST008', name: 'Meena Desai',    usn: '1IS22CS008', attendance: 74 },
]

const initialStatus = Object.fromEntries(students.map(s => [s.id, 'Present']))

export default function FacultyAttendance() {
  const [filters, setFilters] = useState({ dept: 'IS', course: 'DBMS', section: 'A', date: new Date().toISOString().split('T')[0] })
  const [status, setStatus] = useState(initialStatus)
  const [saved, setSaved] = useState(false)
  const [attendancePct, setAttendancePct] = useState('')

  const filtered = students.filter(s => {
    if (attendancePct) return s.attendance <= parseInt(attendancePct)
    return true
  })

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2500) }

  return (
    <div className="dashboard">
      <FacultySidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Mark Attendance</h1>
          <p>Select class details and mark student attendance</p>
        </div>

        <div className="filter-bar">
          <div className="filter-group">
            <label>Department</label>
            <select value={filters.dept} onChange={e => setFilters(f => ({...f, dept: e.target.value}))}>
              <option value="IS">Information Science</option>
              <option value="CS">Computer Science</option>
              <option value="EC">Electronics</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Course</label>
            <select value={filters.course} onChange={e => setFilters(f => ({...f, course: e.target.value}))}>
              <option value="DBMS">DBMS</option>
              <option value="DSA">Data Structures</option>
              <option value="OS">Operating Systems</option>
              <option value="AI">Artificial Intelligence</option>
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
            <input type="date" value={filters.date} onChange={e => setFilters(f => ({...f, date: e.target.value}))} />
          </div>
          <div className="filter-group">
            <label><Filter size={13} style={{ display:'inline', marginRight: 3 }} />Attendance ≤</label>
            <input type="number" placeholder="e.g. 75" min={0} max={100}
              value={attendancePct} onChange={e => setAttendancePct(e.target.value)} />
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>{filters.course} — Section {filters.section} ({filters.date})</h2>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-secondary btn-sm"
                onClick={() => setStatus(Object.fromEntries(students.map(s => [s.id, 'Present'])))}>
                All Present
              </button>
              <button className="btn btn-danger btn-sm"
                onClick={() => setStatus(Object.fromEntries(students.map(s => [s.id, 'Absent'])))}>
                All Absent
              </button>
              <button className={`btn btn-sm ${saved ? 'btn-success' : 'btn-primary'}`} onClick={handleSave}>
                <Save size={14} /> {saved ? 'Saved!' : 'Save Attendance'}
              </button>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>#</th><th>USN</th><th>Name</th><th>Overall %</th><th>Today's Status</th></tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s.id}>
                    <td style={{ color: 'var(--text-secondary)' }}>{i + 1}</td>
                    <td><span className="badge badge-gray">{s.usn}</span></td>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td>
                      <span className={`badge ${s.attendance >= 75 ? 'badge-green' : 'badge-red'}`}>{s.attendance}%</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {['Present', 'Absent', 'Late'].map(opt => (
                          <button
                            key={opt}
                            onClick={() => setStatus(st => ({ ...st, [s.id]: opt }))}
                            className={`btn btn-sm`}
                            style={{
                              background: status[s.id] === opt
                                ? opt === 'Present' ? 'var(--success-color)'
                                  : opt === 'Absent' ? 'var(--danger-color)' : 'var(--warning-color)'
                                : 'var(--light-bg)',
                              color: status[s.id] === opt ? 'white' : 'var(--text-secondary)',
                              border: '1px solid var(--border-color)',
                            }}
                          >{opt}</button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            <span>Present: <strong style={{ color: 'var(--success-color)' }}>{Object.values(status).filter(v => v === 'Present').length}</strong></span>
            <span>Absent:  <strong style={{ color: 'var(--danger-color)' }}>{Object.values(status).filter(v => v === 'Absent').length}</strong></span>
            <span>Late:    <strong style={{ color: 'var(--warning-color)' }}>{Object.values(status).filter(v => v === 'Late').length}</strong></span>
          </div>
        </div>
      </div>
    </div>
  )
}
