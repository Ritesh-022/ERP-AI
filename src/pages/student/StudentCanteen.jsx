import StudentSidebar from '../../components/StudentSidebar'
import '../../styles/pages/dashboard.css'
import { UtensilsCrossed, Clock } from 'lucide-react'

const canteens = [
  { name: 'Main Canteen',   location: 'Block A Ground Floor', total: 300, occupied: 242, openTime: '07:30', closeTime: '20:00' },
  { name: 'Block B Café',   location: 'Block B First Floor',  total: 120, occupied: 48,  openTime: '08:00', closeTime: '18:00' },
  { name: 'Mini Canteen',   location: 'Library Block',        total: 80,  occupied: 71,  openTime: '09:00', closeTime: '17:00' },
  { name: 'Faculty Lounge', location: 'Admin Block',          total: 60,  occupied: 22,  openTime: '08:30', closeTime: '19:00' },
]

const menuItems = [
  { item: 'Masala Dosa',  category: 'Breakfast', price: '₹30', available: true  },
  { item: 'Idli Sambar',  category: 'Breakfast', price: '₹20', available: true  },
  { item: 'Veg Thali',    category: 'Lunch',     price: '₹60', available: true  },
  { item: 'Chicken Curry',category: 'Lunch',     price: '₹90', available: false },
  { item: 'Sandwiches',   category: 'Snacks',    price: '₹40', available: true  },
  { item: 'Tea / Coffee', category: 'Beverages', price: '₹15', available: true  },
]

function getCrowdLabel(pct) {
  if (pct < 40) return { label: 'Very Low',  cls: 'badge-green' }
  if (pct < 60) return { label: 'Moderate',  cls: 'badge-blue'  }
  if (pct < 80) return { label: 'Busy',      cls: 'badge-yellow'}
  return           { label: 'Very Crowded', cls: 'badge-red'   }
}

export default function StudentCanteen() {
  const sorted = [...canteens].sort((a, b) => (a.occupied / a.total) - (b.occupied / b.total))

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Canteen</h1>
          <p>Live seat availability across campus canteens</p>
        </div>

        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '0.5rem', padding: '1rem 1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.5rem' }}>💡</span>
          <span style={{ color: '#065f46', fontWeight: 500 }}>
            Least crowded right now: <strong>{sorted[0].name}</strong> — {Math.round((1 - sorted[0].occupied / sorted[0].total) * 100)}% seats free
          </span>
        </div>

        <div className="card-grid" style={{ marginBottom: '2rem' }}>
          {canteens.map((c, i) => {
            const pct = Math.round((c.occupied / c.total) * 100)
            const { label, cls } = getCrowdLabel(pct)
            return (
              <div key={i} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <div style={{ padding: '0.6rem', background: '#fff7ed', borderRadius: '0.5rem' }}>
                      <UtensilsCrossed size={20} color="#f59e0b" />
                    </div>
                    <div>
                      <p style={{ fontWeight: 700 }}>{c.name}</p>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{c.location}</p>
                    </div>
                  </div>
                  <span className={`badge ${cls}`}>{label}</span>
                </div>
                <div className="progress-bar" style={{ marginBottom: '0.5rem' }}>
                  <div className={`progress-fill ${pct > 80 ? 'danger' : pct > 60 ? 'warning' : ''}`} style={{ width: `${pct}%` }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <span>{c.total - c.occupied} seats free / {c.total}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={13} /> {c.openTime} – {c.closeTime}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        <div className="dashboard-section">
          <h2>Today's Menu — Main Canteen</h2>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Item</th><th>Category</th><th>Price</th><th>Status</th></tr>
              </thead>
              <tbody>
                {menuItems.map((m, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{m.item}</td>
                    <td><span className="badge badge-gray">{m.category}</span></td>
                    <td style={{ fontWeight: 600 }}>{m.price}</td>
                    <td>
                      <span className={`badge ${m.available ? 'badge-green' : 'badge-red'}`}>
                        {m.available ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
