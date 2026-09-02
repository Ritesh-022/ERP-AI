import { Calendar, BookOpen, Users, Home } from 'lucide-react'
import StudentSidebar from '../../components/StudentSidebar'
import StatCard from '../../components/StatCard'
import '../../styles/pages/dashboard.css'

export default function StudentDashboard() {
  const studentName = localStorage.getItem('userEmail')?.split('@')[0] || 'Ritesh'

  return (
    <div className="dashboard">
      <StudentSidebar />
      
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Good Morning, {studentName} 👋</h1>
          <p>Here's what's happening on campus today</p>
        </div>

        {/* Stats Section */}
        <div className="stats-grid">
          <StatCard
            icon={Home}
            label="Attendance"
            value="87%"
            color="blue"
          />
          <StatCard
            icon={BookOpen}
            label="Current CGPA"
            value="8.6"
            color="green"
          />
          <StatCard
            icon={Calendar}
            label="Today's Classes"
            value="4"
            color="purple"
          />
          <StatCard
            icon={BookOpen}
            label="Books Borrowed"
            value="2"
            color="orange"
          />
        </div>

        {/* Timetable Section */}
        <section className="dashboard-section">
          <h2>Today's Timetable</h2>
          <div className="timetable">
            <div className="timetable-item">
              <span className="time">09:00</span>
              <span className="course">DBMS</span>
              <span className="room">Room IS201</span>
            </div>
            <div className="timetable-item">
              <span className="time">11:00</span>
              <span className="course">DAA</span>
              <span className="room">Room IS102</span>
            </div>
            <div className="timetable-item">
              <span className="time">14:00</span>
              <span className="course">Web Technology</span>
              <span className="room">Room IS301</span>
            </div>
            <div className="timetable-item">
              <span className="time">16:00</span>
              <span className="course">AI/ML Lab</span>
              <span className="room">Lab L405</span>
            </div>
          </div>
        </section>

        {/* Campus Live Section */}
        <section className="dashboard-section">
          <h2>Campus Live</h2>
          <div className="campus-live-grid">
            <div className="live-card">
              <div className="live-icon">📚</div>
              <div className="live-info">
                <p className="live-name">Library</p>
                <p className="live-status">64% occupied</p>
              </div>
            </div>
            <div className="live-card">
              <div className="live-icon">🍴</div>
              <div className="live-info">
                <p className="live-name">Canteen</p>
                <p className="live-status">73% occupied</p>
              </div>
            </div>
            <div className="live-card">
              <div className="live-icon">🏫</div>
              <div className="live-info">
                <p className="live-name">Classrooms</p>
                <p className="live-status">68% occupied</p>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="dashboard-section">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <button className="action-btn">Find Study Space</button>
            <button className="action-btn">View Clubs</button>
            <button className="action-btn">Explore Events</button>
            <button className="action-btn">Check Library Availability</button>
          </div>
        </section>
      </div>
    </div>
  )
}
