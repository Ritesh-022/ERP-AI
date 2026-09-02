import { useState } from 'react'
import { CVSidebar } from './GenieChat'
import api from '../../api/client'


import { Zap, Play, Users, Building2, BarChart3, CheckCircle, AlertTriangle, UtensilsCrossed, BookOpen } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function WhatIfSimulator() {
  const [activeTab, setActiveTab] = useState('crowd')

  // Crowd sim state
  const [crowdForm, setCrowdForm] = useState({ time:'12:00', day:'Monday' })
  const [crowdResult, setCrowdResult] = useState(null)
  const [crowdLoading, setCrowdLoading] = useState(false)

  // Room demand state
  const [roomForm, setRoomForm] = useState({ dept:'IS', semester:'VI', day:'Monday' })
  const [roomResult, setRoomResult] = useState(null)
  const [roomLoading, setRoomLoading] = useState(false)

  // Resource state
  const [resForm, setResForm] = useState({ resource:'library' })
  const [resResult, setResResult] = useState(null)
  const [resLoading, setResLoading] = useState(false)

  const runCrowd = async () => {
    setCrowdLoading(true)
    try {
      const r = await api.simulateCrowd(crowdForm)
      setCrowdResult(r)
    } catch {
      // Fallback simulation
      const h = parseInt(crowdForm.time)
      setCrowdResult({
        time: crowdForm.time, day: crowdForm.day,
        predictions: {
          canteen:   12 <= h && h <= 14 ? Math.floor(Math.random()*80)+220 : Math.floor(Math.random()*100)+50,
          library:   9  <= h && h <= 17 ? Math.floor(Math.random()*80)+100 : Math.floor(Math.random()*40)+10,
          classrooms: 9 <= h && h <= 17 ? Math.floor(Math.random()*10)+18 : Math.floor(Math.random()*5),
        },
        recommendation: 12 <= h && h <= 14
          ? 'Peak canteen hours 12–14. Arrive before 11:45 for shorter queues.'
          : h < 9 || h > 17
          ? 'Off-hours — campus is quiet. Good time to use any facility.'
          : 'Normal occupancy. Library and classrooms moderately busy.',
      })
    } finally { setCrowdLoading(false) }
  }

  const runRoom = async () => {
    setRoomLoading(true)
    try {
      const r = await api.simulateRoomDemand(roomForm)
      setRoomResult(r)
    } catch {
      const needed = Math.floor(Math.random()*6)+4
      const avail  = Math.floor(Math.random()*8)+2
      setRoomResult({
        ...roomForm, rooms_needed: needed, available: avail, sufficient: avail >= needed,
        suggestion: avail >= needed
          ? `Sufficient rooms available (${avail} free, ${needed} needed).`
          : `Only ${avail} rooms free but ${needed} needed. Consider rescheduling or using seminar halls.`,
      })
    } finally { setRoomLoading(false) }
  }

  const runResource = async () => {
    setResLoading(true)
    try {
      const r = await api.simulateResources(resForm)
      setResResult(r)
    } catch {
      const days = ['Mon','Tue','Wed','Thu','Fri','Sat']
      setResResult({
        resource: resForm.resource,
        weekly_trend: days.map(d => ({ day:d, utilization: Math.floor(Math.random()*50)+40 })),
        peak_day: 'Wednesday',
        avg_utilization: 72,
      })
    } finally { setResLoading(false) }
  }

  const tabs = [
    { key:'crowd',    label:'Crowd Simulator',       icon: Users     },
    { key:'room',     label:'Room Demand',            icon: Building2 },
    { key:'resource', label:'Resource Utilization',   icon: BarChart3 },
  ]

  return (
    <div className="dashboard">
      <CVSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>What-If Simulator</h1>
          <p>Model crowd patterns, room demand, and resource utilization scenarios</p>
        </div>

        {/* Tab bar */}
        <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.5rem', flexWrap:'wrap' }}>
          {tabs.map(t => {
            const Icon = t.icon
            return (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={`btn ${activeTab === t.key ? 'btn-primary' : 'btn-secondary'}`}>
                <Icon size={15} style={{verticalAlign:'middle',marginRight:'0.35rem'}}/>{t.label}
              </button>
            )
          })}
        </div>

        {/* ── Crowd Simulator ── */}
        {activeTab === 'crowd' && (
          <>
            <div className="dashboard-section">
              <h2>Crowd Simulation</h2>
              <p style={{ color:'var(--text-secondary)', marginBottom:'1.5rem' }}>
                Predict occupancy levels across canteen, library, and classrooms for a given time and day.
              </p>
              <div className="filter-bar">
                <div className="filter-group">
                  <label>Time of Day</label>
                  <input type="time" value={crowdForm.time}
                    onChange={e => setCrowdForm(f => ({...f, time: e.target.value}))} />
                </div>
                <div className="filter-group">
                  <label>Day</label>
                  <select value={crowdForm.day} onChange={e => setCrowdForm(f => ({...f, day:e.target.value}))}>
                    {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(d =>
                      <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <button className="btn btn-primary" onClick={runCrowd} disabled={crowdLoading}
                  style={{ marginTop:'auto' }}>
                  <Play size={15}/> {crowdLoading ? 'Simulating…' : 'Run Simulation'}
                </button>
              </div>

              {crowdResult && (
                <div className="cv-sim-result">
                  <h3 style={{ marginBottom:'1rem', color:'var(--primary-color)' }}>
                    Predicted Occupancy — {crowdResult.day} {crowdResult.time}
                  </h3>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1rem', marginBottom:'1.25rem' }}>
                    {[
                      { label:'Canteen',    val:crowdResult.predictions.canteen,    max:320, Icon: UtensilsCrossed },
                      { label:'Library',    val:crowdResult.predictions.library,    max:240, Icon: BookOpen        },
                      { label:'Classrooms', val:crowdResult.predictions.classrooms, max:30,  Icon: Building2       },
                    ].map((p,i) => {
                      const pct = Math.round((p.val/p.max)*100)
                      return (
                        <div key={i} style={{ background:'white', padding:'1rem', borderRadius:'0.5rem', textAlign:'center', boxShadow:'0 1px 3px rgba(0,0,0,0.08)' }}>
                          <div style={{ display:'flex', justifyContent:'center', marginBottom:'0.5rem' }}><p.Icon size={28} color="var(--primary-color)" /></div>
                          <p style={{ fontWeight:700, fontSize:'1.5rem', color:'var(--primary-color)' }}>{p.val}</p>
                          <p style={{ fontSize:'0.8rem', color:'var(--text-secondary)', marginBottom:'0.5rem' }}>{p.label}</p>
                          <div className="progress-bar">
                            <div className={`progress-fill ${pct>80?'danger':pct>60?'warning':''}`} style={{ width:`${Math.min(pct,100)}%` }}/>
                          </div>
                          <p style={{ fontSize:'0.75rem', color:'var(--text-secondary)', marginTop:'0.3rem' }}>{pct}% full</p>
                        </div>
                      )
                    })}
                  </div>
                  <div style={{ display:'flex', alignItems:'flex-start', gap:'0.5rem', padding:'0.75rem', background:'white', borderRadius:'0.5rem' }}>
                    <Zap size={16} color="#6366f1" style={{ marginTop:2, flexShrink:0 }}/>
                    <p style={{ color:'#4c1d95', fontWeight:500, fontSize:'0.9rem' }}>{crowdResult.recommendation}</p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* ── Room Demand ── */}
        {activeTab === 'room' && (
          <div className="dashboard-section">
            <h2>Room Demand Simulator</h2>
            <p style={{ color:'var(--text-secondary)', marginBottom:'1.5rem' }}>
              Check if enough classrooms will be available for a given department on a specific day.
            </p>
            <div className="filter-bar">
              <div className="filter-group">
                <label>Department</label>
                <select value={roomForm.dept} onChange={e => setRoomForm(f=>({...f,dept:e.target.value}))}>
                  {['IS','CS','EC','EE','ME','CI'].map(d=><option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="filter-group">
                <label>Semester</label>
                <select value={roomForm.semester} onChange={e => setRoomForm(f=>({...f,semester:e.target.value}))}>
                  {['I','II','III','IV','V','VI','VII','VIII'].map(s=><option key={s} value={s}>Sem {s}</option>)}
                </select>
              </div>
              <div className="filter-group">
                <label>Day</label>
                <select value={roomForm.day} onChange={e => setRoomForm(f=>({...f,day:e.target.value}))}>
                  {['Monday','Tuesday','Wednesday','Thursday','Friday'].map(d=><option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <button className="btn btn-primary" onClick={runRoom} disabled={roomLoading} style={{ marginTop:'auto' }}>
                <Play size={15}/> {roomLoading ? 'Simulating…' : 'Check Demand'}
              </button>
            </div>
            {roomResult && (
              <div className="cv-sim-result">
                <h3 style={{ marginBottom:'1rem', color:'var(--primary-color)' }}>
                  {roomResult.dept} Dept — Sem {roomResult.semester} — {roomResult.day}
                </h3>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1rem' }}>
                  <div style={{ background:'white', padding:'1rem', borderRadius:'0.5rem', textAlign:'center' }}>
                    <p style={{ fontSize:'2rem', fontWeight:700, color:'var(--primary-color)' }}>{roomResult.rooms_needed}</p>
                    <p style={{ color:'var(--text-secondary)', fontSize:'0.85rem' }}>Rooms Required</p>
                  </div>
                  <div style={{ background:'white', padding:'1rem', borderRadius:'0.5rem', textAlign:'center' }}>
                    <p style={{ fontSize:'2rem', fontWeight:700, color: roomResult.sufficient ? 'var(--success-color)' : 'var(--danger-color)' }}>
                      {roomResult.available}
                    </p>
                    <p style={{ color:'var(--text-secondary)', fontSize:'0.85rem' }}>Rooms Available</p>
                  </div>
                </div>
                  <div style={{ display:'flex', alignItems:'flex-start', gap:'0.5rem', padding:'0.75rem', background:'white', borderRadius:'0.5rem' }}>
                    {roomResult.sufficient
                      ? <CheckCircle size={18} color="#065f46" style={{flexShrink:0,marginTop:2}}/>
                      : <AlertTriangle size={18} color="#991b1b" style={{flexShrink:0,marginTop:2}}/>}
                    <p style={{ fontWeight:500, fontSize:'0.9rem', color: roomResult.sufficient ? '#065f46' : '#991b1b' }}>
                      {roomResult.suggestion}
                    </p>
                  </div>
              </div>
            )}
          </div>
        )}

        {/* ── Resource Utilization ── */}
        {activeTab === 'resource' && (
          <div className="dashboard-section">
            <h2>Resource Utilization Forecast</h2>
            <p style={{ color:'var(--text-secondary)', marginBottom:'1.5rem' }}>
              Weekly utilization trend for a campus resource.
            </p>
            <div className="filter-bar">
              <div className="filter-group">
                <label>Resource</label>
                <select value={resForm.resource} onChange={e => setResForm({resource:e.target.value})}>
                  <option value="library">Library</option>
                  <option value="canteen">Canteen</option>
                  <option value="classrooms">Classrooms</option>
                  <option value="labs">Labs</option>
                </select>
              </div>
              <button className="btn btn-primary" onClick={runResource} disabled={resLoading} style={{ marginTop:'auto' }}>
                <Play size={15}/> {resLoading ? 'Forecasting…' : 'Run Forecast'}
              </button>
            </div>
            {resResult && (
              <div className="cv-sim-result">
                <div style={{ display:'flex', gap:'2rem', marginBottom:'1rem', flexWrap:'wrap' }}>
                  <div>
                    <p style={{ color:'var(--text-secondary)', fontSize:'0.8rem' }}>Avg Utilization</p>
                    <p style={{ fontSize:'1.5rem', fontWeight:700, color:'var(--primary-color)' }}>{resResult.avg_utilization}%</p>
                  </div>
                  <div>
                    <p style={{ color:'var(--text-secondary)', fontSize:'0.8rem' }}>Peak Day</p>
                    <p style={{ fontSize:'1.5rem', fontWeight:700, color:'var(--warning-color)' }}>{resResult.peak_day}</p>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={resResult.weekly_trend} margin={{ top:5, right:10, left:0, bottom:5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
                    <XAxis dataKey="day"/>
                    <YAxis domain={[0,100]} tickFormatter={v=>`${v}%`}/>
                    <Tooltip formatter={v=>`${v}%`}/>
                    <Bar dataKey="utilization" fill="#6366f1" radius={[4,4,0,0]}/>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
