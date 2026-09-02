import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import '../../styles/pages/auth.css'

export default function FacultyLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = (e) => {
    e.preventDefault()
    localStorage.setItem('userRole', 'faculty')
    localStorage.setItem('userEmail', email)
    navigate('/faculty/dashboard')
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="login-logo">👨‍🏫</div>
          <h1>Faculty Login</h1>
          <p>CampusVerse Faculty Portal</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="faculty@university.edu"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-login">
            Sign In
          </button>
        </form>

        <div className="login-footer">
          <button className="link-btn" onClick={() => navigate('/erp')}>
            Change Role
          </button>
          <button className="link-btn" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}
