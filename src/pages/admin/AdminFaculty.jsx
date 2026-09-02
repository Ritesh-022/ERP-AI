import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'
import { UserPlus, Download } from 'lucide-react'

const FALLBACK = [
  { id:'FAC001', emp_id:'FAC2019IS042', name:'Dr. Priya Nair',   email:'faculty@campusverse.edu', dept:'IS', designation:'Associate Professor', experience:'9 years',  research_projects:2, publications:4 },
  { id:'FAC002', emp_id:'FAC2017CS031', name:'Dr. Ramesh Kumar', email:'ramesh@campusverse.edu',  dept:'CS', designation:'Professor',           experience:'14 years', research_projects:3, publications:8 },
  { id:'FAC003', emp_id:'FAC2020IS055', name:'Prof. Sunita Rao', email:'sunita@campusverse.edu',  dept:'IS', designation:'Assistant Professor', experience:'5 years',  research_projects:1, publications:2 },
  { id:'FAC004', emp_id:'FAC2018EC040', name:'Prof. Meena Iyer', email:'meena_f@campusverse.edu', dept:'EC', designation:'Associate Professor', experience:'11 years', research_projects:2, publications:5 },
]

export default function AdminFaculty() {
  const [faculty,  setFaculty]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [dept,     setDept]     = useState('All')

  useEffect(() => {
    api.getFaculty()
      .then(setFaculty)
      .catch(() => setFaculty(FALLBACK))
      .finally(() => setLoading(false))
  }, [])

  const filtered = faculty.filter(f => {
    const q = search.toLowerCase()
    return (
      (f.name.toLowerCase().includes(q) || f.emp_id?.includes(q)) &&
      (dept === 'All' || f.dept === dept)
    )
  })

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div>
            <h1>Faculty Management</h1>
            <p>View and manage all faculty members</p>
          </div>
          <div style={{ display:'flex', gap:'0.75rem' }}>
            <button className="btn btn-secondary btn-sm"><Download size={14} /> Export</button>
            <button className="btn btn-primary btn-sm"><UserPlus size={14} /> Add Faculty</button>
          </div>
        </div>

        <div className="filter-bar">
          <div className="filter-group" style={{ minWidth:220 }}>
            <label>Search</label>
            <input type="text" placeholder="Name or Employee ID…" value={search} onChange={e=>setSearch(e.target.value)} />
          </div>
          <div className="filter-group">
            <label>Department</label>
            <select value={dept} onChange={e=>setDept(e.target.value)}>
              <option value="All">All Departments</option>
              {['IS','CS','EC','EE','ME','CI'].map(d=><option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Faculty List</h2>
            <span className="badge badge-blue">{filtered.length} members</span>
          </div>
          {loading ? <p>Loading…</p> : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Emp ID</th><th>Name</th><th>Dept</th><th>Designation</th><th>Experience</th><th>Publications</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filtered.length === 0
                    ? <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">🔍</div><p>No faculty found</p></div></td></tr>
                    : filtered.map(f => (
                      <tr key={f.id}>
                        <td><span className="badge badge-purple">{f.emp_id}</span></td>
                        <td style={{ fontWeight:500 }}>{f.name}</td>
                        <td><span className="badge badge-blue">{f.dept}</span></td>
                        <td style={{ color:'var(--text-secondary)' }}>{f.designation}</td>
                        <td>{f.experience}</td>
                        <td style={{ fontWeight:600 }}>{f.publications}</td>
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
