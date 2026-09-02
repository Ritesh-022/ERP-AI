import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import '../../styles/pages/auth.css'

export default function StudentLogin() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email,    setEmail]    = useState('student@campusverse.edu')
  const [password, setPassword] = useState('student123')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api.login(email, password, 'student')
      login(data.role, data.email, data.name, data.id)
      navigate('/student/dashboard')
    } catch {
      setError('Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="login-logo">🎓</div>
          <h1>Student Login</h1>
          <p>CampusVerse Student Portal</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="student@campusverse.edu" required />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input type="password" id="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password" required />
          </div>
          {error && <p style={{ color: 'var(--danger-color)', fontSize: '0.875rem', marginTop: '-0.5rem' }}>{error}</p>}
          <div style={{ background: 'var(--light-bg)', borderRadius: '0.5rem', padding: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Demo: <strong>student@campusverse.edu</strong> / <strong>student123</strong>
          </div>
          <button type="submit" className="btn btn-primary btn-login" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="login-footer">
          <button className="link-btn" onClick={() => navigate('/erp')}>Change Role</button>
          <button className="link-btn" onClick={() => navigate('/')}>Back to Home</button>
        </div>
      </div>
    </div>
  )
}
