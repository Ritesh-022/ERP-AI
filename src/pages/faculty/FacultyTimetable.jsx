import FacultySidebar from '../../components/FacultySidebar'
import '../../styles/pages/dashboard.css'

const days  = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const slots = ['09:00–10:00', '10:00–11:00', '11:00–12:00', '14:00–15:00', '15:00–16:00', '16:00–17:00']

const schedule = {
  Monday:    ['DBMS IS-A / IS201', 'FREE', 'AI IS-B / IS301', 'FREE', 'WT IS-C / IS102', 'FREE'],
  Tuesday:   ['FREE', 'DSA IS-D / IS401', 'FREE', 'DBMS IS-B / IS202', 'FREE', 'FREE'],
  Wednesday: ['AI IS-A / IS301', 'FREE', 'DBMS IS-C / IS201', 'FREE', 'FREE', 'FREE'],
  Thursday:  ['FREE', 'WT IS-A / IS102', 'FREE', 'DSA IS-B / IS401', 'DBMS IS-D / IS203', 'FREE'],
  Friday:    ['DBMS IS-A / IS201', 'AI IS-C / IS301', 'FREE', 'FREE', 'WT IS-D / IS102', 'FREE'],
  Saturday:  ['FREE', 'FREE', 'DSA IS-A / IS401', 'FREE', 'FREE', 'FREE'],
}

const subjectColors = { DBMS: '#6366f1', AI: '#8b5cf6', WT: '#10b981', DSA: '#f59e0b', FREE: null }

export default function FacultyTimetable() {
  return (
    <div className="dashboard">
      <FacultySidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>My Timetable</h1>
          <p>Weekly teaching schedule</p>
        </div>

        <div className="dashboard-section" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
            <thead>
              <tr>
                <th style={{ padding: '0.75rem', background: 'var(--light-bg)', textAlign: 'left', minWidth: 140 }}>Time</th>
                {days.map(d => (
                  <th key={d} style={{ padding: '0.75rem', textAlign: 'center', background: 'var(--light-bg)', color: 'var(--text-secondary)', fontWeight: 600 }}>{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slots.map((slot, si) => (
                <tr key={si}>
                  <td style={{ padding: '0.6rem 0.75rem', fontWeight: 600, color: 'var(--primary-color)', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>{slot}</td>
                  {days.map(day => {
                    const cell  = schedule[day][si]
                    const parts = cell.split(' ')
                    const sub   = parts[0]
                    const color = subjectColors[sub]
                    const isFree = sub === 'FREE'
                    return (
                      <td key={day} style={{ padding: '0.4rem', textAlign: 'center' }}>
                        {isFree
                          ? <div style={{ padding: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>—</div>
                          : <div style={{ padding: '0.5rem', borderRadius: '0.4rem', background: `${color}18`, border: `1px solid ${color}44`, fontSize: '0.8rem' }}>
                              <div style={{ fontWeight: 700, color }}>{sub}</div>
                              <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{parts.slice(1).join(' ')}</div>
                            </div>
                        }
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
