import StudentSidebar from '../../components/StudentSidebar'
import '../../styles/pages/dashboard.css'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'

const coData = [
  {
    subject: 'Data Structures & Algorithms',
    code: '18CS42',
    outcomes: [
      { co: 'CO1', desc: 'Understand fundamental data structures', attainment: 82 },
      { co: 'CO2', desc: 'Apply algorithms to solve problems',    attainment: 76 },
      { co: 'CO3', desc: 'Analyze algorithm complexity',          attainment: 71 },
    ],
  },
  {
    subject: 'Database Management Systems',
    code: '18CS43',
    outcomes: [
      { co: 'CO1', desc: 'Design relational schemas',            attainment: 88 },
      { co: 'CO2', desc: 'Write complex SQL queries',            attainment: 91 },
      { co: 'CO3', desc: 'Implement normalization techniques',   attainment: 79 },
    ],
  },
  {
    subject: 'Operating Systems',
    code: '18CS44',
    outcomes: [
      { co: 'CO1', desc: 'Understand OS process management',     attainment: 68 },
      { co: 'CO2', desc: 'Apply memory management concepts',     attainment: 72 },
      { co: 'CO3', desc: 'Analyze scheduling algorithms',        attainment: 65 },
    ],
  },
]

function attainBadge(val) {
  if (val >= 80) return <span className="badge badge-green">{val}%</span>
  if (val >= 60) return <span className="badge badge-yellow">{val}%</span>
  return <span className="badge badge-red">{val}%</span>
}

export default function StudentCourseOutcomes() {
  const radarData = coData[0].outcomes.map(o => ({ subject: o.co, A: o.attainment }))

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Course Outcomes</h1>
          <p>Your CO attainment levels across all subjects</p>
        </div>

        {coData.map((course, ci) => (
          <div className="dashboard-section" key={ci}>
            <div className="section-header">
              <h2>{course.subject}</h2>
              <span className="badge badge-blue">{course.code}</span>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>CO</th>
                    <th>Description</th>
                    <th>Attainment</th>
                    <th>Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {course.outcomes.map((co, i) => (
                    <tr key={i}>
                      <td><span className="badge badge-purple">{co.co}</span></td>
                      <td>{co.desc}</td>
                      <td>{attainBadge(co.attainment)}</td>
                      <td style={{ minWidth: 180 }}>
                        <div className="progress-bar">
                          <div
                            className={`progress-fill ${co.attainment < 60 ? 'danger' : co.attainment < 80 ? 'warning' : ''}`}
                            style={{ width: `${co.attainment}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

        <div className="dashboard-section">
          <h2>CO Attainment Radar — Data Structures</h2>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <Radar name="Attainment" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
              <Tooltip formatter={(v) => `${v}%`} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
