import { Users, BookOpen, Building2 } from 'lucide-react'
import AdminSidebar from '../../components/AdminSidebar'
import StatCard from '../../components/StatCard'
import OccupancyCard from '../../components/OccupancyCard'
import '../../styles/pages/admin-dashboard.css'

export default function AdminDashboard() {
  return (
    <div className="dashboard">
      <AdminSidebar />
      
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Campus Overview 🏫</h1>
          <p>Real-time campus intelligence and monitoring</p>
        </div>

        {/* Campus Stats */}
        <div className="stats-grid">
          <StatCard
            icon={Users}
            label="Students"
            value="4,000"
            color="blue"
          />
          <StatCard
            icon={BookOpen}
            label="Faculty"
            value="330"
            color="green"
          />
          <StatCard
            icon={Building2}
            label="Classrooms"
            value="30"
            color="purple"
          />
          <StatCard
            icon={Building2}
            label="Departments"
            value="6"
            color="orange"
          />
        </div>

        {/* Live Campus Monitoring */}
        <section className="dashboard-section">
          <h2>Live Campus Monitoring</h2>
          <div className="occupancy-grid">
            <OccupancyCard
              title="Classrooms"
              icon={Building2}
              occupied={21}
              total={30}
              color="blue"
            />
            <OccupancyCard
              title="Library"
              icon={BookOpen}
              occupied={154}
              total={240}
              color="green"
            />
            <OccupancyCard
              title="Canteen"
              icon={Users}
              occupied={247}
              total={320}
              color="orange"
            />
          </div>
        </section>

        {/* Department Utilization */}
        <section className="dashboard-section">
          <h2>Department Utilization</h2>
          <div className="department-chart">
            <div className="dept-bar">
              <span className="dept-name">Information Science</span>
              <div className="bar-container">
                <div className="bar-fill" style={{ width: '82%' }}>82%</div>
              </div>
            </div>
            <div className="dept-bar">
              <span className="dept-name">Computer Science</span>
              <div className="bar-container">
                <div className="bar-fill" style={{ width: '76%' }}>76%</div>
              </div>
            </div>
            <div className="dept-bar">
              <span className="dept-name">Electronics</span>
              <div className="bar-container">
                <div className="bar-fill" style={{ width: '69%' }}>69%</div>
              </div>
            </div>
            <div className="dept-bar">
              <span className="dept-name">Electrical</span>
              <div className="bar-container">
                <div className="bar-fill" style={{ width: '61%' }}>61%</div>
              </div>
            </div>
            <div className="dept-bar">
              <span className="dept-name">Mechanical</span>
              <div className="bar-container">
                <div className="bar-fill" style={{ width: '58%' }}>58%</div>
              </div>
            </div>
            <div className="dept-bar">
              <span className="dept-name">Civil</span>
              <div className="bar-container">
                <div className="bar-fill" style={{ width: '52%' }}>52%</div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="dashboard-section">
          <h2>Management Tools</h2>
          <div className="quick-actions">
            <button className="action-btn">Manage Students</button>
            <button className="action-btn">Manage Faculty</button>
            <button className="action-btn">View Reports</button>
            <button className="action-btn">System Settings</button>
          </div>
        </section>
      </div>
    </div>
  )
}
