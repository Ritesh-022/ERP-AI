import { Users, BookOpen, TrendingUp } from 'lucide-react'
import FacultySidebar from '../../components/FacultySidebar'
import StatCard from '../../components/StatCard'
import '../../styles/pages/dashboard.css'

export default function FacultyDashboard() {
  const facultyName = localStorage.getItem('userEmail')?.split('@')[0] || 'Professor'

  return (
    <div className="dashboard">
      <FacultySidebar />
      
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Good Morning, Prof. {facultyName} 👋</h1>
          <p>Your teaching dashboard</p>
        </div>

        {/* Stats Section */}
        <div className="stats-grid">
          <StatCard
            icon={BookOpen}
            label="Today's Classes"
            value="4"
            color="blue"
          />
          <StatCard
            icon={Users}
            label="Total Students"
            value="186"
            color="green"
          />
          <StatCard
            icon={TrendingUp}
            label="Average Attendance"
            value="89%"
            color="purple"
          />
          <StatCard
            icon={BookOpen}
            label="Research Projects"
            value="6"
            color="orange"
          />
        </div>

        {/* Today's Classes */}
        <section className="dashboard-section">
          <h2>Today's Classes</h2>
          <div className="classes-list">
            <div className="class-item">
              <div className="class-time">09:00</div>
              <div className="class-details">
                <h4>DBMS</h4>
                <p>IS-A | Room IS201 | 58/60 Present</p>
              </div>
              <div className="class-attendance">97%</div>
            </div>
            <div className="class-item">
              <div className="class-time">11:00</div>
              <div className="class-details">
                <h4>Data Analytics</h4>
                <p>IS-B | Room IS102 | 52/60 Present</p>
              </div>
              <div className="class-attendance">87%</div>
            </div>
            <div className="class-item">
              <div className="class-time">14:00</div>
              <div className="class-details">
                <h4>Web Technology</h4>
                <p>IS-C | Room IS301 | 55/58 Present</p>
              </div>
              <div className="class-attendance">95%</div>
            </div>
            <div className="class-item">
              <div className="class-time">16:00</div>
              <div className="class-details">
                <h4>AI/ML Lab</h4>
                <p>IS-D | Lab L405 | 45/50 Present</p>
              </div>
              <div className="class-attendance">90%</div>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="dashboard-section">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <button className="action-btn">Mark Attendance</button>
            <button className="action-btn">View Students</button>
            <button className="action-btn">Grade Assignment</button>
            <button className="action-btn">Research Updates</button>
          </div>
        </section>
      </div>
    </div>
  )
}
