import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'

export default function AdminClubs() {
  const [clubs,   setClubs]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getClubs()
      .then(setClubs)
      .catch(() => setClubs([
        { id:'CLB001', name:'IEEE Student Chapter',  category:'Technical',   members:120, lead:'Arjun Mehta',  tags:['Electronics','Robotics','IoT'] },
        { id:'CLB002', name:'Coding Club',           category:'Technical',   members:95,  lead:'Sneha Patil',  tags:['Competitive','Hackathon','DSA'] },
        { id:'CLB003', name:'AI/ML Club',            category:'Technical',   members:78,  lead:'Rohit Sharma', tags:['ML','Data Science','Python'] },
        { id:'CLB004', name:'Photography Club',      category:'Cultural',    members:60,  lead:'Priya Desai',  tags:['Events','Media'] },
        { id:'CLB005', name:'NSS',                   category:'Social',      members:200, lead:'Dr. Ravi Kumar',tags:['Community','Volunteering'] },
        { id:'CLB006', name:'Entrepreneurship Cell', category:'Professional',members:55,  lead:'Nisha Gupta',  tags:['Startup','Innovation'] },
      ]))
      .finally(() => setLoading(false))
  }, [])

  const catColors = { Technical:'badge-blue', Cultural:'badge-purple', Social:'badge-green', Professional:'badge-yellow', Sports:'badge-red' }

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div><h1>Clubs & Organizations</h1><p>All campus clubs and membership overview</p></div>
          <button className="btn btn-primary btn-sm">+ Add Club</button>
        </div>

        <div className="stats-grid" style={{ marginBottom:'1.5rem' }}>
          <div className="card">
            <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>Total Clubs</p>
            <p style={{ fontSize:'2rem', fontWeight:700, color:'#6366f1' }}>{clubs.length}</p>
          </div>
          <div className="card">
            <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>Total Members</p>
            <p style={{ fontSize:'2rem', fontWeight:700, color:'#10b981' }}>{clubs.reduce((s,c)=>s+c.members,0)}</p>
          </div>
        </div>

        {loading ? <p>Loading…</p> : (
          <div className="dashboard-section">
            <h2>All Clubs</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Club Name</th><th>Category</th><th>Club Lead</th><th>Members</th><th>Tags</th><th>Actions</th></tr></thead>
                <tbody>
                  {clubs.map(c => (
                    <tr key={c.id}>
                      <td style={{ fontWeight:600 }}>{c.name}</td>
                      <td><span className={`badge ${catColors[c.category]||'badge-gray'}`}>{c.category}</span></td>
                      <td style={{ color:'var(--text-secondary)' }}>{c.lead}</td>
                      <td style={{ fontWeight:600 }}>{c.members}</td>
                      <td>
                        <div style={{ display:'flex', gap:'0.3rem', flexWrap:'wrap' }}>
                          {c.tags?.slice(0,2).map(t=><span key={t} className="badge badge-gray">{t}</span>)}
                        </div>
                      </td>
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
          </div>
        )}
      </div>
    </div>
  )
}
