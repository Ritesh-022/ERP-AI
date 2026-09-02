import StudentSidebar from '../../components/StudentSidebar'
import '../../styles/pages/dashboard.css'
import { BookOpen, MapPin } from 'lucide-react'

const borrowedBooks = [
  { id: 'LB2341', title: 'Introduction to Algorithms', author: 'Cormen et al.', due: '2026-09-10', status: 'Borrowed' },
  { id: 'LB1892', title: 'Database System Concepts',   author: 'Silberschatz',  due: '2026-09-05', status: 'Overdue'  },
]

const recommended = [
  { title: 'Operating System Concepts', author: 'Silberschatz', available: true  },
  { title: 'Computer Networks',         author: 'Tanenbaum',    available: true  },
  { title: 'Clean Code',                author: 'Robert Martin', available: false },
  { title: 'Deep Learning',             author: 'Goodfellow',   available: true  },
]

const floorStatus = [
  { floor: 'Ground Floor', total: 80,  occupied: 54 },
  { floor: 'First Floor',  total: 100, occupied: 38 },
  { floor: 'Second Floor', total: 60,  occupied: 29 },
]

export default function StudentLibrary() {
  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Library</h1>
          <p>Books, seat availability and your borrowing history</p>
        </div>

        <div className="stats-grid" style={{ marginBottom: '2rem' }}>
          {floorStatus.map((f, i) => {
            const pct = Math.round((f.occupied / f.total) * 100)
            return (
              <div key={i} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MapPin size={16} color="var(--primary-color)" />
                    <span style={{ fontWeight: 600 }}>{f.floor}</span>
                  </div>
                  <span className={`badge ${pct > 80 ? 'badge-red' : pct > 60 ? 'badge-yellow' : 'badge-green'}`}>{pct}% full</span>
                </div>
                <div className="progress-bar">
                  <div className={`progress-fill ${pct > 80 ? 'danger' : pct > 60 ? 'warning' : ''}`} style={{ width: `${pct}%` }} />
                </div>
                <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  {f.total - f.occupied} seats available of {f.total}
                </p>
              </div>
            )
          })}
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>My Borrowed Books</h2>
            <span className="badge badge-blue">{borrowedBooks.length} books</span>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Book ID</th><th>Title</th><th>Author</th><th>Due Date</th><th>Status</th></tr>
              </thead>
              <tbody>
                {borrowedBooks.map((b, i) => (
                  <tr key={i}>
                    <td><span className="badge badge-gray">{b.id}</span></td>
                    <td style={{ fontWeight: 500 }}>{b.title}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{b.author}</td>
                    <td>{b.due}</td>
                    <td>
                      <span className={`badge ${b.status === 'Overdue' ? 'badge-red' : 'badge-green'}`}>{b.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard-section">
          <h2>Recommended Books</h2>
          <div className="card-grid">
            {recommended.map((b, i) => (
              <div key={i} className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ padding: '0.75rem', background: 'var(--light-bg)', borderRadius: '0.5rem' }}>
                  <BookOpen size={24} color="var(--primary-color)" />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{b.title}</p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{b.author}</p>
                  <span className={`badge ${b.available ? 'badge-green' : 'badge-red'}`}>
                    {b.available ? 'Available' : 'Checked Out'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
