import { useState } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import '../../styles/pages/dashboard.css'
import { UserPlus, Download } from 'lucide-react'

const students = [
  { id: 'ST001', name: 'Aarav Sharma',  usn: '1IS22CS001', dept: 'IS', sem: 'VI', section: 'A', attendance: 92, cgpa: 9.1, status: 'Active' },
  { id: 'ST002', name: 'Priya Mehta',   usn: '1IS22CS002', dept: 'IS', sem: 'VI', section: 'A', attendance: 84, cgpa: 8.5, status: 'Active' },
  { id: 'ST003', name: 'Rohit Kumar',   usn: '1IS22CS003', dept: 'CS', sem: 'IV', section: 'B', attendance: 71, cgpa: 7.8, status: 'Active' },
  { id: 'ST004', name: 'Sneha Patil',   usn: '1IS22CS004', dept: 'IS', sem: 'VI', section: 'A', attendance: 88, cgpa: 8.9, status: 'Active' },
  { id: 'ST005', name: 'Arjun Nair',    usn: '1IS22CS005', dept: 'EC', sem: 'II', section: 'C', attendance: 63, cgpa: 7.2, status: 'Active' },
  { id: 'ST006', name: 'Divya Rao',     usn: '1IS22CS006', dept: 'CS', sem: 'VI', section: 'B', attendance: 95, cgpa: 9.4, status: 'Active' },
  { id: 'ST007', name: 'Kiran Iyer',    usn: '1IS22CS007', dept: 'ME', sem: 'IV', section: 'A', attendance: 79, cgpa: 8.1, status: 'Active' },
  { id: 'ST008', name: 'Meena Desai',   usn: '1IS22CS008', dept: 'CI', sem: 'II', section: 'A', attendance: 74, cgpa: 7.9, status: 'Inactive' },
]

const depts = ['All', 'IS', 'CS', 'EC', 'ME', 'CI']
const sems  = ['All', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

export default function AdminStudents() {
  const [search, setSearch]   = useState('')
  const [dept,   setDept]     = useState('All')
  const [sem,    setSem]      = useState('All')
  const [status, setStatus]   = useState('All')

  const filtered = students.filter(s => {
    const q = search.toLowerCase()
    return (
      (s.name.toLowerCase().includes(q) || s.usn.includes(q)) &&
      (dept   === 'All' || s.dept   === dept) &&
      (sem    === 'All' || s.sem    === sem)  &&
      (status === 'All' || s.status === status)
    )
  })

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>Student Management</h1>
            <p>View, search, and manage all enrolled students</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-secondary btn-sm"><Download size={14} /> Export</button>
            <button className="btn btn-primary btn-sm"><UserPlus size={14} /> Add Student</button>
          </div>
        </div>

        <div className="filter-bar">
          <div className="filter-group" style={{ minWidth: 220 }}>
            <label>Search</label>
            <input type="text" placeholder="Name or USN…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="filter-group">
            <label>Department</label>
            <select value={dept} onChange={e => setDept(e.target.value)}>
              {depts.map(d => <option key={d} value={d}>{d === 'All' ? 'All Departments' : d}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label>Semester</label>
            <select value={sem} onChange={e => setSem(e.target.value)}>
              {sems.map(s => <option key={s} value={s}>{s === 'All' ? 'All Semesters' : `Sem ${s}`}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label>Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)}>
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Students</h2>
            <span className="badge badge-blue">{filtered.length} records</span>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>USN</th><th>Name</th><th>Dept</th><th>Sem</th><th>Section</th><th>Attendance</th><th>CGPA</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0
                  ? <tr><td colSpan={9}><div className="empty-state"><div className="empty-icon">🔍</div><p>No students found</p></div></td></tr>
                  : filtered.map(s => (
                    <tr key={s.id}>
                      <td><span className="badge badge-gray">{s.usn}</span></td>
                      <td style={{ fontWeight: 500 }}>{s.name}</td>
                      <td><span className="badge badge-blue">{s.dept}</span></td>
                      <td>Sem {s.sem}</td>
                      <td>Sec {s.section}</td>
                      <td><span className={`badge ${s.attendance >= 75 ? 'badge-green' : 'badge-red'}`}>{s.attendance}%</span></td>
                      <td style={{ fontWeight: 600 }}>{s.cgpa}</td>
                      <td><span className={`badge ${s.status === 'Active' ? 'badge-green' : 'badge-gray'}`}>{s.status}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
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
        </div>
      </div>
    </div>
  )
}
