import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'
import { Save } from 'lucide-react'

export default function AdminCanteen() {
  const [canteens, setCanteens] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [editing,  setEditing]  = useState({})
  const [saved,    setSaved]    = useState({})

  useEffect(() => {
    api.getCanteens()
      .then(setCanteens)
      .catch(() => setCanteens([
        { id:'CAN001', name:'Main Canteen',   location:'Block A Ground Floor', total:300, occupied:242, open_time:'07:30', close_time:'20:00', status:'Open' },
        { id:'CAN002', name:'Block B Café',   location:'Block B First Floor',  total:120, occupied:48,  open_time:'08:00', close_time:'18:00', status:'Open' },
        { id:'CAN003', name:'Mini Canteen',   location:'Library Block',        total:80,  occupied:71,  open_time:'09:00', close_time:'17:00', status:'Open' },
        { id:'CAN004', name:'Faculty Lounge', location:'Admin Block',          total:60,  occupied:22,  open_time:'08:30', close_time:'19:00', status:'Open' },
      ]))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (c) => {
    const val = parseInt(editing[c.id] ?? c.occupied)
    try { await api.updateCanteen(c.id, { occupied: val }) } catch {}
    setCanteens(prev => prev.map(x => x.id === c.id ? { ...x, occupied: val } : x))
    setSaved(s => ({ ...s, [c.id]: true }))
    setTimeout(() => setSaved(s => ({ ...s, [c.id]: false })), 2000)
  }

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Canteen Management</h1>
          <p>Live seat occupancy — updates sync to DB + CSV</p>
        </div>

        {loading ? <p>Loading…</p> : (
          <>
            <div className="card-grid" style={{ marginBottom:'2rem' }}>
              {canteens.map(c => {
                const pct = Math.round((c.occupied/c.total)*100)
                const val = editing[c.id] !== undefined ? editing[c.id] : c.occupied
                return (
                  <div key={c.id} className="card">
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.75rem' }}>
                      <div>
                        <p style={{ fontWeight:700 }}>{c.name}</p>
                        <p style={{ color:'var(--text-secondary)', fontSize:'0.8rem' }}>{c.location}</p>
                      </div>
                      <span className={`badge ${c.status==='Open'?'badge-green':'badge-red'}`}>{c.status}</span>
                    </div>
                    <div className="progress-bar" style={{ marginBottom:'0.5rem' }}>
                      <div className={`progress-fill ${pct>80?'danger':pct>60?'warning':''}`} style={{ width:`${pct}%` }}/>
                    </div>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.85rem', color:'var(--text-secondary)', marginBottom:'1rem' }}>
                      <span>{c.total - parseInt(val||0)} free / {c.total}</span>
                      <span>{pct}% full</span>
                    </div>
                    <div style={{ display:'flex', gap:'0.5rem', alignItems:'center' }}>
                      <label style={{ fontSize:'0.8rem', color:'var(--text-secondary)', whiteSpace:'nowrap' }}>Occupied:</label>
                      <input type="number" min={0} max={c.total} value={val}
                        onChange={e => setEditing(prev => ({ ...prev, [c.id]: e.target.value }))}
                        style={{ flex:1, padding:'0.3rem 0.5rem', border:'1.5px solid var(--border-color)', borderRadius:'0.35rem', textAlign:'center' }}/>
                      <button className={`btn btn-sm ${saved[c.id]?'btn-success':'btn-primary'}`} onClick={() => handleSave(c)}>
                        <Save size={12}/> {saved[c.id]?'Saved!':'Save'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="dashboard-section">
              <h2>Canteen Summary</h2>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead><tr><th>Canteen</th><th>Location</th><th>Hours</th><th>Total</th><th>Occupied</th><th>Available</th><th>%</th></tr></thead>
                  <tbody>
                    {canteens.map(c => {
                      const pct = Math.round((c.occupied/c.total)*100)
                      return (
                        <tr key={c.id}>
                          <td style={{ fontWeight:500 }}>{c.name}</td>
                          <td style={{ color:'var(--text-secondary)' }}>{c.location}</td>
                          <td>{c.open_time}–{c.close_time}</td>
                          <td>{c.total}</td>
                          <td>{c.occupied}</td>
                          <td style={{ color:'var(--success-color)', fontWeight:600 }}>{c.total-c.occupied}</td>
                          <td><span className={`badge ${pct>80?'badge-red':pct>60?'badge-yellow':'badge-green'}`}>{pct}%</span></td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
