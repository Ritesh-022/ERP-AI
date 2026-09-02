import { useState, useEffect } from 'react'
import { CVSidebar } from './GenieChat'
import api from '../../api/client'


import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from 'recharts'
import { AlertTriangle, TrendingUp, Clock, BookOpen } from 'lucide-react'

const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6','#14b8a6']

const HOURLY = [
  { time:'08:00', classrooms:40, library:20, canteen:15 },
  { time:'09:00', classrooms:85, library:40, canteen:30 },
  { time:'10:00', classrooms:90, library:55, canteen:25 },
  { time:'11:00', classrooms:88, library:60, canteen:35 },
  { time:'12:00', classrooms:50, library:65, canteen:90 },
  { time:'13:00', classrooms:45, library:70, canteen:95 },
  { time:'14:00', classrooms:80, library:75, canteen:60 },
  { time:'15:00', classrooms:82, library:70, canteen:40 },
  { time:'16:00', classrooms:75, library:65, canteen:35 },
  { time:'17:00', classrooms:40, library:55, canteen:50 },
  { time:'18:00', classrooms:15, library:40, canteen:55 },
  { time:'19:00', classrooms:5,  library:25, canteen:30 },
]

const DEPT_ATT = [
  { dept:'IS', avg:87 }, { dept:'CS', avg:83 }, { dept:'EC', avg:79 },
  { dept:'EE', avg:81 }, { dept:'ME', avg:76 }, { dept:'CI', avg:74 },
]

const CGPA_DIST = [
  { range:'9-10', count:120 }, { range:'8-9', count:280 },
  { range:'7-8', count:350 }, { range:'6-7', count:180 },
  { range:'<6',  count:70  },
]

const CLUB_DIST = [
  { name:'Technical', value:293 }, { name:'Cultural', value:105 },
  { name:'Sports',    value:150 }, { name:'Social',   value:200 },
  { name:'Professional', value:55 },
]

export default function CampusAnalytics() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getAnalyticsDashboard()
      .then(setSummary)
      .catch(() => setSummary({
        total_students:4000, total_faculty:144, total_courses:42,
        total_classrooms:30, avg_attendance:83.2, avg_cgpa:8.3, free_classrooms:9,
      }))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="dashboard">
      <CVSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Campus Analytics</h1>
          <p>Data-driven insights across all campus dimensions</p>
        </div>

        {/* Key metrics */}
        {summary && (
          <div className="cv-metric-row">
            {[
              { label:'Total Students',   value:summary.total_students.toLocaleString() },
              { label:'Total Faculty',    value:summary.total_faculty  },
              { label:'Avg Attendance',   value:`${summary.avg_attendance}%` },
              { label:'Avg CGPA',         value:summary.avg_cgpa       },
              { label:'Free Classrooms',  value:summary.free_classrooms },
              { label:'Total Courses',    value:summary.total_courses   },
            ].map((m,i) => (
              <div key={i} className="cv-metric">
                <div className="value" style={{ color: COLORS[i] }}>{m.value}</div>
                <div className="label">{m.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Hourly occupancy trend */}
        <div className="dashboard-section">
          <h2>Hourly Occupancy Trend (Today)</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={HOURLY} margin={{ top:5, right:20, left:0, bottom:5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
              <XAxis dataKey="time" tick={{ fontSize:11 }}/>
              <YAxis domain={[0,100]} tickFormatter={v=>`${v}%`}/>
              <Tooltip formatter={v=>`${v}%`}/>
              <Legend/>
              <Line type="monotone" dataKey="classrooms" stroke="#6366f1" strokeWidth={2} dot={false} name="Classrooms"/>
              <Line type="monotone" dataKey="library"    stroke="#10b981" strokeWidth={2} dot={false} name="Library"/>
              <Line type="monotone" dataKey="canteen"    stroke="#f59e0b" strokeWidth={2} dot={false} name="Canteen"/>
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem' }}>
          {/* Department-wise attendance */}
          <div className="dashboard-section">
            <h2>Attendance by Department</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={DEPT_ATT} margin={{ top:5, right:10, left:0, bottom:5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
                <XAxis dataKey="dept"/>
                <YAxis domain={[60,100]} tickFormatter={v=>`${v}%`}/>
                <Tooltip formatter={v=>`${v}%`}/>
                <Bar dataKey="avg" fill="#6366f1" radius={[4,4,0,0]} name="Avg Attendance"/>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* CGPA distribution */}
          <div className="dashboard-section">
            <h2>CGPA Distribution</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={CGPA_DIST} margin={{ top:5, right:10, left:0, bottom:5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
                <XAxis dataKey="range"/>
                <YAxis/>
                <Tooltip/>
                <Bar dataKey="count" fill="#10b981" radius={[4,4,0,0]} name="Students"/>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Club membership distribution */}
          <div className="dashboard-section">
            <h2>Club Membership Distribution</h2>
            <div style={{ display:'flex', alignItems:'center', gap:'1.5rem', flexWrap:'wrap' }}>
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={CLUB_DIST} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                    dataKey="value" paddingAngle={3}>
                    {CLUB_DIST.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                  </Pie>
                  <Tooltip/>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
                {CLUB_DIST.map((c,i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:'0.5rem', fontSize:'0.85rem' }}>
                    <div style={{ width:12, height:12, borderRadius:'50%', background:COLORS[i%COLORS.length], flexShrink:0 }}/>
                    <span style={{ color:'var(--text-secondary)' }}>{c.name}</span>
                    <span style={{ fontWeight:600, marginLeft:'auto' }}>{c.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick insights */}
          <div className="dashboard-section">
            <h2>AI Insights</h2>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
              {[
                { Icon: AlertTriangle, color:'#fef3c7', border:'#fde68a', iconColor:'#92400e', text:'74 students across departments have attendance below 75%. Immediate intervention recommended.' },
                { Icon: TrendingUp,    color:'#d1fae5', border:'#6ee7b7', iconColor:'#065f46', text:'IS department has the highest avg attendance (87%). CS close behind at 83%.' },
                { Icon: Clock,         color:'#ede9fe', border:'#c4b5fd', iconColor:'#4c1d95', text:'Canteen peak load occurs 12:00–14:00. Consider staggered lunch breaks for sections.' },
                { Icon: BookOpen,      color:'#dbeafe', border:'#93c5fd', iconColor:'#1e40af', text:'Library utilization peaks on Wednesdays. Consider extending hours on that day.' },
              ].map((ins,i) => (
                <div key={i} style={{ padding:'0.85rem', background:ins.color, border:`1px solid ${ins.border}`, borderRadius:'0.5rem', display:'flex', gap:'0.6rem', alignItems:'flex-start' }}>
                  <ins.Icon size={16} color={ins.iconColor} style={{flexShrink:0,marginTop:2}}/>
                  <p style={{ fontSize:'0.875rem', lineHeight:1.5 }}>{ins.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
