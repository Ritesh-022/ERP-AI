import { useState, useEffect } from 'react'
import { CVSidebar } from './GenieChat'
import api from '../../api/client'
import { BookOpen, UtensilsCrossed, FlaskConical, Building2, Map } from 'lucide-react'


const BUILDINGS = [
  { id:'BLD001', name:'IS Block',    floors:4, classrooms:12, labs:4,  occ:82 },
  { id:'BLD002', name:'CS Block',    floors:3, classrooms:10, labs:5,  occ:76 },
  { id:'BLD003', name:'Library',     floors:3, classrooms:0,  labs:0,  occ:64 },
  { id:'BLD004', name:'Admin Block', floors:2, classrooms:2,  labs:0,  occ:35 },
  { id:'BLD005', name:'Canteen',     floors:1, classrooms:0,  labs:0,  occ:80 },
  { id:'BLD006', name:'Lab Block',   floors:4, classrooms:0,  labs:12, occ:58 },
]

function getBuildingIcon(name) {
  if (name.includes('Library')) return <BookOpen size={24} color="var(--primary-color)" />
  if (name.includes('Canteen')) return <UtensilsCrossed size={24} color="var(--primary-color)" />
  if (name.includes('Lab'))     return <FlaskConical size={24} color="var(--primary-color)" />
  return <Building2 size={24} color="var(--primary-color)" />
}

function occColor(pct) {
  if (pct >= 80) return '#ef4444'
  if (pct >= 60) return '#f59e0b'
  if (pct >= 40) return '#6366f1'
  return '#10b981'
}

export default function DigitalTwin() {
  const [selected, setSelected]  = useState(null)
  const [rooms,    setRooms]     = useState([])
  const [loading,  setLoading]   = useState(false)

  const loadBuilding = (b) => {
    setSelected(b)
    setLoading(true)
    api.getBuildingOccupancy(b.id)
      .then(d => setRooms(d.rooms || []))
      .catch(() => setRooms([]))
      .finally(() => setLoading(false))
  }

  return (
    <div className="dashboard">
      <CVSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Campus Digital Twin</h1>
          <p>Interactive real-time campus map and occupancy viewer</p>
        </div>

        {/* Campus overview grid */}
        <div className="dashboard-section">
          <h2>Campus Buildings — Live Occupancy</h2>
          <div className="cv-twin-grid">
            {BUILDINGS.map(b => (
              <div key={b.id} className={`cv-building-card ${selected?.id === b.id ? 'active' : ''}`}
                onClick={() => loadBuilding(b)}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.75rem' }}>
                  <div style={{ display:'flex', alignItems:'center' }}>
                    {getBuildingIcon(b.name)}
                  </div>
                  <span className={`badge ${b.occ>=80?'badge-red':b.occ>=60?'badge-yellow':b.occ>=40?'badge-blue':'badge-green'}`}>
                    {b.occ}%
                  </span>
                </div>
                <p style={{ fontWeight:700, marginBottom:'0.25rem' }}>{b.name}</p>
                <p style={{ color:'var(--text-secondary)', fontSize:'0.8rem', marginBottom:'0.75rem' }}>
                  {b.floors} floors · {b.classrooms > 0 ? `${b.classrooms} classrooms` : ''} {b.labs > 0 ? `${b.labs} labs` : ''}
                </p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width:`${b.occ}%`, background: occColor(b.occ) }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected building detail */}
        {selected && (
          <div className="dashboard-section">
            <div className="section-header">
              <h2>{selected.name} — Room Detail</h2>
              <span className="badge badge-blue">{selected.occ}% occupied</span>
            </div>
            {loading ? (
              <p style={{ color:'var(--text-secondary)' }}>Loading rooms…</p>
            ) : rooms.length > 0 ? (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr><th>Room</th><th>Type</th><th>Capacity</th><th>Occupied</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {rooms.map((r, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight:600 }}>{r.name}</td>
                        <td><span className="badge badge-gray">{r.type}</span></td>
                        <td>{r.capacity}</td>
                        <td>{r.occupied}</td>
                        <td><span className={`badge ${r.status==='Free'?'badge-green':'badge-yellow'}`}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding:'1.5rem', background:'var(--light-bg)', borderRadius:'0.5rem', textAlign:'center' }}>
                <p style={{ color:'var(--text-secondary)' }}>
                  Start the Flask backend to load live room data for <strong>{selected.name}</strong>.
                </p>
                <p style={{ color:'var(--text-secondary)', fontSize:'0.85rem', marginTop:'0.5rem' }}>
                  Overall occupancy: <strong>{selected.occ}%</strong>
                </p>
              </div>
            )}
          </div>
        )}

        {/* Map placeholder */}
        <div className="dashboard-section">
          <h2>Campus Map</h2>
          <div style={{ background:'linear-gradient(135deg, #e0e7ff, #ede9fe)', borderRadius:'0.75rem', minHeight:320, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'1rem' }}>
            <Map size={48} color="var(--primary-color)" />
            <p style={{ fontWeight:600, color:'var(--primary-color)' }}>Interactive Campus Map</p>
            <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem', textAlign:'center', maxWidth:400 }}>
              Connect Mapbox or Leaflet to render an interactive map with real building markers, occupancy heat overlays, and click-to-inspect rooms.
            </p>
            <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', justifyContent:'center' }}>
              {BUILDINGS.map(b => (
                <div key={b.id} style={{ padding:'0.5rem 1rem', background:'white', borderRadius:'999px', fontSize:'0.8rem', boxShadow:'0 1px 3px rgba(0,0,0,0.1)', display:'flex', alignItems:'center', gap:'0.4rem' }}>
                  <div style={{ width:10, height:10, borderRadius:'50%', background:occColor(b.occ) }} />
                  {b.name}: {b.occ}%
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
