import StudentSidebar from '../../components/StudentSidebar'
import '../../styles/pages/dashboard.css'

const attendanceData = [
  { subject: 'Data Structures & Algorithms', code: '18CS42', faculty: 'Dr. Ramesh Kumar', total: 48, attended: 42, percentage: 88 },
  { subject: 'Database Management Systems', code: '18CS43', faculty: 'Prof. Sunita Rao',  total: 52, attended: 47, percentage: 90 },
  { subject: 'Operating Systems',           code: '18CS44', faculty: 'Dr. Anand Sharma',  total: 50, attended: 37, percentage: 74 },
  { subject: 'Computer Networks',           code: '18CS45', faculty: 'Prof. Meena Iyer',  total: 46, attended: 40, percentage: 87 },
  { subject: 'Artificial Intelligence',     code: '18CS46', faculty: 'Dr. Priya Nair',    total: 44, attended: 40, percentage: 91 },
  { subject: 'Web Technology',              code: '18CS47', faculty: 'Prof. Kiran Patil',  total: 40, attended: 29, percentage: 73 },
]

function getColor(pct) {
  if (pct >= 85) return 'success'
  if (pct >= 75) return 'warning'
  return 'danger'
}

function getBadge(pct) {
  if (pct >= 75) return <span className="badge badge-green">Safe</span>
  return <span className="badge badge-red">Short</span>
}

export default function StudentAttendance() {
  const overall = Math.round(attendanceData.reduce((s, r) => s + r.percentage, 0) / attendanceData.length)
  const short = attendanceData.filter(r => r.percentage < 75)

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>My Attendance</h1>
          <p>Semester VI — 2025–26</p>
        </div>

        <div className="stats-grid" style={{ marginBottom: '2rem' }}>
          {[
            { label: 'Overall Attendance', value: `${overall}%`, color: overall >= 75 ? '#10b981' : '#ef4444' },
            { label: 'Total Classes',      value: attendanceData.reduce((s, r) => s + r.total, 0),     color: '#6366f1' },
            { label: 'Classes Attended',   value: attendanceData.reduce((s, r) => s + r.attended, 0), color: '#8b5cf6' },
            { label: 'Subjects Short',     value: short.length,                                        color: short.length > 0 ? '#ef4444' : '#10b981' },
          ].map((s, i) => (
            <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{s.label}</p>
              <p style={{ fontSize: '2rem', fontWeight: 700, color: s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="dashboard-section">
          <h2>Subject-wise Attendance</h2>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Code</th>
                  <th>Faculty</th>
                  <th>Attended / Total</th>
                  <th>Percentage</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendanceData.map((row, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{row.subject}</td>
                    <td><span className="badge badge-blue">{row.code}</span></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{row.faculty}</td>
                    <td>{row.attended} / {row.total}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="progress-bar" style={{ width: 120 }}>
                          <div className={`progress-fill ${getColor(row.percentage)}`} style={{ width: `${row.percentage}%` }} />
                        </div>
                        <span style={{ fontWeight: 600, color: row.percentage < 75 ? 'var(--danger-color)' : 'var(--success-color)' }}>
                          {row.percentage}%
                        </span>
                      </div>
                    </td>
                    <td>{getBadge(row.percentage)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {short.length > 0 && (
          <div className="dashboard-section" style={{ borderLeft: '4px solid var(--danger-color)' }}>
            <h2 style={{ color: 'var(--danger-color)' }}>⚠️ Shortage Warning</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              You are below 75% in the following subjects. Attend all remaining classes to avoid detention.
            </p>
            {short.map((s, i) => {
              const needed = Math.ceil((0.75 * s.total - s.attended) / 0.25)
              return (
                <div key={i} className="card" style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontWeight: 600 }}>{s.subject}</p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{s.attended}/{s.total} classes attended</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ color: 'var(--danger-color)', fontWeight: 700, fontSize: '1.25rem' }}>{s.percentage}%</p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Need {needed} more class{needed !== 1 ? 'es' : ''}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
