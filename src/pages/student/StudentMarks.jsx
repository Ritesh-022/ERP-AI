import StudentSidebar from '../../components/StudentSidebar'
import '../../styles/pages/dashboard.css'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const marksData = [
  { subject: 'Data Structures & Algorithms', code: '18CS42', ia1: 18, ia2: 19, assignment: 9,  maxIA: 20, maxAssign: 10 },
  { subject: 'Database Management Systems',  code: '18CS43', ia1: 16, ia2: 18, assignment: 10, maxIA: 20, maxAssign: 10 },
  { subject: 'Operating Systems',            code: '18CS44', ia1: 14, ia2: 15, assignment: 8,  maxIA: 20, maxAssign: 10 },
  { subject: 'Computer Networks',            code: '18CS45', ia1: 17, ia2: 16, assignment: 9,  maxIA: 20, maxAssign: 10 },
  { subject: 'Artificial Intelligence',      code: '18CS46', ia1: 19, ia2: 20, assignment: 10, maxIA: 20, maxAssign: 10 },
  { subject: 'Web Technology',               code: '18CS47', ia1: 13, ia2: 14, assignment: 7,  maxIA: 20, maxAssign: 10 },
]

const chartData = marksData.map(r => ({
  name: r.code,
  IA1: r.ia1,
  IA2: r.ia2,
  Assignment: r.assignment,
}))

function getGrade(total, max) {
  const pct = (total / max) * 100
  if (pct >= 90) return { g: 'O',  cls: 'badge-green' }
  if (pct >= 80) return { g: 'A+', cls: 'badge-green' }
  if (pct >= 70) return { g: 'A',  cls: 'badge-blue' }
  if (pct >= 60) return { g: 'B+', cls: 'badge-blue' }
  if (pct >= 50) return { g: 'B',  cls: 'badge-yellow' }
  return { g: 'C', cls: 'badge-red' }
}

export default function StudentMarks() {
  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>My Marks</h1>
          <p>Semester VI — Internal Assessment Records</p>
        </div>

        <div className="dashboard-section">
          <h2>Internal Assessment Marks</h2>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Code</th>
                  <th>IA-1 (/20)</th>
                  <th>IA-2 (/20)</th>
                  <th>Assignment (/10)</th>
                  <th>Total (/50)</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {marksData.map((row, i) => {
                  const total = row.ia1 + row.ia2 + row.assignment
                  const { g, cls } = getGrade(total, 50)
                  return (
                    <tr key={i}>
                      <td style={{ fontWeight: 500 }}>{row.subject}</td>
                      <td><span className="badge badge-blue">{row.code}</span></td>
                      <td style={{ color: row.ia1 < 10 ? 'var(--danger-color)' : 'inherit', fontWeight: 600 }}>{row.ia1}</td>
                      <td style={{ color: row.ia2 < 10 ? 'var(--danger-color)' : 'inherit', fontWeight: 600 }}>{row.ia2}</td>
                      <td style={{ fontWeight: 600 }}>{row.assignment}</td>
                      <td style={{ fontWeight: 700 }}>{total}</td>
                      <td><span className={`badge ${cls}`}>{g}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard-section">
          <h2>Marks Overview</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 20]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="IA1"        fill="#6366f1" radius={[4,4,0,0]} />
              <Bar dataKey="IA2"        fill="#8b5cf6" radius={[4,4,0,0]} />
              <Bar dataKey="Assignment" fill="#10b981" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
