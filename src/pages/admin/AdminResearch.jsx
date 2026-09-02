import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'

export default function AdminResearch() {
  const [projects, setProjects] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    api.getResearch()
      .then(setProjects)
      .catch(() => setProjects([
        { id:'RES001', title:'AI-based Early Detection of Crop Diseases',        domain:'AI',         status:'Active',    funding:850000,  funding_body:'DST-SERB',          students:['ST001','ST002','ST003'], publications:2, start_date:'2025-01-10' },
        { id:'RES002', title:'Blockchain-based Certificate Verification System', domain:'Blockchain', status:'Active',    funding:500000,  funding_body:'VTU Research Cell',  students:['ST004','ST005'],         publications:1, start_date:'2025-03-15' },
        { id:'RES003', title:'Smart Campus IoT Framework',                       domain:'IoT',        status:'Completed', funding:320000,  funding_body:'Internal Fund',      students:['ST006','ST007'],         publications:3, start_date:'2024-06-01' },
        { id:'RES004', title:'5G Network Optimization using ML',                 domain:'Networks',   status:'Active',    funding:600000,  funding_body:'Ericsson Grant',     students:['ST002','ST008'],         publications:0, start_date:'2026-01-01' },
      ]))
      .finally(() => setLoading(false))
  }, [])

  const totalFunding = projects.reduce((s,p)=>s+p.funding, 0)

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div><h1>Research Management</h1><p>Funded projects and publications overview</p></div>
          <button className="btn btn-primary btn-sm">+ Add Project</button>
        </div>

        <div className="stats-grid" style={{ marginBottom:'1.5rem' }}>
          {[
            { label:'Total Projects',      value:projects.length,                                         color:'#6366f1' },
            { label:'Active Projects',     value:projects.filter(p=>p.status==='Active').length,          color:'#10b981' },
            { label:'Total Publications',  value:projects.reduce((s,p)=>s+p.publications,0),              color:'#8b5cf6' },
            { label:'Total Funding',       value:`₹${(totalFunding/100000).toFixed(1)}L`,                 color:'#f59e0b' },
          ].map((s,i)=>(
            <div key={i} className="card">
              <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>{s.label}</p>
              <p style={{ fontSize:'2rem', fontWeight:700, color:s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        {loading ? <p>Loading…</p> : (
          <div className="dashboard-section">
            <h2>Research Projects</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Title</th><th>Domain</th><th>Status</th><th>Funding Body</th><th>Funding</th><th>Students</th><th>Publications</th><th>Actions</th></tr></thead>
                <tbody>
                  {projects.map(p => (
                    <tr key={p.id}>
                      <td style={{ fontWeight:500, maxWidth:220 }}>{p.title}</td>
                      <td><span className="badge badge-blue">{p.domain}</span></td>
                      <td><span className={`badge ${p.status==='Active'?'badge-green':'badge-gray'}`}>{p.status}</span></td>
                      <td style={{ color:'var(--text-secondary)', fontSize:'0.85rem' }}>{p.funding_body}</td>
                      <td style={{ fontWeight:600, color:'var(--success-color)' }}>₹{(p.funding/100000).toFixed(1)}L</td>
                      <td>{p.students.length}</td>
                      <td style={{ fontWeight:600 }}>{p.publications}</td>
                      <td>
                        <div style={{ display:'flex', gap:'0.4rem' }}>
                          <button className="btn btn-secondary btn-sm">Edit</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
