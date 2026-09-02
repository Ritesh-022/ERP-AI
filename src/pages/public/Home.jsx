import { useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import { BookOpen, Bot, Map, BarChart3, GraduationCap, Users, Settings } from 'lucide-react'


export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="home-page">
      <Navbar showERPButton={true} />

      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">CampusVerse University</h1>
          <p className="hero-subtitle">Your Digital Campus Ecosystem</p>
          
          <div className="hero-description">
            <p>Experience the future of campus management with CampusVerse AI+</p>
            <p>Unified campus data. Intelligent insights. Real-time campus intelligence.</p>
          </div>

          <div className="hero-buttons">
            <button className="btn btn-primary" onClick={() => navigate('/erp')}>
              Access ERP Portal
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/about')}>
              Learn More
            </button>
          </div>
        </div>
      </section>

      <section className="features-section">
        <h2>Why CampusVerse?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon"><BookOpen size={28} /></div>
            <h3>Smart Campus</h3>
            <p>Real-time occupancy monitoring for classrooms, library, and canteens</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><Bot size={28} /></div>
            <h3>AI-Powered</h3>
            <p>Ask Genie anything about campus and get instant insights</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><Map size={28} /></div>
            <h3>Digital Twin</h3>
            <p>Visualize campus resources in real-time</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><BarChart3 size={28} /></div>
            <h3>Analytics</h3>
            <p>Data-driven campus insights and utilization analytics</p>
          </div>
        </div>
      </section>

      <section className="portal-types">
        <h2>Three Portals, One Ecosystem</h2>
        <div className="portals-grid">
          <div className="portal-box student">
            <h3><GraduationCap size={18} style={{verticalAlign:'middle',marginRight:'0.4rem'}}/>Student Portal</h3>
            <p>Track attendance, view timetables, find study spaces, and connect with campus opportunities</p>
          </div>
          <div className="portal-box faculty">
            <h3><Users size={18} style={{verticalAlign:'middle',marginRight:'0.4rem'}}/>Faculty Portal</h3>
            <p>Manage classes, track attendance, oversee research, and collaborate with students</p>
          </div>
          <div className="portal-box admin">
            <h3><Settings size={18} style={{verticalAlign:'middle',marginRight:'0.4rem'}}/>Admin Portal</h3>
            <p>Monitor campus occupancy, manage resources, and make data-driven decisions</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to experience CampusVerse?</h2>
        <p>Sign in to access your personalized dashboard</p>
        <button className="btn btn-primary btn-large" onClick={() => navigate('/erp')}>
          Go to ERP Login
        </button>
      </section>

      <footer className="footer">
        <p>&copy; 2026 CampusVerse University. All rights reserved.</p>
      </footer>
    </div>
  )
}
