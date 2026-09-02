import StudentSidebar from '../../components/StudentSidebar'
import '../../styles/pages/dashboard.css'

export default function StudentProfile() {
  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <h1>My Profile</h1>
        <p>Student profile page - Coming soon</p>
      </div>
    </div>
  )
}
