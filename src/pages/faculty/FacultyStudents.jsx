import { useState } from 'react'
import FacultySidebar from '../../components/FacultySidebar'
import '../../styles/pages/dashboard.css'

const students = [
  { id: 'ST001', name: 'Aarav Sharma',  usn: '1IS22CS001', section: 'A', attendance: 92, cgpa: 9.1, status: 'Active' },
  { id: 'ST002', name: 'Priya Mehta',   usn: '1IS22CS002', section: 'A', attendance: 84, cgpa: 8.5, status: 'Active' },
  { id: 'ST003', name: 'Rohit Kumar',   usn: '1IS22CS003', section: 'A', attendance: 71, cgpa: 7.8, status: 'Active' },
  { id: 'ST004', name: 'Sneha Patil',   usn: '1IS22CS004', section: 'B', attendance: 88, cgpa: 8.9, status: 'Active' },
  { id: 'ST005', name: 'Arjun Nair',    usn: '1IS22CS005', section: 'A', attendance: 63, cgpa: 7.2, status: 'Active' },
  { id: 'ST006', name: 'Divya Rao',     usn: '1IS22CS006', section: 'B', attendance: 95, cgpa: 9.4, status: 'Active' },
  { id: 'ST007', name: 'Kiran Iyer',    usn: '1IS22CS007', section: 'B', attendance: 79, cgpa: 8.1, status: 'Active' },
  { id: 'ST008', name: 'Meena Desai',   usn: '1IS22CS008', section: 'A', attendance: 74, cgpa: 7.9, status: 'Active' },
]

export default function FacultyStudents() {
  const [search, setSearch]   = useState('')
  const [section, setSection] = useState('All')
  const [minAtt, setMinAtt]   = useState('')
  const [maxAtt, setMaxAtt]   = useState('')

  const filtered = students.filter(s => {
    const matchSearch  = s.name.toLowerCase().includes(search.toLowerCase()) || s.usn.includes(search)
    const matchSection = section === 'All' || s.section === section
    const matchMin     = !minAtt || s.attendance >= parseInt(minAtt)
    const matchMax     = !maxAtt || s.attendance <= parseInt(maxAtt)
    return matchSearch && matchSection && matchMin && matchMax
  })

  return (
    <div className="dashboard">
      <FacultySidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Students</h1>
          <p>Filter and view students in your courses</p>
        </div>

        <div className="filter-bar">
          <div className="filter-group" style={{ minWidth: 220 }}>
            <label>Search</label>
            <input type="text" placeholder="Name or USN…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="filter-group">
            <label>Section</label>
            <select value={section} onChange={e => setSection(e.target.value)}>
              <option value="All">All</option>
              {['A','B','C','D'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label>Min Attendance %</label>
            <input type="number" min={0} max={100} placeholder="0" value={minAtt} onChange={e => setMinAtt(e.target.value)} />
          </div>
          <div className="filter-group">
            <label>Max Attendance %</label>
            <input type="number" min={0} max={100} placeholder="100" value={maxAtt} onChange={e => setMaxAtt(e.target.value)} />
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Student List</h2>
            <span className="badge badge-blue">{filtered.length} students</span>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>USN</th><th>Name</th><th>Section</th><th>Attendance</th><th>CGPA</th><th>Status</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0
                  ? <tr><td colSpan={6}><div className="empty-state"><div className="empty-icon">🔍</div><p>No students match the filter</p></div></td></tr>
                  : filtered.map(s => (
                    <tr key={s.id}>
                      <td><span className="badge badge-gray">{s.usn}</span></td>
                      <td style={{ fontWeight: 500 }}>{s.name}</td>
                      <td><span className="badge badge-blue">Section {s.section}</span></td>
                      <td><span className={`badge ${s.attendance >= 75 ? 'badge-green' : 'badge-red'}`}>{s.attendance}%</span></td>
                      <td style={{ fontWeight: 600 }}>{s.cgpa}</td>
                      <td><span className="badge badge-green">{s.status}</span></td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
