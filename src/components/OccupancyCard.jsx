import '../styles/occupancy-card.css'

export default function OccupancyCard({ title, icon: Icon, occupied, total, color = 'blue' }) {
  const percentage = Math.round((occupied / total) * 100)
  
  return (
    <div className={`occupancy-card occupancy-${color}`}>
      <div className="occupancy-header">
        <Icon size={28} />
        <h3>{title}</h3>
      </div>
      
      <div className="occupancy-stats">
        <div className="occupancy-number">
          {occupied} / {total}
        </div>
        <div className="occupancy-percentage">{percentage}%</div>
      </div>

      <div className="occupancy-bar">
        <div className="occupancy-fill" style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  )
}
