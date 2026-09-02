import FacultySidebar from '../../components/FacultySidebar'
import '../../styles/pages/dashboard.css'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'

const courses = [
  {
    name: 'Database Management Systems', code: '18CS43', section: 'IS-A',
    outcomes: [
      { co: 'CO1', desc: 'Design relational database schemas',    ia1: true,  ia2: false, asgn: true  },
      { co: 'CO2', desc: 'Write complex SQL and PL/SQL queries',  ia1: true,  ia2: true,  asgn: true  },
      { co: 'CO3', desc: 'Implement normalization up to BCNF',    ia1: false, ia2: true,  asgn: false },
      { co: 'CO4', desc: 'Apply transaction and concurrency ctrl',ia1: false, ia2: true,  asgn: true  },
    ],
    attainment: [
      { co: 'CO1', pct: 88 },
      { co: 'CO2', pct: 91 },
      { co: 'CO3', pct: 79 },
      { co: 'CO4', pct: 74 },
    ],
  },
]

const studentCO = [
  { id: 'ST001', name: 'Aarav Sharma',  co1: 88, co2: 94, co3: 81, co4: 79 },
  { id: 'ST002', name: 'Priya Mehta',   co1: 75, co2: 82, co3: 68, co4: 71 },
  { id: 'ST003', name: 'Rohit Kumar',   co1: 62, co2: 71, co3: 55, co4: 60 },
  { id: 'ST004', name: 'Sneha Patil',   co1: 95, co2: 97, co3: 90, co4: 88 },
  { id: 'ST005', name: 'Arjun Nair',    co1: 55, co2: 58, co3: 49, co4: 52 },
]

function coCell(val) {
  return <span className={`badge ${val >= 75 ? 'badge-green' : val >= 60 ? 'badge-yellow' : 'badge-red'}`}>{val}%</span>
}

export default function FacultyCourseOutcomes() {
  const course = courses[0]
  const radarData = course.attainment.map(a => ({ subject: a.co, Attainment: a.pct }))

  return (
    <div className="dashboard">
      <FacultySidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Course Outcome Management</h1>
          <p>Define COs, map assessments, and track attainment</p>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>{course.name}</h2>
            <span className="badge badge-blue">{course.section}</span>
          </div>

          <h3 style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontWeight: 500 }}>CO–Assessment Mapping</h3>
          <div className="table-wrapper" style={{ marginBottom: '2rem' }}>
            <table className="data-table">
              <thead>
                <tr><th>CO</th><th>Description</th><th>IA-1</th><th>IA-2</th><th>Assignment</th><th>Attainment</th></tr>
              </thead>
              <tbody>
                {course.outcomes.map((co, i) => {
                  const att = course.attainment.find(a => a.co === co.co)
                  return (
                    <tr key={i}>
                      <td><span className="badge badge-purple">{co.co}</span></td>
                      <td>{co.desc}</td>
                      <td style={{ textAlign: 'center' }}>{co.ia1   ? '✅' : '—'}</td>
                      <td style={{ textAlign: 'center' }}>{co.ia2   ? '✅' : '—'}</td>
                      <td style={{ textAlign: 'center' }}>{co.asgn  ? '✅' : '—'}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div className="progress-bar" style={{ width: 80 }}>
                            <div className={`progress-fill ${att.pct < 60 ? 'danger' : att.pct < 75 ? 'warning' : ''}`}
                              style={{ width: `${att.pct}%` }} />
                          </div>
                          <span style={{ fontWeight: 600 }}>{att.pct}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <h3 style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Student-level CO Attainment</h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Student</th><th>CO1</th><th>CO2</th><th>CO3</th><th>CO4</th></tr>
              </thead>
              <tbody>
                {studentCO.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td>{coCell(s.co1)}</td>
                    <td>{coCell(s.co2)}</td>
                    <td>{coCell(s.co3)}</td>
                    <td>{coCell(s.co4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard-section">
          <h2>CO Attainment Radar</h2>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <Radar name="Attainment" dataKey="Attainment" stroke="#6366f1" fill="#6366f1" fillOpacity={0.45} />
              <Tooltip formatter={v => `${v}%`} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
