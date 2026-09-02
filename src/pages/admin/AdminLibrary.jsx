import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'

export default function AdminLibrary() {
  const [books, setBooks]   = useState([])
  const [seats, setSeats]   = useState([])
  const [loading,setLoading]= useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    Promise.allSettled([api.getBooks(), api.getLibrarySeats()])
      .then(([b, s]) => {
        setBooks(b.status==='fulfilled' ? b.value : [
          { id:'LB001', title:'Introduction to Algorithms', author:'Cormen et al.',    isbn:'978-0262033848', category:'CS', available:2, total:5 },
          { id:'LB002', title:'Database System Concepts',   author:'Silberschatz',     isbn:'978-0078022159', category:'CS', available:0, total:4 },
          { id:'LB003', title:'Operating System Concepts',  author:'Silberschatz',     isbn:'978-1118063330', category:'CS', available:3, total:4 },
          { id:'LB004', title:'Computer Networks',          author:'Tanenbaum',         isbn:'978-0132126953', category:'CS', available:1, total:3 },
          { id:'LB005', title:'Deep Learning',              author:'Goodfellow',        isbn:'978-0262035613', category:'AI', available:2, total:3 },
          { id:'LB006', title:'Clean Code',                 author:'Robert Martin',     isbn:'978-0132350884', category:'SE', available:0, total:2 },
        ])
        setSeats(s.status==='fulfilled' ? s.value : [
          { id:'LS001', floor:'Ground Floor', total:80,  occupied:54, available:26 },
          { id:'LS002', floor:'First Floor',  total:100, occupied:38, available:62 },
          { id:'LS003', floor:'Second Floor', total:60,  occupied:29, available:31 },
        ])
      })
      .finally(() => setLoading(false))
  }, [])

  const filteredBooks = books.filter(b =>
    !search || b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <div><h1>Library Management</h1><p>Books, seat availability and transactions</p></div>
          <button className="btn btn-primary btn-sm">+ Add Book</button>
        </div>

        <div className="stats-grid" style={{ marginBottom:'1.5rem' }}>
          {[
            { label:'Total Books',       value:books.reduce((s,b)=>s+b.total,0),     color:'#6366f1' },
            { label:'Available',         value:books.reduce((s,b)=>s+b.available,0), color:'#10b981' },
            { label:'Checked Out',       value:books.reduce((s,b)=>s+(b.total-b.available),0), color:'#f59e0b' },
            { label:'Total Seats',       value:seats.reduce((s,x)=>s+x.total,0),     color:'#8b5cf6' },
          ].map((s,i)=>(
            <div key={i} className="card">
              <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>{s.label}</p>
              <p style={{ fontSize:'2rem', fontWeight:700, color:s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="dashboard-section">
          <div className="section-header"><h2>Seat Availability</h2></div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr><th>Floor</th><th>Total</th><th>Occupied</th><th>Available</th><th>Occupancy</th></tr></thead>
              <tbody>
                {seats.map((s,i) => {
                  const pct = Math.round((s.occupied/s.total)*100)
                  return (
                    <tr key={i}>
                      <td style={{ fontWeight:600 }}>{s.floor}</td>
                      <td>{s.total}</td>
                      <td>{s.occupied}</td>
                      <td style={{ color:'var(--success-color)', fontWeight:600 }}>{s.available}</td>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                          <div className="progress-bar" style={{ width:80 }}>
                            <div className={`progress-fill ${pct>80?'danger':pct>60?'warning':''}`} style={{ width:`${pct}%` }}/>
                          </div>
                          <span style={{ fontWeight:600, fontSize:'0.85rem' }}>{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Book Inventory</h2>
            <input type="text" placeholder="Search title or author…" value={search}
              onChange={e=>setSearch(e.target.value)}
              style={{ padding:'0.4rem 0.75rem', border:'1.5px solid var(--border-color)', borderRadius:'0.4rem', fontSize:'0.875rem' }}/>
          </div>
          {loading ? <p>Loading…</p> : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Available</th><th>Total</th><th>Actions</th></tr></thead>
                <tbody>
                  {filteredBooks.map((b,i) => (
                    <tr key={i}>
                      <td style={{ fontWeight:500 }}>{b.title}</td>
                      <td style={{ color:'var(--text-secondary)' }}>{b.author}</td>
                      <td><span className="badge badge-blue">{b.category}</span></td>
                      <td>
                        <span className={`badge ${b.available>0?'badge-green':'badge-red'}`}>
                          {b.available > 0 ? b.available : 'Out'}
                        </span>
                      </td>
                      <td>{b.total}</td>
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
          )}
        </div>
      </div>
    </div>
  )
}
