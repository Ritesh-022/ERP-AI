import StudentSidebar from '../../components/StudentSidebar'
import '../../styles/pages/dashboard.css'
import { Calendar, MapPin, Clock } from 'lucide-react'

const events = [
  { title: 'National Hackathon 2026',       date: '2026-09-10', time: '09:00',  venue: 'Seminar Hall A',   organizer: 'Coding Club',   category: 'Technical',  registered: true  },
  { title: 'AI Workshop — LLMs & Agents',   date: '2026-09-05', time: '10:30',  venue: 'Auditorium',       organizer: 'AI/ML Club',    category: 'Workshop',   registered: true  },
  { title: 'Cultural Night 2026',           date: '2026-09-20', time: '17:00',  venue: 'Open Air Theatre', organizer: 'Cultural Comm.',category: 'Cultural',   registered: false },
  { title: 'IEEE Tech Fest',                date: '2026-09-15', time: '09:00',  venue: 'Block B Hall',     organizer: 'IEEE Chapter',  category: 'Technical',  registered: false },
  { title: 'Industry Connect — TCS Visit',  date: '2026-09-12', time: '11:00',  venue: 'Conference Room',  organizer: 'Placement Cell',category: 'Placement',  registered: false },
  { title: 'Blood Donation Camp',           date: '2026-09-08', time: '08:00',  venue: 'Main Lawn',        organizer: 'NSS',           category: 'Social',     registered: false },
]

const catColors = {
  Technical: 'badge-blue', Workshop: 'badge-purple', Cultural: 'badge-yellow',
  Placement: 'badge-green', Social: 'badge-red',
}

export default function StudentEvents() {
  const today = new Date().toISOString().split('T')[0]
  const upcoming = events.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date))
  const past     = events.filter(e => e.date < today)

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Campus Events</h1>
          <p>Workshops, fests, and campus activities</p>
        </div>

        <div className="dashboard-section">
          <h2>Upcoming Events</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {upcoming.map((e, i) => (
              <div key={i} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ padding: '0.75rem', background: 'var(--light-bg)', borderRadius: '0.5rem', minWidth: 48, textAlign: 'center' }}>
                    <Calendar size={22} color="var(--primary-color)" />
                  </div>
                  <div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                      <p style={{ fontWeight: 700, fontSize: '1rem' }}>{e.title}</p>
                      <span className={`badge ${catColors[e.category] || 'badge-gray'}`}>{e.category}</span>
                      {e.registered && <span className="badge badge-green">Registered</span>}
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.85rem', flexWrap: 'wrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Calendar size={13} />{e.date}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Clock size={13} />{e.time}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><MapPin size={13} />{e.venue}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>By {e.organizer}</p>
                  </div>
                </div>
                {!e.registered && (
                  <button className="btn btn-primary btn-sm">Register</button>
                )}
              </div>
            ))}
          </div>
        </div>

        {past.length > 0 && (
          <div className="dashboard-section">
            <h2>Past Events</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {past.map((e, i) => (
                <div key={i} style={{ padding: '1rem', background: 'var(--light-bg)', borderRadius: '0.5rem', opacity: 0.7, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 500 }}>{e.title}</span>
                  <span className="badge badge-gray">{e.date}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
