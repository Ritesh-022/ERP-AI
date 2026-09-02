import StudentSidebar from '../../components/StudentSidebar'
import '../../styles/pages/dashboard.css'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const slots = ['09:00–10:00', '10:00–11:00', '11:00–12:00', '12:00–13:00', '14:00–15:00', '15:00–16:00', '16:00–17:00']

const timetable = {
  Monday:    ['DSA',  'DBMS', 'OS',   'LUNCH', 'CN',   'AI',   'FREE'],
  Tuesday:   ['DBMS', 'CN',   'WT',   'LUNCH', 'DSA',  'LAB',  'LAB'],
  Wednesday: ['AI',   'OS',   'DSA',  'LUNCH', 'DBMS', 'FREE', 'FREE'],
  Thursday:  ['CN',   'WT',   'DBMS', 'LUNCH', 'OS',   'AI',   'FREE'],
  Friday:    ['LAB',  'LAB',  'WT',   'LUNCH', 'CN',   'DSA',  'FREE'],
  Saturday:  ['OS',   'AI',   'FREE', 'LUNCH', 'FREE', 'FREE', 'FREE'],
}

const subjectColors = {
  DSA:   '#6366f1', DBMS:  '#10b981', OS:    '#f59e0b',
  CN:    '#3b82f6', AI:    '#8b5cf6', WT:    '#ef4444',
  LAB:   '#14b8a6', FREE:  '#e2e8f0', LUNCH: '#fef9c3',
}

const today = days[new Date().getDay() - 1] || 'Monday'

export default function StudentTimetable() {
  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Weekly Timetable</h1>
          <p>Semester VI — IS Section A</p>
        </div>

        <div className="dashboard-section" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
            <thead>
              <tr>
                <th style={{ padding: '0.75rem', background: 'var(--light-bg)', textAlign: 'left', minWidth: 130 }}>Time</th>
                {days.map(d => (
                  <th key={d} style={{
                    padding: '0.75rem', textAlign: 'center',
                    background: d === today ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'var(--light-bg)',
                    color: d === today ? 'white' : 'var(--text-secondary)',
                    borderRadius: d === today ? '0.5rem' : 0,
                    fontWeight: 600,
                  }}>{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slots.map((slot, si) => (
                <tr key={si}>
                  <td style={{ padding: '0.6rem 0.75rem', fontWeight: 600, color: 'var(--primary-color)', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>{slot}</td>
                  {days.map(day => {
                    const subject = timetable[day][si]
                    const color = subjectColors[subject] || '#e2e8f0'
                    const isLunch = subject === 'LUNCH'
                    const isFree  = subject === 'FREE'
                    return (
                      <td key={day} style={{ padding: '0.4rem', textAlign: 'center' }}>
                        <div style={{
                          padding: '0.5rem 0.25rem',
                          borderRadius: '0.4rem',
                          background: isFree ? '#f8fafc' : isLunch ? '#fef9c3' : `${color}22`,
                          color: isFree ? 'var(--text-secondary)' : isLunch ? '#92400e' : color,
                          fontWeight: isFree ? 400 : 600,
                          fontSize: '0.85rem',
                          border: `1px solid ${isFree ? 'var(--border-color)' : `${color}44`}`,
                        }}>
                          {subject}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="dashboard-section">
          <h2>Subject Legend</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {Object.entries(subjectColors).filter(([k]) => !['FREE', 'LUNCH'].includes(k)).map(([sub, color]) => (
              <div key={sub} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.85rem', borderRadius: '999px', background: `${color}22`, border: `1px solid ${color}44` }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: color }} />
                <span style={{ color, fontWeight: 600, fontSize: '0.85rem' }}>{sub}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
