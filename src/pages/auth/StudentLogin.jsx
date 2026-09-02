import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import '../../styles/pages/auth.css'

const DEPTS = ['IS','CS','EC','EE','ME','CI']

export default function StudentLogin() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [usn,   setUsn]   = useState('')
  const [dept,  setDept]  = useState('')
  const [dob,   setDob]   = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    if (!usn.trim())  return setError('USN / Student ID is required')
    if (!dob.trim())  return setError('Date of birth is required')

    setLoading(true)
    try {
      const data = await api.post('/auth/login', {
        role: 'student',
        usn:  usn.trim().toUpperCase(),
        department_code: dept || undefined,
        date_of_birth:   dob,
      })
      login(data.role, data.email, data.name, data.id)
      navigate('/student/dashboard')
    } catch (e) {
      setError(e.message || 'Login failed. Check USN and date of birth.')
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

          {/* USN */}
          <div className="form-group">
            <label htmlFor="usn">USN / Student ID</label>
            <input
              id="usn"
              type="text"
              value={usn}
              onChange={e => setUsn(e.target.value)}
              placeholder="e.g. 1DS22IS001"
              autoComplete="username"
              required
            />
          </div>

          {/* Department (optional) */}
          <div className="form-group">
            <label htmlFor="dept">
              Department <span style={{ color:'var(--text-secondary)', fontWeight:400 }}>(optional — for extra verification)</span>
            </label>
            <select
              id="dept"
              value={dept}
              onChange={e => setDept(e.target.value)}
            >
              <option value="">— Select department —</option>
              {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {/* Date of Birth */}
          <div className="form-group">
            <label htmlFor="dob">Date of Birth</label>
            <input
              id="dob"
              type="date"
              value={dob}
              onChange={e => setDob(e.target.value)}
              required
            />
            <p style={{ fontSize:'0.78rem', color:'var(--text-secondary)', marginTop:'0.25rem' }}>
              Enter your date of birth as registered in the system.
            </p>
          </div>

          {error && (
            <div style={{ background:'#fee2e2', border:'1px solid #fca5a5', borderRadius:'0.4rem',
                          padding:'0.65rem 0.85rem', color:'#991b1b', fontSize:'0.875rem' }}>
              {error}
            </div>
          )}

          {/* Demo hint */}
          <div style={{ background:'var(--light-bg)', borderRadius:'0.5rem', padding:'0.75rem',
                        fontSize:'0.8rem', color:'var(--text-secondary)', lineHeight:1.6 }}>
            <strong>Demo:</strong> USN <code>1DS22IS001</code> · DOB <code>any date for the demo student</code><br/>
            Hint: check <em>student_row.csv</em> — <code>date_of_birth</code> column.
          </div>

          <button type="submit" className="btn btn-primary btn-login" disabled={loading}>
            {loading ? 'Verifying…' : 'Sign In'}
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
