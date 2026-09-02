import AdminSidebar from '../../components/AdminSidebar'
import OccupancyCard from '../../components/OccupancyCard'
import { Building2, BookOpen, Users } from 'lucide-react'
import '../../styles/pages/dashboard.css'

export default function AdminCampusOccupancy() {
  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <h1>Campus Occupancy Monitoring</h1>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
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
      </div>
    </div>
  )
}
