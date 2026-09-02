import StudentSidebar from '../../components/StudentSidebar'
import '../../styles/pages/dashboard.css'

export default function StudentAttendance() {
  return (
    <div className="dashboard">
      <StudentSidebar />
      <div className="dashboard-content">
        <h1>My Attendance</h1>
        <p>Attendance tracking page - Coming soon</p>
      </div>
    </div>
  )
}
