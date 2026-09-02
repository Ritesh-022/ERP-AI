import StudentSidebar from '../../components/StudentSidebar'
import '../../styles/pages/dashboard.css'
import { Users } from 'lucide-react'

const clubs = [
  { name: 'IEEE Student Chapter',  category: 'Technical',   members: 120, lead: 'Arjun Mehta',    tags: ['Electronics', 'Robotics', 'IoT'],         joined: true  },
  { name: 'Coding Club',           category: 'Technical',   members: 95,  lead: 'Sneha Patil',    tags: ['Competitive', 'Hackathon', 'DSA'],         joined: true  },
  { name: 'AI/ML Club',            category: 'Technical',   members: 78,  lead: 'Rohit Sharma',   tags: ['Machine Learning', 'Data Science'],        joined: false },
  { name: 'Photography Club',      category: 'Cultural',    members: 60,  lead: 'Priya Desai',    tags: ['Events', 'Media'],                         joined: false },
  { name: 'NSS',                   category: 'Social',      members: 200, lead: 'Dr. Ravi Kumar',  tags: ['Community', 'Volunteering'],               joined: false },
  { name: 'Entrepreneurship Cell', category: 'Professional',members: 55,  lead: 'Nisha Gupta',    tags: ['Startup', 'Innovation', 'Business'],       joined: false },
  { name: 'Literary Club',         category: 'Cultural',    members: 45,  lead: 'Aditya Singh',   tags: ['Reading', 'Writing', 'Debate'],            joined: false },
  { name: 'Sports Committee',      category: 'Sports',      members: 150, lead: 'Coach Prakash',  tags: ['Cricket', 'Football', 'Badminton'],        joined: false },
]

const catColors = {
  Technical: 'badge-blue', Cultural: 'badge-purple',
  Social: 'badge-green', Professional: 'badge-yellow', Sports: 'badge-red',
}

export default function StudentClubs() {
  const myClubs = clubs.filter(c => c.joined)

  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Clubs & Organizations</h1>
          <p>Explore and join campus clubs</p>
        </div>

        {myClubs.length > 0 && (
          <div className="dashboard-section">
            <h2>My Clubs</h2>
            <div className="card-grid">
              {myClubs.map((c, i) => (
                <div key={i} className="card" style={{ borderLeft: '4px solid var(--primary-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <div style={{ padding: '0.5rem', background: 'var(--light-bg)', borderRadius: '0.5rem' }}>
                      <Users size={20} color="var(--primary-color)" />
                    </div>
                    <span className="badge badge-green">Member</span>
                  </div>
                  <p style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{c.name}</p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>Lead: {c.lead} · {c.members} members</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {c.tags.map(t => <span key={t} className="badge badge-gray">{t}</span>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="dashboard-section">
          <h2>All Clubs</h2>
          <div className="card-grid">
            {clubs.filter(c => !c.joined).map((c, i) => (
              <div key={i} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span className={`badge ${catColors[c.category] || 'badge-gray'}`}>{c.category}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Users size={12} /> {c.members}
                  </span>
                </div>
                <p style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{c.name}</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>Lead: {c.lead}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
                  {c.tags.map(t => <span key={t} className="badge badge-gray">{t}</span>)}
                </div>
                <button className="btn btn-primary btn-sm" style={{ width: '100%' }}>Join Club</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
