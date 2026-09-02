import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, BookOpen, Building2, BarChart3 } from 'lucide-react'
import AdminSidebar from '../../components/AdminSidebar'
import StatCard from '../../components/StatCard'
import OccupancyCard from '../../components/OccupancyCard'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'
import '../../styles/pages/admin-dashboard.css'

export default function AdminDashboard() {
  const navigate  = useNavigate()
  const [summary,  setSummary]  = useState(null)
  const [occ,      setOcc]      = useState(null)
  const [depts,    setDepts]    = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.allSettled([
      api.getAnalyticsDashboard(),
      api.getOccupancy(),
      api.getDepartments(),
    ]).then(([sum, o, d]) => {
      if (sum.status === 'fulfilled') setSummary(sum.value)
      if (o.status   === 'fulfilled') setOcc(o.value)
      if (d.status   === 'fulfilled') setDepts(d.value)
    }).finally(() => setLoading(false))
  }, [])

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Campus Overview 🏫</h1>
          <p>Real-time campus intelligence · Data from CSV</p>
        </div>

        <div className="stats-grid">
          <StatCard icon={Users}    label="Students"    value={loading ? '…' : summary?.total_students?.toLocaleString() || '—'} color="blue"/>
          <StatCard icon={BookOpen} label="Faculty"     value={loading ? '…' : summary?.total_faculty    || '—'} color="green"/>
          <StatCard icon={Building2}label="Classrooms"  value={loading ? '…' : summary?.total_classrooms || '—'} color="purple"/>
          <StatCard icon={BarChart3} label="Avg CGPA"   value={loading ? '…' : summary?.avg_cgpa         || '—'} color="orange"/>
        </div>

        {/* Live Occupancy */}
        {occ && (
          <section className="dashboard-section">
            <h2>Live Campus Monitoring</h2>
            <div className="occupancy-grid">
              <OccupancyCard title="Library"  icon={BookOpen}  occupied={occ.library.occupied}   total={occ.library.total}   color="green"/>
              <OccupancyCard title="Canteens" icon={Users}     occupied={occ.canteens.occupied}   total={occ.canteens.total}  color="orange"/>
              <OccupancyCard title="Free Classrooms" icon={Building2}
                occupied={occ.classrooms.total - occ.classrooms.free}
                total={occ.classrooms.total} color="blue"/>
            </div>
          </section>
        )}

        {/* Department utilization */}
        {depts.length > 0 && (
          <section className="dashboard-section">
            <h2>Department Overview</h2>
            <div className="department-chart">
              {depts.map((d, i) => {
                const pct = d.total_students && d.department_capacity
                  ? Math.round((parseInt(d.total_students) / parseInt(d.department_capacity)) * 100)
                  : Math.floor(50 + i * 5)
                return (
                  <div key={i} className="dept-bar">
                    <span className="dept-name">{d.short_name || d.department_code}</span>
                    <div className="bar-container">
                      <div className="bar-fill" style={{ width:`${pct}%` }}>{pct}%</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Quick Actions */}
        <section className="dashboard-section">
          <h2>Management Tools</h2>
          <div className="quick-actions">
            <button className="action-btn" onClick={() => navigate('/admin/students')}>Manage Students</button>
            <button className="action-btn" onClick={() => navigate('/admin/faculty')}>Manage Faculty</button>
            <button className="action-btn" onClick={() => navigate('/admin/campus-occupancy')}>Update Occupancy</button>
            <button className="action-btn" onClick={() => navigate('/admin/notifications')}>Send Announcement</button>
          </div>
        </section>
      </div>
    </div>
  )
}
