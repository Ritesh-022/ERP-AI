import { useState } from 'react'
import FacultySidebar from '../../components/FacultySidebar'
import '../../styles/pages/dashboard.css'
import { Save } from 'lucide-react'

const initialMarks = {
  ST001: { ia1: 18, ia2: 20, assignment: 9 },
  ST002: { ia1: 15, ia2: 17, assignment: 8 },
  ST003: { ia1: 12, ia2: 14, assignment: 7 },
  ST004: { ia1: 19, ia2: 18, assignment: 10},
  ST005: { ia1: 10, ia2: 11, assignment: 5 },
  ST006: { ia1: 20, ia2: 20, assignment: 10},
  ST007: { ia1: 16, ia2: 15, assignment: 8 },
  ST008: { ia1: 13, ia2: 16, assignment: 7 },
}

const students = [
  { id: 'ST001', name: 'Aarav Sharma',  usn: '1IS22CS001' },
  { id: 'ST002', name: 'Priya Mehta',   usn: '1IS22CS002' },
  { id: 'ST003', name: 'Rohit Kumar',   usn: '1IS22CS003' },
  { id: 'ST004', name: 'Sneha Patil',   usn: '1IS22CS004' },
  { id: 'ST005', name: 'Arjun Nair',    usn: '1IS22CS005' },
  { id: 'ST006', name: 'Divya Rao',     usn: '1IS22CS006' },
  { id: 'ST007', name: 'Kiran Iyer',    usn: '1IS22CS007' },
  { id: 'ST008', name: 'Meena Desai',   usn: '1IS22CS008' },
]

export default function FacultyMarks() {
  const [marks, setMarks] = useState(initialMarks)
  const [filters, setFilters] = useState({ course: 'DBMS', section: 'A', semester: 'VI' })
  const [saved, setSaved] = useState(false)
  const [marksFilter, setMarksFilter] = useState('')

  const updateMark = (id, field, val) => {
    const num = Math.min(Math.max(parseInt(val) || 0, 0), field === 'assignment' ? 10 : 20)
    setMarks(m => ({ ...m, [id]: { ...m[id], [field]: num } }))
  }

  const filtered = students.filter(s => {
    if (!marksFilter) return true
    const total = marks[s.id].ia1 + marks[s.id].ia2 + marks[s.id].assignment
    return total <= parseInt(marksFilter)
  })

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2500) }

  return (
    <div className="dashboard">
      <FacultySidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Marks Management</h1>
          <p>Enter and update internal assessment marks</p>
        </div>

        <div className="filter-bar">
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
            <label>Semester</label>
            <select value={filters.semester} onChange={e => setFilters(f => ({...f, semester: e.target.value}))}>
              {['I','II','III','IV','V','VI','VII','VIII'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label>Total Marks ≤</label>
            <input type="number" placeholder="e.g. 30" min={0} max={50}
              value={marksFilter} onChange={e => setMarksFilter(e.target.value)} />
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>{filters.course} — Section {filters.section} Marks</h2>
            <button className={`btn btn-sm ${saved ? 'btn-success' : 'btn-primary'}`} onClick={handleSave}>
              <Save size={14} /> {saved ? 'Saved!' : 'Save Marks'}
            </button>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>USN</th><th>Name</th>
                  <th>IA-1 (/20)</th><th>IA-2 (/20)</th><th>Assignment (/10)</th>
                  <th>Total (/50)</th><th>%</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => {
                  const m = marks[s.id]
                  const total = m.ia1 + m.ia2 + m.assignment
                  const pct   = Math.round((total / 50) * 100)
                  return (
                    <tr key={s.id}>
                      <td><span className="badge badge-gray">{s.usn}</span></td>
                      <td style={{ fontWeight: 500 }}>{s.name}</td>
                      {['ia1','ia2','assignment'].map(f => (
                        <td key={f}>
                          <input
                            type="number"
                            value={m[f]}
                            min={0} max={f === 'assignment' ? 10 : 20}
                            onChange={e => updateMark(s.id, f, e.target.value)}
                            style={{ width: 60, padding: '0.35rem 0.5rem', border: '1.5px solid var(--border-color)', borderRadius: '0.35rem', textAlign: 'center', fontWeight: 600 }}
                          />
                        </td>
                      ))}
                      <td style={{ fontWeight: 700 }}>{total}</td>
                      <td>
                        <span className={`badge ${pct >= 80 ? 'badge-green' : pct >= 60 ? 'badge-yellow' : 'badge-red'}`}>{pct}%</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
