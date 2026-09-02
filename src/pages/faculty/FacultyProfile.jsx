import FacultySidebar from '../../components/FacultySidebar'
import '../../styles/pages/dashboard.css'
import { useAuth } from '../../context/AuthContext'
import { User, Mail, Phone, BookOpen, Microscope } from 'lucide-react'

export default function FacultyProfile() {
  const { user } = useAuth()

  const profile = {
    name:        'Dr. Priya Nair',
    empId:       'FAC2019IS042',
    email:       user?.email || 'priya.nair@campusverse.edu',
    phone:       '+91 94400 12345',
    department:  'Information Science & Engineering',
    designation: 'Associate Professor',
    experience:  '9 years',
    education:   'Ph.D. in Machine Learning, IISc Bangalore',
    specialization: 'Artificial Intelligence, Deep Learning, NLP',
    courses:     ['Artificial Intelligence (18CS46)', 'Web Technology (18CS47)', 'Data Analytics (18IS51)'],
  }

  return (
    <div className="dashboard">
      <FacultySidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>My Profile</h1>
          <p>Personal and academic information</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ width: 90, height: 90, borderRadius: '50%', background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={40} color="white" />
            </div>
            <h2 style={{ marginBottom: '0.25rem' }}>{profile.name}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>{profile.designation}</p>
            <span className="badge badge-purple">{profile.empId}</span>
            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', textAlign: 'left' }}>
              {[
                { icon: Mail,  v: profile.email },
                { icon: Phone, v: profile.phone },
              ].map(({ icon: Icon, v }, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  <Icon size={15} color="var(--primary-color)" />{v}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Professional Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { label: 'Department',      value: profile.department     },
                  { label: 'Designation',     value: profile.designation    },
                  { label: 'Experience',      value: profile.experience     },
                  { label: 'Education',       value: profile.education      },
                  { label: 'Specialization',  value: profile.specialization },
                ].map(({ label, value }, i) => (
                  <div key={i} style={{ padding: '0.75rem', background: 'var(--light-bg)', borderRadius: '0.5rem', gridColumn: i === 4 ? '1 / -1' : 'auto' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{label}</p>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <BookOpen size={18} color="var(--primary-color)" />
                <h3>Courses Handling</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {profile.courses.map((c, i) => (
                  <div key={i} style={{ padding: '0.75rem', background: 'var(--light-bg)', borderRadius: '0.5rem', fontWeight: 500 }}>{c}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
