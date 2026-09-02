import { useEffect, useState } from 'react'
import FacultySidebar from '../../components/FacultySidebar'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import { BookOpen, Users, BarChart2 } from 'lucide-react'

export default function FacultyClasses() {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selected, setSelected] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [attLoading, setAttLoading] = useState(false)

  useEffect(() => {
    if (!user?.id) return
    api.get(`/courses?faculty_id=${user.id}`)
      .then(data => setCourses(data?.items || data || []))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [user?.id])

  function loadAttendance(course_code) {
    if (selected === course_code) { setSelected(null); setAttendance([]); return }
    setSelected(course_code)
    setAttLoading(true)
    api.get(`/attendance/course/${course_code}`)
      .then(data => {
        // aggregate per student
        const map = {}
        ;(data?.items || data || []).forEach(a => {
          const sid = a.student_id
          if (!map[sid]) map[sid] = { student_id: sid, total: 0, present: 0 }
          map[sid].total++
          if (a.status?.toLowerCase() === 'present') map[sid].present++
        })
        const rows = Object.values(map).map(s => ({
          ...s,
          pct: s.total ? Math.round(s.present / s.total * 100) : 0
        })).sort((a, b) => a.pct - b.pct)
        setAttendance(rows)
      })
      .catch(() => setAttendance([]))
      .finally(() => setAttLoading(false))
  }

  if (loading) return (
    <div className="dashboard"><FacultySidebar />
      <div className="dashboard-content"><p style={{ padding: '2rem' }}>Loading classes...</p></div>
    </div>
  )

  if (error) return (
    <div className="dashboard"><FacultySidebar />
      <div className="dashboard-content"><p style={{ padding: '2rem', color: 'red' }}>Error: {error}</p></div>
    </div>
  )

  return (
    <div className="dashboard">
      <FacultySidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>My Classes</h1>
          <p>Courses you are handling this semester</p>
        </div>

        {courses.length === 0 ? (
          <div className="card"><p style={{ color: 'var(--text-secondary)' }}>No classes found for your faculty ID.</p></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {courses.map((c, i) => (
              <div key={i} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: 40, height: 40, borderRadius: '0.5rem', background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <BookOpen size={18} color="white" />
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: '1rem' }}>{c.course_name}</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {c.course_code} &nbsp;|&nbsp; Sem {c.semester} &nbsp;|&nbsp; Sec {c.section} &nbsp;|&nbsp; {c.department_code}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{ background: 'var(--light-bg)', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Users size={13} /> {c.student_count ?? '—'} students
                    </span>
                    <button
                      onClick={() => loadAttendance(c.course_code)}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.35rem 0.9rem', borderRadius: '0.4rem', border: '1px solid var(--primary-color)', background: selected === c.course_code ? 'var(--primary-color)' : 'transparent', color: selected === c.course_code ? 'white' : 'var(--primary-color)', cursor: 'pointer', fontSize: '0.82rem' }}
                    >
                      <BarChart2 size={13} /> Attendance
                    </button>
                  </div>
                </div>

                {selected === c.course_code && (
                  <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                    {attLoading ? (
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Loading attendance...</p>
                    ) : attendance.length === 0 ? (
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No attendance records found.</p>
                    ) : (
                      <>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                          Showing {attendance.length} students &nbsp;|&nbsp;
                          <span style={{ color: '#ef4444' }}>{attendance.filter(s => s.pct < 75).length} below 75%</span>
                        </p>
                        <div style={{ maxHeight: 260, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          {attendance.map((s, j) => (
                            <div key={j} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.4rem 0.75rem', background: 'var(--light-bg)', borderRadius: '0.4rem', fontSize: '0.85rem' }}>
                              <span style={{ fontWeight: 500 }}>{s.student_id}</span>
                              <span style={{ color: 'var(--text-secondary)' }}>{s.present}/{s.total} classes</span>
                              <span style={{ fontWeight: 700, color: s.pct < 75 ? '#ef4444' : '#22c55e' }}>{s.pct}%</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
