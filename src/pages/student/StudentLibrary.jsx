import { useEffect, useState } from 'react'
import StudentSidebar from '../../components/StudentSidebar'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'
import { BookOpen, MapPin, Search } from 'lucide-react'

export default function StudentLibrary() {
  const { user } = useAuth()
  const [floors,  setFloors]  = useState([])
  const [books,   setBooks]   = useState([])
  const [txns,    setTxns]    = useState([])
  const [summary, setSummary] = useState(null)
  const [search,  setSearch]  = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.allSettled([
      api.getLibrarySeats(),
      api.getLibraryOccupancy(),
      api.getBooks({ per_page: 12 }),
      user?.id ? api.getTransactions({ student_id: user.id }) : Promise.resolve({ items: [] }),
    ]).then(([fl, occ, bk, tx]) => {
      if (fl.status  === 'fulfilled') setFloors(fl.value)
      if (occ.status === 'fulfilled') setSummary(occ.value.summary)
      if (bk.status  === 'fulfilled') setBooks(bk.value.items || bk.value)
      if (tx.status  === 'fulfilled') setTxns((tx.value.items || tx.value).slice(0, 10))
    }).finally(() => setLoading(false))
  }, [user])

  const handleSearch = (e) => {
    e.preventDefault()
    api.getBooks({ q: search, per_page: 20 })
      .then(d => setBooks(d.items || d))
      .catch(() => {})
  }

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Library</h1>
          <p>Live seats · Book search · Your transactions</p>
        </div>

        {/* Summary banner */}
        {summary && (
          <div style={{ background:'linear-gradient(135deg,#6366f1,#8b5cf6)', color:'white',
                        borderRadius:'0.75rem', padding:'1.25rem 1.5rem', marginBottom:'1.5rem',
                        display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' }}>
            {[
              { label:'Total Seats',    value: summary.total_seats },
              { label:'Occupied',       value: summary.occupied_seats },
              { label:'Available',      value: summary.available_seats },
              { label:'Occupancy',      value: `${parseFloat(summary.occupancy_percentage||0).toFixed(1)}%` },
            ].map((s, i) => (
              <div key={i} style={{ textAlign:'center' }}>
                <p style={{ fontSize:'1.75rem', fontWeight:700 }}>{s.value}</p>
                <p style={{ fontSize:'0.8rem', opacity:0.85 }}>{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Floor occupancy */}
        <div className="dashboard-section">
          <h2>Floor-wise Seat Availability</h2>
          {loading ? <p style={{ color:'var(--text-secondary)' }}>Loading…</p> : (
            <div className="card-grid">
              {floors.map((fl, i) => (
                <div key={i} className="card">
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.75rem' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                      <MapPin size={16} color="var(--primary-color)"/>
                      <span style={{ fontWeight:600 }}>Floor {fl.floor}</span>
                    </div>
                    <span className={`badge ${fl.pct > 80 ? 'badge-red' : fl.pct > 60 ? 'badge-yellow' : 'badge-green'}`}>
                      {fl.pct}% full
                    </span>
                  </div>
                  <div className="progress-bar" style={{ marginBottom:'0.5rem' }}>
                    <div className={`progress-fill ${fl.pct > 80 ? 'danger' : fl.pct > 60 ? 'warning' : ''}`}
                      style={{ width:`${fl.pct}%` }}/>
                  </div>
                  <p style={{ fontSize:'0.85rem', color:'var(--text-secondary)' }}>
                    {fl.available} of {fl.total} seats free
                  </p>
                  {/* Zone breakdown */}
                  {fl.zones && Object.entries(fl.zones).slice(0,3).map(([zone, data]) => (
                    <div key={zone} style={{ display:'flex', justifyContent:'space-between',
                      fontSize:'0.8rem', color:'var(--text-secondary)', marginTop:'0.35rem' }}>
                      <span>{zone}</span>
                      <span>{data.total - data.occupied} free</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My transactions */}
        {txns.length > 0 && (
          <div className="dashboard-section">
            <h2>My Borrowed Books</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Book</th><th>Domain</th><th>Issue Date</th><th>Due Date</th><th>Status</th><th>Fine</th></tr>
                </thead>
                <tbody>
                  {txns.map((t, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight:500 }}>{t.book_title}</td>
                      <td><span className="badge badge-gray">{t.domain}</span></td>
                      <td>{t.issue_date}</td>
                      <td>{t.due_date}</td>
                      <td>
                        <span className={`badge ${t.status==='Returned'?'badge-green':t.status==='Overdue'?'badge-red':'badge-yellow'}`}>
                          {t.status}
                        </span>
                      </td>
                      <td>{parseFloat(t.fine_amount||0) > 0
                          ? <span style={{ color:'var(--danger-color)', fontWeight:600 }}>₹{t.fine_amount}</span>
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Book search */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Browse Books</h2>
            <form onSubmit={handleSearch} style={{ display:'flex', gap:'0.5rem' }}>
              <input type="text" placeholder="Search title or author…" value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ padding:'0.4rem 0.75rem', border:'1.5px solid var(--border-color)',
                         borderRadius:'0.4rem', fontSize:'0.875rem', width:220 }}/>
              <button type="submit" className="btn btn-primary btn-sm"><Search size={13}/> Search</button>
            </form>
          </div>
          <div className="card-grid">
            {(books.items || books).slice(0, 12).map((b, i) => (
              <div key={i} className="card" style={{ display:'flex', gap:'0.75rem' }}>
                <div style={{ padding:'0.6rem', background:'var(--light-bg)', borderRadius:'0.5rem',
                              height:'fit-content' }}>
                  <BookOpen size={20} color="var(--primary-color)"/>
                </div>
                <div style={{ flex:1 }}>
                  <p style={{ fontWeight:600, fontSize:'0.9rem', marginBottom:'0.2rem',
                              lineHeight:1.3 }}>{b.title}</p>
                  <p style={{ color:'var(--text-secondary)', fontSize:'0.8rem' }}>{b.author}</p>
                  <p style={{ color:'var(--text-secondary)', fontSize:'0.75rem' }}>{b.shelf_location}</p>
                  <div style={{ marginTop:'0.4rem', display:'flex', gap:'0.4rem' }}>
                    <span className="badge badge-gray">{b.domain}</span>
                    <span className={`badge ${b.availability_status==='Available'?'badge-green':'badge-red'}`}>
                      {b.available_copies} left
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
