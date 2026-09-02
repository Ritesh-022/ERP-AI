import { useEffect, useState } from 'react'
import StudentSidebar from '../../components/StudentSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'
import { RefreshCw } from 'lucide-react'

export default function StudentCanteen() {
  const [data,     setData]     = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [lastSync, setLastSync] = useState(null)

  const load = () => {
    setLoading(true)
    api.getCanteens()
      .then(d => { setData(d); setLastSync(new Date().toLocaleTimeString()) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const pct   = data ? Math.round((data.occupied_seats / data.total_seats) * 100) : 0
  const label = pct >= 80 ? { text:'Very Crowded', cls:'badge-red' }
              : pct >= 60 ? { text:'Busy',         cls:'badge-yellow' }
              : pct >= 30 ? { text:'Moderate',     cls:'badge-blue'  }
              :             { text:'Quiet',         cls:'badge-green' }

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div>
            <h1>Canteen</h1>
            <p>Live seat occupancy · Updated {lastSync || '—'}</p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={load} disabled={loading}>
            <RefreshCw size={13}/> Refresh
          </button>
        </div>

        {/* Summary card */}
        <div style={{ background:'linear-gradient(135deg,#f59e0b,#d97706)', color:'white',
                      borderRadius:'0.75rem', padding:'1.5rem', marginBottom:'1.5rem' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                        flexWrap:'wrap', gap:'1rem' }}>
            <div>
              <p style={{ fontSize:'0.85rem', opacity:0.85 }}>Total Campus Canteen</p>
              <p style={{ fontSize:'2.5rem', fontWeight:800 }}>
                {loading ? '…' : data ? data.available_seats : '—'}
              </p>
              <p style={{ fontSize:'0.9rem', opacity:0.9 }}>seats available</p>
            </div>
            <div style={{ textAlign:'right' }}>
              {data && (
                <>
                  <p style={{ fontSize:'3rem', fontWeight:800 }}>{pct}%</p>
                  <span style={{ padding:'0.3rem 0.75rem', background:'rgba(255,255,255,0.25)',
                                 borderRadius:'999px', fontSize:'0.85rem', fontWeight:600 }}>
                    {label.text}
                  </span>
                </>
              )}
            </div>
          </div>
          {data && (
            <>
              <div style={{ marginTop:'1rem', background:'rgba(255,255,255,0.3)', height:10,
                            borderRadius:5, overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${pct}%`, background:'white',
                              borderRadius:5, transition:'width 0.4s' }}/>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.8rem',
                            marginTop:'0.35rem', opacity:0.85 }}>
                <span>0</span>
                <span>{data.occupied_seats} occupied / {data.total_seats} total</span>
              </div>
            </>
          )}
        </div>

        {/* Table breakdown */}
        {data && data.tables && (
          <div className="dashboard-section">
            <h2>Table-level Breakdown</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Table ID</th><th>Total Seats</th><th>Occupied</th><th>Available</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {data.tables.map((t, i) => {
                    const tp  = parseInt(t.total_seats) || 0
                    const occ = parseInt(t.occupied_seats) || 0
                    const avl = tp - occ
                    return (
                      <tr key={i}>
                        <td style={{ fontWeight:600 }}>{t.table_id}</td>
                        <td>{tp}</td>
                        <td>{occ}</td>
                        <td style={{ color:'var(--success-color)', fontWeight:600 }}>{avl}</td>
                        <td>
                          <span className={`badge ${avl === 0 ? 'badge-red' : avl < tp/2 ? 'badge-yellow' : 'badge-green'}`}>
                            {avl === 0 ? 'Full' : avl < tp/2 ? 'Limited' : 'Available'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="dashboard-section">
          <h2>Tips</h2>
          <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
            {[
              { icon:'⏰', tip:'Best time to visit: 11:30 AM (before lunch rush) or after 14:30' },
              { icon:'💡', tip:'Canteen is least crowded on Saturdays — great for group study breaks' },
              { icon:'🤖', tip:'Ask Genie: "Which canteen table is free?" for real-time answers' },
            ].map((t, i) => (
              <div key={i} style={{ display:'flex', gap:'0.75rem', padding:'0.75rem',
                                    background:'var(--light-bg)', borderRadius:'0.5rem',
                                    alignItems:'flex-start' }}>
                <span style={{ fontSize:'1.2rem' }}>{t.icon}</span>
                <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem' }}>{t.tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
