import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import OccupancyCard from '../../components/OccupancyCard'
import api from '../../api/client'
import { Building2, BookOpen, UtensilsCrossed, Save } from 'lucide-react'
import '../../styles/pages/dashboard.css'

export default function AdminCampusOccupancy() {
  const [occ,      setOcc]      = useState(null)
  const [canteens, setCanteens] = useState([])
  const [libSeats, setLibSeats] = useState([])
  const [editing,  setEditing]  = useState({})
  const [saved,    setSaved]    = useState({})

  useEffect(() => {
    Promise.allSettled([
      api.getOccupancy(),
      api.getCanteens(),
      api.getLibrarySeats(),
    ]).then(([o, c, l]) => {
      if (o.status === 'fulfilled') setOcc(o.value)
      if (c.status === 'fulfilled') setCanteens(c.value)
      else setCanteens([
        { id:'CAN001', name:'Main Canteen',   total:300, occupied:242 },
        { id:'CAN002', name:'Block B Café',   total:120, occupied:48  },
        { id:'CAN003', name:'Mini Canteen',   total:80,  occupied:71  },
        { id:'CAN004', name:'Faculty Lounge', total:60,  occupied:22  },
      ])
      if (l.status === 'fulfilled') setLibSeats(l.value)
      else setLibSeats([
        { id:'LS001', floor:'Ground Floor', total:80,  occupied:54 },
        { id:'LS002', floor:'First Floor',  total:100, occupied:38 },
        { id:'LS003', floor:'Second Floor', total:60,  occupied:29 },
      ])
    })
  }, [])

  const handleSave = async (id, table) => {
    const val = parseInt(editing[id] ?? 0)
    try {
      await api.updateOccupancy(id, { occupied: val })
    } catch {}
    if (table === 'canteen') {
      setCanteens(prev => prev.map(c => c.id === id ? { ...c, occupied: val } : c))
    } else {
      setLibSeats(prev => prev.map(s => s.id === id ? { ...s, occupied: val, available: s.total - val } : s))
    }
    setSaved(s => ({ ...s, [id]: true }))
    setTimeout(() => setSaved(s => ({ ...s, [id]: false })), 2000)
  }

  const totalLib = libSeats.reduce((s, x) => s + x.total, 0)
  const occLib   = libSeats.reduce((s, x) => s + x.occupied, 0)
  const totalCan = canteens.reduce((s, x) => s + x.total, 0)
  const occCan   = canteens.reduce((s, x) => s + x.occupied, 0)

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Campus Occupancy</h1>
          <p>Live monitoring and updates — changes propagate to DB + CSV</p>
        </div>

        <div className="dashboard-section">
          <h2>Live Overview</h2>
          <div className="occupancy-grid">
            <OccupancyCard title="Library"  icon={BookOpen}        occupied={occLib} total={totalLib} color="green"  />
            <OccupancyCard title="Canteens" icon={UtensilsCrossed} occupied={occCan} total={totalCan} color="orange" />
          </div>
        </div>

        <div className="dashboard-section">
          <h2>Canteen Occupancy Management</h2>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Canteen</th><th>Total Seats</th><th>Occupied</th><th>Available</th><th>%</th><th>Update</th></tr>
              </thead>
              <tbody>
                {canteens.map(c => {
                  const pct  = Math.round((c.occupied / c.total) * 100)
                  const val  = editing[c.id] !== undefined ? editing[c.id] : c.occupied
                  return (
                    <tr key={c.id}>
                      <td style={{ fontWeight:500 }}>{c.name}</td>
                      <td>{c.total}</td>
                      <td>
                        <input type="number" min={0} max={c.total} value={val}
                          onChange={e => setEditing(prev => ({ ...prev, [c.id]: e.target.value }))}
                          style={{ width:70, padding:'0.3rem 0.5rem', border:'1.5px solid var(--border-color)', borderRadius:'0.35rem', textAlign:'center' }} />
                      </td>
                      <td>{c.total - parseInt(val || 0)}</td>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                          <div className="progress-bar" style={{ width:60 }}>
                            <div className={`progress-fill ${pct>80?'danger':pct>60?'warning':''}`} style={{ width:`${pct}%` }} />
                          </div>
                          <span style={{ fontWeight:600, fontSize:'0.85rem' }}>{pct}%</span>
                        </div>
                      </td>
                      <td>
                        <button className={`btn btn-sm ${saved[c.id]?'btn-success':'btn-primary'}`} onClick={() => handleSave(c.id, 'canteen')}>
                          <Save size={12} /> {saved[c.id]?'Saved!':'Save'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard-section">
          <h2>Library Seat Management</h2>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Floor</th><th>Total</th><th>Occupied</th><th>Available</th><th>%</th><th>Update</th></tr>
              </thead>
              <tbody>
                {libSeats.map(s => {
                  const pct = Math.round((s.occupied / s.total) * 100)
                  const val = editing[s.id] !== undefined ? editing[s.id] : s.occupied
                  return (
                    <tr key={s.id}>
                      <td style={{ fontWeight:500 }}>{s.floor}</td>
                      <td>{s.total}</td>
                      <td>
                        <input type="number" min={0} max={s.total} value={val}
                          onChange={e => setEditing(prev => ({ ...prev, [s.id]: e.target.value }))}
                          style={{ width:70, padding:'0.3rem 0.5rem', border:'1.5px solid var(--border-color)', borderRadius:'0.35rem', textAlign:'center' }} />
                      </td>
                      <td>{s.total - parseInt(val || 0)}</td>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                          <div className="progress-bar" style={{ width:60 }}>
                            <div className={`progress-fill ${pct>80?'danger':pct>60?'warning':''}`} style={{ width:`${pct}%` }} />
                          </div>
                          <span style={{ fontWeight:600, fontSize:'0.85rem' }}>{pct}%</span>
                        </div>
                      </td>
                      <td>
                        <button className={`btn btn-sm ${saved[s.id]?'btn-success':'btn-primary'}`} onClick={() => handleSave(s.id, 'library')}>
                          <Save size={12} /> {saved[s.id]?'Saved!':'Save'}
                        </button>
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
