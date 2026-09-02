import FacultySidebar from '../../components/FacultySidebar'
import '../../styles/pages/dashboard.css'
import { Microscope, ExternalLink, Users } from 'lucide-react'

const projects = [
  {
    title: 'AI-based Early Detection of Crop Diseases',
    domain: 'Artificial Intelligence',
    status: 'Active',
    funding: '₹8,50,000',
    fundingBody: 'DST–SERB',
    students: ['Aarav Sharma', 'Priya Mehta', 'Rohit Kumar'],
    publications: 2,
    startDate: '2025-01-10',
  },
  {
    title: 'Blockchain-based Certificate Verification System',
    domain: 'Blockchain',
    status: 'Active',
    funding: '₹5,00,000',
    fundingBody: 'VTU Research Cell',
    students: ['Sneha Patil', 'Arjun Nair'],
    publications: 1,
    startDate: '2025-03-15',
  },
  {
    title: 'Smart Campus IoT Framework',
    domain: 'IoT',
    status: 'Completed',
    funding: '₹3,20,000',
    fundingBody: 'Internal Fund',
    students: ['Divya Rao', 'Kiran Iyer'],
    publications: 3,
    startDate: '2024-06-01',
  },
]

const papers = [
  { title: 'Deep Learning for Crop Disease Classification', journal: 'IEEE Transactions on AgriTech', year: 2026, status: 'Published', doi: '10.xxxx' },
  { title: 'Blockchain Certificate Immutability Analysis',  journal: 'Springer CCIS',                year: 2025, status: 'Published', doi: '10.xxxx' },
  { title: 'Smart Campus Architecture using MQTT',         journal: 'Elsevier IoT Journal',          year: 2025, status: 'Published', doi: '10.xxxx' },
  { title: 'Multi-modal Crop Stress Detection',            journal: 'Nature Scientific Reports',     year: 2026, status: 'Under Review', doi: null   },
]

export default function FacultyResearch() {
  return (
    <div className="dashboard">
      <FacultySidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Research</h1>
          <p>Projects, publications and student collaborations</p>
        </div>

        <div className="stats-grid" style={{ marginBottom: '2rem' }}>
          {[
            { label: 'Active Projects',  value: projects.filter(p => p.status === 'Active').length,    color: '#6366f1' },
            { label: 'Publications',     value: papers.length,                                          color: '#10b981' },
            { label: 'Students Guided',  value: [...new Set(projects.flatMap(p => p.students))].length, color: '#8b5cf6' },
            { label: 'Total Funding',    value: '₹16.7L',                                               color: '#f59e0b' },
          ].map((s, i) => (
            <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{s.label}</p>
              <p style={{ fontSize: '1.75rem', fontWeight: 700, color: s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="dashboard-section">
          <h2>Research Projects</h2>
          <div className="card-grid">
            {projects.map((p, i) => (
              <div key={i} className="card" style={{ borderLeft: `4px solid ${p.status === 'Active' ? 'var(--success-color)' : 'var(--text-secondary)'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div style={{ padding: '0.5rem', background: 'var(--light-bg)', borderRadius: '0.5rem' }}>
                    <Microscope size={18} color="var(--primary-color)" />
                  </div>
                  <span className={`badge ${p.status === 'Active' ? 'badge-green' : 'badge-gray'}`}>{p.status}</span>
                </div>
                <p style={{ fontWeight: 700, marginBottom: '0.5rem', lineHeight: 1.4 }}>{p.title}</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                  Domain: {p.domain} · {p.fundingBody}
                </p>
                <p style={{ color: 'var(--success-color)', fontWeight: 600, marginBottom: '0.75rem' }}>{p.funding}</p>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                  {p.students.map(s => <span key={s} className="badge badge-blue" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Users size={10} />{s}</span>)}
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{p.publications} publication{p.publications !== 1 ? 's' : ''}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-section">
          <h2>Publications</h2>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Title</th><th>Journal</th><th>Year</th><th>Status</th><th>DOI</th></tr>
              </thead>
              <tbody>
                {papers.map((p, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500, maxWidth: 260 }}>{p.title}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{p.journal}</td>
                    <td>{p.year}</td>
                    <td><span className={`badge ${p.status === 'Published' ? 'badge-green' : 'badge-yellow'}`}>{p.status}</span></td>
                    <td>
                      {p.doi
                        ? <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--primary-color)', cursor: 'pointer', fontSize: '0.85rem' }}>
                            <ExternalLink size={13} /> {p.doi}
                          </span>
                        : <span style={{ color: 'var(--text-secondary)' }}>—</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
