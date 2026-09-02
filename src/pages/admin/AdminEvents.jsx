import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'
import { Plus, Trash2 } from 'lucide-react'

export default function AdminEvents() {
  const [events,  setEvents]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getEvents()
      .then(setEvents)
      .catch(() => setEvents([
        { id:'EVT001', title:'National Hackathon 2026',      date:'2026-09-10', time:'09:00', venue:'Seminar Hall A', organizer:'Coding Club',    category:'Technical', registered:45, capacity:100 },
        { id:'EVT002', title:'AI Workshop — LLMs & Agents',  date:'2026-09-05', time:'10:30', venue:'Auditorium',     organizer:'AI/ML Club',     category:'Workshop',  registered:80, capacity:120 },
        { id:'EVT003', title:'Cultural Night 2026',          date:'2026-09-20', time:'17:00', venue:'Open Air Theatre',organizer:'Cultural Comm.', category:'Cultural',  registered:200,capacity:500 },
        { id:'EVT004', title:'IEEE Tech Fest',               date:'2026-09-15', time:'09:00', venue:'Block B Hall',   organizer:'IEEE Chapter',   category:'Technical', registered:60, capacity:150 },
        { id:'EVT005', title:'Industry Connect — TCS Visit', date:'2026-09-12', time:'11:00', venue:'Conference Room',organizer:'Placement Cell', category:'Placement', registered:120,capacity:150 },
        { id:'EVT006', title:'Blood Donation Camp',          date:'2026-09-08', time:'08:00', venue:'Main Lawn',      organizer:'NSS',            category:'Social',    registered:35, capacity:200 },
      ]))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    try { await api.deleteEvent(id) } catch {}
    setEvents(prev => prev.filter(e => e.id !== id))
  }

  const catColors = { Technical:'badge-blue', Workshop:'badge-purple', Cultural:'badge-yellow', Placement:'badge-green', Social:'badge-red' }

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div><h1>Events Management</h1><p>Campus events, workshops and activities</p></div>
          <button className="btn btn-primary btn-sm"><Plus size={14}/> Add Event</button>
        </div>

        {loading ? <p>Loading…</p> : (
          <div className="dashboard-section">
            <div className="section-header">
              <h2>All Events</h2>
              <span className="badge badge-blue">{events.length} events</span>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Title</th><th>Date</th><th>Venue</th><th>Category</th><th>Registered</th><th>Capacity</th><th>Actions</th></tr></thead>
                <tbody>
                  {events.sort((a,b)=>a.date.localeCompare(b.date)).map(e => {
                    const pct = Math.round((e.registered/e.capacity)*100)
                    return (
                      <tr key={e.id}>
                        <td>
                          <p style={{ fontWeight:500 }}>{e.title}</p>
                          <p style={{ fontSize:'0.8rem', color:'var(--text-secondary)' }}>By {e.organizer}</p>
                        </td>
                        <td><span style={{ fontWeight:600 }}>{e.date}</span><br/><span style={{ fontSize:'0.8rem', color:'var(--text-secondary)' }}>{e.time}</span></td>
                        <td>{e.venue}</td>
                        <td><span className={`badge ${catColors[e.category]||'badge-gray'}`}>{e.category}</span></td>
                        <td style={{ fontWeight:600 }}>{e.registered}</td>
                        <td>
                          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                            <div className="progress-bar" style={{ width:60 }}>
                              <div className={`progress-fill ${pct>80?'danger':pct>60?'warning':''}`} style={{ width:`${Math.min(pct,100)}%` }}/>
                            </div>
                            <span style={{ fontSize:'0.8rem' }}>{e.capacity}</span>
                          </div>
                        </td>
                        <td>
                          <div style={{ display:'flex', gap:'0.4rem' }}>
                            <button className="btn btn-secondary btn-sm">Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(e.id)}>
                              <Trash2 size={12}/>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
