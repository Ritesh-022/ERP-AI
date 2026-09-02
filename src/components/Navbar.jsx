import { useNavigate } from 'react-router-dom'
import { Menu, X, GraduationCap } from 'lucide-react'
import { useState } from 'react'


export default function Navbar({ showERPButton = true }) {
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand" onClick={() => navigate('/')}>
          <div className="brand-icon"><GraduationCap size={22} /></div>
          <span className="brand-name">CampusVerse</span>
        </div>

        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <div className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <a href="/" className="nav-link">Home</a>
          <a href="/about" className="nav-link">About</a>
          <a href="/academics" className="nav-link">Academics</a>
          <a href="#" className="nav-link">Admissions</a>
          <a href="#" className="nav-link">Research</a>
        </div>

        {showERPButton && (
          <button
            className="erp-button"
            onClick={() => navigate('/erp')}
          >
            ERP LOGIN ▼
          </button>
        )}
      </div>
    </nav>
  )
}
