import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'
import { Save } from 'lucide-react'

export default function AdminClassrooms() {
  const [rooms,    setRooms]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [editing,  setEditing]  = useState(null)
  const [editVal,  setEditVal]  = useState({})
  const [saving,   setSaving]   = useState(false)
  const [statusFilter, setStatus] = useState('All')

  const load = () => {
    api.getClassrooms()
      .then(setRooms)
      .catch(() => setRooms([
        { id:'CR001', name:'IS201', block:'IS Block',  capacity:60, occupied:42, type:'Lecture', status:'Occupied', dept:'IS' },
        { id:'CR002', name:'IS202', block:'IS Block',  capacity:60, occupied:0,  type:'Lecture', status:'Free',     dept:'IS' },
        { id:'CR003', name:'IS301', block:'IS Block',  capacity:55, occupied:51, type:'Lecture', status:'Occupied', dept:'IS' },
        { id:'CR004', name:'CS101', block:'CS Block',  capacity:60, occupied:58, type:'Lecture', status:'Occupied', dept:'CS' },
        { id:'CR005', name:'CS102', block:'CS Block',  capacity:60, occupied:0,  type:'Lecture', status:'Free',     dept:'CS' },
        { id:'CR006', name:'L405',  block:'Lab Block', capacity:50, occupied:45, type:'Lab',     status:'Occupied', dept:'IS' },
        { id:'CR007', name:'L406',  block:'Lab Block', capacity:50, occupied:0,  type:'Lab',     status:'Free',     dept:'CS' },
        { id:'CR008', name:'B204',  block:'B Block',   capacity:60, occupied:42, type:'Lecture', status:'Occupied', dept:'CS' },
        { id:'CR009', name:'B205',  block:'B Block',   capacity:60, occupied:0,  type:'Lecture', status:'Free',     dept:'CS' },
      ]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = rooms.filter(r => statusFilter === 'All' || r.status === statusFilter)

  const startEdit = (r) => { setEditing(r.id); setEditVal({ occupied: r.occupied }) }

  const saveEdit = async (r) => {
    setSaving(true)
    try {
      const updated = await api.updateOccupancy(r.id, { occupied: parseInt(editVal.occupied) || 0 })
      setRooms(prev => prev.map(x => x.id === r.id ? { ...x, ...updated } : x))
    } catch {
      setRooms(prev => prev.map(x => x.id === r.id
        ? { ...x, occupied: parseInt(editVal.occupied) || 0, status: parseInt(editVal.occupied) > 0 ? 'Occupied' : 'Free' }
        : x))
    } finally {
      setEditing(null); setSaving(false)
    }
  }

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div>
            <h1>Classrooms</h1>
            <p>Live occupancy management — changes sync to DB + CSV</p>
          </div>
          <button className="btn btn-primary btn-sm">+ Add Room</button>
        </div>

        <div className="filter-bar">
          <div className="filter-group">
            <label>Status</label>
            <select value={statusFilter} onChange={e => setStatus(e.target.value)}>
              <option value="All">All</option>
              <option value="Free">Free</option>
              <option value="Occupied">Occupied</option>
            </select>
          </div>
        </div>

        <div className="stats-grid" style={{ marginBottom:'1.5rem' }}>
          {[
            { label:'Total Rooms', value: rooms.length,                                color:'#6366f1' },
            { label:'Occupied',    value: rooms.filter(r=>r.status==='Occupied').length,color:'#f59e0b' },
            { label:'Free',        value: rooms.filter(r=>r.status==='Free').length,    color:'#10b981' },
            { label:'Total Seats', value: rooms.reduce((s,r)=>s+r.capacity,0),         color:'#8b5cf6' },
          ].map((s,i)=>(
            <div key={i} className="card">
              <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>{s.label}</p>
              <p style={{ fontSize:'2rem', fontWeight:700, color:s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="dashboard-section">
          <h2>Room Occupancy</h2>
          {loading ? <p>Loading…</p> : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Room</th><th>Block</th><th>Type</th><th>Capacity</th><th>Occupied</th><th>%</th><th>Status</th><th>Update</th></tr>
                </thead>
                <tbody>
                  {filtered.map(r => {
                    const pct = r.capacity > 0 ? Math.round((r.occupied/r.capacity)*100) : 0
                    return (
                      <tr key={r.id}>
                        <td style={{ fontWeight:600 }}>{r.name}</td>
                        <td>{r.block}</td>
                        <td><span className="badge badge-gray">{r.type}</span></td>
                        <td>{r.capacity}</td>
                        <td>
                          {editing === r.id
                            ? <input type="number" min={0} max={r.capacity}
                                value={editVal.occupied}
                                onChange={e => setEditVal({ occupied: e.target.value })}
                                style={{ width:60, padding:'0.3rem 0.5rem', border:'1.5px solid var(--primary-color)', borderRadius:'0.35rem', textAlign:'center' }} />
                            : r.occupied
                          }
                        </td>
                        <td>
                          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                            <div className="progress-bar" style={{ width:60 }}>
                              <div className={`progress-fill ${pct>80?'danger':pct>60?'warning':''}`} style={{ width:`${pct}%` }} />
                            </div>
                            <span style={{ fontSize:'0.8rem', fontWeight:600 }}>{pct}%</span>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${r.status==='Free'?'badge-green':'badge-yellow'}`}>{r.status}</span>
                        </td>
                        <td>
                          {editing === r.id
                            ? <button className="btn btn-primary btn-sm" onClick={()=>saveEdit(r)} disabled={saving}>
                                <Save size={12}/> {saving?'…':'Save'}
                              </button>
                            : <button className="btn btn-secondary btn-sm" onClick={()=>startEdit(r)}>Edit</button>
                          }
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
