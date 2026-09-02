import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { GraduationCap } from 'lucide-react'


export default function ERPLogin() {
  const navigate = useNavigate()
  const [selectedRole, setSelectedRole] = useState('student')

  const handleContinue = () => {
    const loginPaths = {
      student: '/login/student',
      faculty: '/login/faculty',
      admin: '/login/admin'
    }
    navigate(loginPaths[selectedRole])
  }

  return (
    <div className="erp-login-page">
      <div className="erp-login-container">
        <div className="erp-login-header">
          <div className="erp-logo"><GraduationCap size={40} /></div>
          <h1>CampusVerse ERP</h1>
          <p>Select your role to continue</p>
        </div>

        <div className="role-selection">
          <div className="role-selector">
            <label htmlFor="role-select" className="role-label">Select your role:</label>
            <select
              id="role-select"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="role-dropdown"
            >
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="role-description">
            {selectedRole === 'student' && (
              <p>Access your dashboard to track attendance, view timetables, and connect with campus opportunities.</p>
            )}
            {selectedRole === 'faculty' && (
              <p>Manage your classes, track student attendance, and oversee research projects.</p>
            )}
            {selectedRole === 'admin' && (
              <p>Monitor campus operations, manage resources, and access comprehensive analytics.</p>
            )}
          </div>

          <button className="btn btn-primary btn-continue" onClick={handleContinue}>
            Continue
          </button>

          <button className="btn btn-secondary btn-back" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}
