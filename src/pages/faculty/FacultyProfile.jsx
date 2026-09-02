import { useEffect, useState } from 'react'
import FacultySidebar from '../../components/FacultySidebar'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import { User, Mail, Phone, BookOpen, Microscope, Hash, Briefcase } from 'lucide-react'

export default function FacultyProfile() {
  const { user } = useAuth()
  const [profile,  setProfile]  = useState(null)
  const [courses,  setCourses]  = useState([])
  const [research, setResearch] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  useEffect(() => {
    if (!user?.id) return
    setLoading(true)
    Promise.all([
      api.get(`/faculty/${user.id}`),
      api.get(`/courses?`),
      api.get(`/research?faculty_id=${user.id}`),
    ])
      .then(([fac, allCourses, res]) => {
        setProfile(fac)
        // filter courses taught by this faculty
        const myCourses = (allCourses || []).filter(c => c.faculty_id === user.id)
        setCourses(myCourses)
        setResearch((res?.items || res || []).slice(0, 5))
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [user?.id])

  if (loading) return (
    <div className="dashboard"><FacultySidebar />
      <div className="dashboard-content"><p style={{ padding: '2rem' }}>Loading profile...</p></div>
    </div>
  )
  if (error) return (
    <div className="dashboard"><FacultySidebar />
      <div className="dashboard-content"><p style={{ padding: '2rem', color: 'red' }}>Error: {error}</p></div>
    </div>
  )
  if (!profile) return null

  return (
    <div className="dashboard">
      <FacultySidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>My Profile</h1>
          <p>Personal and academic information</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.5rem' }}>
          {/* Left card */}
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ width: 90, height: 90, borderRadius: '50%', background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={40} color="white" />
            </div>
            <h2 style={{ marginBottom: '0.25rem' }}>{profile.full_name}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>{profile.designation}</p>
            <span className="badge badge-purple">{profile.faculty_id}</span>

            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', textAlign: 'left' }}>
              {[
                { icon: Mail,  v: profile.email },
                { icon: Phone, v: profile.phone_number || profile.phone || '—' },
                { icon: Hash,  v: profile.department_code },
              ].map(({ icon: Icon, v }, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  <Icon size={15} color="var(--primary-color)" />{v}
                </div>
              ))}
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Professional details */}
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Professional Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { label: 'Department',       value: profile.department_name || profile.department_code },
                  { label: 'Designation',      value: profile.designation || '—' },
                  { label: 'Experience',        value: profile.experience || profile.years_of_experience ? `${profile.experience || profile.years_of_experience} yrs` : '—' },
                  { label: 'Date of Joining',  value: profile.date_of_joining || profile.joining_date || '—' },
                  { label: 'Qualification',    value: profile.qualification || profile.education || '—' },
                  { label: 'Specialization',   value: profile.specialization || profile.research_area || '—' },
                ].map(({ label, value }, i) => (
                  <div key={i} style={{ padding: '0.75rem', background: 'var(--light-bg)', borderRadius: '0.5rem', gridColumn: i >= 4 ? '1 / -1' : 'auto' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{label}</p>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Courses */}
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <BookOpen size={18} color="var(--primary-color)" />
                <h3>Courses Handling</h3>
              </div>
              {courses.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {courses.map((c, i) => (
                    <div key={i} style={{ padding: '0.75rem', background: 'var(--light-bg)', borderRadius: '0.5rem', fontWeight: 500 }}>
                      {c.course_name} <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>({c.course_code}) — Sem {c.semester}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-secondary)' }}>No courses found for your faculty ID.</p>
              )}
            </div>

            {/* Research */}
            {research.length > 0 && (
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <Microscope size={18} color="var(--primary-color)" />
                  <h3>Research Projects</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {research.map((r, i) => (
                    <div key={i} style={{ padding: '0.75rem', background: 'var(--light-bg)', borderRadius: '0.5rem' }}>
                      <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{r.project_title || r.title || r.research_title || '—'}</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{r.status || ''}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
