import { useEffect, useState } from 'react'
import StudentSidebar from '../../components/StudentSidebar'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import { User, Mail, Phone, MapPin, BookOpen, Calendar, Hash, Award } from 'lucide-react'

export default function StudentProfile() {
  const { user } = useAuth()
  const [profile, setProfile]   = useState(null)
  const [marks,   setMarks]     = useState([])
  const [loading, setLoading]   = useState(true)
  const [error,   setError]     = useState(null)

  useEffect(() => {
    if (!user?.id) return
    setLoading(true)
    Promise.all([
      api.get(`/students/${user.id}/profile`),
      api.get(`/marks/student/${user.id}`),
    ])
      .then(([prof, mrks]) => {
        setProfile(prof)
        setMarks(mrks)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [user?.id])

  if (loading) return (
    <div className="dashboard"><StudentSidebar />
      <div className="dashboard-content"><p style={{ padding: '2rem' }}>Loading profile...</p></div>
    </div>
  )
  if (error) return (
    <div className="dashboard"><StudentSidebar />
      <div className="dashboard-content"><p style={{ padding: '2rem', color: 'red' }}>Error: {error}</p></div>
    </div>
  )
  if (!profile) return null

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>My Profile</h1>
          <p>Personal and academic information</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
          {/* Left card */}
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ width: 90, height: 90, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={40} color="white" />
            </div>
            <h2 style={{ marginBottom: '0.25rem' }}>{profile.full_name}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{profile.student_id}</p>
            <span className="badge badge-blue">{profile.department_code}</span>

            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', textAlign: 'left' }}>
              {[
                { icon: Mail,     v: profile.email },
                { icon: Phone,    v: profile.phone_number || profile.phone || '—' },
                { icon: MapPin,   v: profile.address || profile.city || '—' },
                { icon: Calendar, v: profile.date_of_birth || '—' },
                { icon: Hash,     v: `Sem ${profile.semester} | Sec ${profile.section}` },
              ].map(({ icon: Icon, v }, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  <Icon size={15} color="var(--primary-color)" />{v}
                </div>
              ))}
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Academic details */}
            <div className="card">
              <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Academic Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { label: 'Department',       value: profile.department_name || profile.department_code },
                  { label: 'Batch',            value: profile.batch || profile.admission_year || '—' },
                  { label: 'Semester',         value: `Sem ${profile.semester}` },
                  { label: 'Section',          value: profile.section },
                  { label: 'CGPA',             value: profile.cgpa || '—', highlight: true },
                  { label: 'Academic Status',  value: profile.academic_status || '—' },
                  { label: 'Attendance',       value: profile.attendance_pct != null ? `${profile.attendance_pct}%` : '—' },
                  { label: 'Books Borrowed',   value: profile.books_borrowed ?? '—' },
                ].map(({ label, value, highlight }, i) => (
                  <div key={i} style={{ padding: '0.75rem', background: 'var(--light-bg)', borderRadius: '0.5rem' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{label}</p>
                    <p style={{ fontWeight: 600, color: highlight ? 'var(--primary-color)' : 'var(--text-primary)', fontSize: highlight ? '1.25rem' : '0.95rem' }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Clubs */}
            {profile.clubs?.length > 0 && (
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <Award size={18} color="var(--primary-color)" />
                  <h3>Club Memberships</h3>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {profile.clubs.map((c, i) => (
                    <span key={i} className="badge badge-purple">{c.club_name} ({c.role})</span>
                  ))}
                </div>
              </div>
            )}

            {/* Marks */}
            {marks.length > 0 && (
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <BookOpen size={18} color="var(--primary-color)" />
                  <h3>Internal Assessment Marks</h3>
                </div>
                <table className="data-table">
                  <thead>
                    <tr><th>Course</th><th>IA1</th><th>IA2</th><th>Asgn</th><th>Total</th></tr>
                  </thead>
                  <tbody>
                    {marks.slice(0, 8).map((m, i) => (
                      <tr key={i}>
                        <td>{m.course_name} <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>({m.course_code})</span></td>
                        <td>{m.ia1}</td>
                        <td>{m.ia2}</td>
                        <td>{m.assignment}</td>
                        <td style={{ fontWeight: 600 }}>{m.total}/50</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
