import StudentSidebar from '../../components/StudentSidebar'
import '../../styles/pages/dashboard.css'
import { useAuth } from '../../context/AuthContext'
import { User, Mail, Phone, MapPin, BookOpen, Calendar } from 'lucide-react'

export default function StudentProfile() {
  const { user } = useAuth()

  const profile = {
    name:       'Ritesh Kumar',
    usn:        '1IS22CS045',
    email:      user?.email || 'ritesh.kumar@campusverse.edu',
    phone:      '+91 98765 43210',
    department: 'Information Science & Engineering',
    semester:   'VI',
    section:    'A',
    batch:      '2022–2026',
    dob:        '15 March 2004',
    address:    'Bangalore, Karnataka',
    cgpa:       '8.6',
    backlogs:   0,
  }

  const academics = [
    { sem: 'I',   sgpa: '8.2', status: 'Passed' },
    { sem: 'II',  sgpa: '8.5', status: 'Passed' },
    { sem: 'III', sgpa: '8.1', status: 'Passed' },
    { sem: 'IV',  sgpa: '8.8', status: 'Passed' },
    { sem: 'V',   sgpa: '9.0', status: 'Passed' },
  ]

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>My Profile</h1>
          <p>Personal and academic information</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ width: 90, height: 90, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={40} color="white" />
            </div>
            <h2 style={{ marginBottom: '0.25rem' }}>{profile.name}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{profile.usn}</p>
            <span className="badge badge-blue">{profile.department.split('&')[0].trim()}</span>
            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', textAlign: 'left' }}>
              {[
                { icon: Mail,    v: profile.email    },
                { icon: Phone,   v: profile.phone    },
                { icon: MapPin,  v: profile.address  },
                { icon: Calendar,v: profile.dob      },
              ].map(({ icon: Icon, v }, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  <Icon size={15} color="var(--primary-color)" />{v}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card">
              <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Academic Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { label: 'Department',  value: profile.department },
                  { label: 'Batch',       value: profile.batch       },
                  { label: 'Semester',    value: `Sem ${profile.semester}` },
                  { label: 'Section',     value: profile.section     },
                  { label: 'CGPA',        value: profile.cgpa, highlight: true },
                  { label: 'Backlogs',    value: profile.backlogs    },
                ].map(({ label, value, highlight }, i) => (
                  <div key={i} style={{ padding: '0.75rem', background: 'var(--light-bg)', borderRadius: '0.5rem' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{label}</p>
                    <p style={{ fontWeight: 600, color: highlight ? 'var(--primary-color)' : 'var(--text-primary)', fontSize: highlight ? '1.25rem' : '0.95rem' }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <BookOpen size={18} color="var(--primary-color)" />
                <h3>Semester-wise Performance</h3>
              </div>
              <table className="data-table">
                <thead>
                  <tr><th>Semester</th><th>SGPA</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {academics.map((a, i) => (
                    <tr key={i}>
                      <td>Semester {a.sem}</td>
                      <td style={{ fontWeight: 600 }}>{a.sgpa}</td>
                      <td><span className="badge badge-green">{a.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
