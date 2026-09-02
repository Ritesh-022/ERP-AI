import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'

export default function AdminDepartments() {
  const [depts,   setDepts]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getDepartments()
      .then(setDepts)
      .catch(() => setDepts([
        { id:'DEPT01', name:'Information Science & Engineering', code:'IS', hod:'Dr. Kavitha Rao',   students:480, faculty:28 },
        { id:'DEPT02', name:'Computer Science & Engineering',    code:'CS', hod:'Dr. Sanjay Patil',  students:520, faculty:32 },
        { id:'DEPT03', name:'Electronics & Communication',       code:'EC', hod:'Prof. Ravi Kumar',  students:360, faculty:24 },
        { id:'DEPT04', name:'Electrical & Electronics',          code:'EE', hod:'Dr. Meena Iyer',    students:300, faculty:20 },
        { id:'DEPT05', name:'Mechanical Engineering',            code:'ME', hod:'Prof. Arjun Singh', students:280, faculty:22 },
        { id:'DEPT06', name:'Civil Engineering',                 code:'CI', hod:'Dr. Suresh Babu',   students:240, faculty:18 },
      ]))
      .finally(() => setLoading(false))
  }, [])

  const totalStudents = depts.reduce((s, d) => s + (d.students || 0), 0)
  const totalFaculty  = depts.reduce((s, d) => s + (d.faculty  || 0), 0)

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Departments</h1>
          <p>All academic departments and their details</p>
        </div>

        <div className="stats-grid" style={{ marginBottom: '2rem' }}>
          {[
            { label: 'Total Departments', value: depts.length,     color: '#6366f1' },
            { label: 'Total Students',    value: totalStudents,    color: '#10b981' },
            { label: 'Total Faculty',     value: totalFaculty,     color: '#8b5cf6' },
            { label: 'Total Courses',     value: depts.length * 7, color: '#f59e0b' },
          ].map((s, i) => (
            <div key={i} className="card">
              <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>{s.label}</p>
              <p style={{ fontSize:'2rem', fontWeight:700, color:s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Department Overview</h2>
            <button className="btn btn-primary btn-sm">+ Add Department</button>
          </div>
          {loading
            ? <p style={{ color:'var(--text-secondary)' }}>Loading…</p>
            : <div className="card-grid">
                {depts.map((d, i) => (
                  <div key={i} className="card" style={{ borderTop: `4px solid var(--primary-color)` }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.75rem' }}>
                      <span className="badge badge-blue" style={{ fontSize:'1.1rem', padding:'0.4rem 0.85rem' }}>{d.code}</span>
                      <div style={{ display:'flex', gap:'0.4rem' }}>
                        <button className="btn btn-secondary btn-sm">Edit</button>
                      </div>
                    </div>
                    <p style={{ fontWeight:700, fontSize:'1rem', marginBottom:'0.5rem', lineHeight:1.4 }}>{d.name}</p>
                    <p style={{ color:'var(--text-secondary)', fontSize:'0.85rem', marginBottom:'1rem' }}>HOD: {d.hod}</p>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.5rem' }}>
                      <div style={{ padding:'0.6rem', background:'var(--light-bg)', borderRadius:'0.4rem', textAlign:'center' }}>
                        <p style={{ fontSize:'1.25rem', fontWeight:700, color:'#6366f1' }}>{d.students}</p>
                        <p style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>Students</p>
                      </div>
                      <div style={{ padding:'0.6rem', background:'var(--light-bg)', borderRadius:'0.4rem', textAlign:'center' }}>
                        <p style={{ fontSize:'1.25rem', fontWeight:700, color:'#10b981' }}>{d.faculty}</p>
                        <p style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>Faculty</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
          }
        </div>
      </div>
    </div>
  )
}
