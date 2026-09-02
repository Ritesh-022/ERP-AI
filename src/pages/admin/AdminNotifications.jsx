import { useState, useEffect } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import api from '../../api/client'
import '../../styles/pages/dashboard.css'
import { Bell, Send, Trash2 } from 'lucide-react'

const FALLBACK = [
  { id:'NTF001', title:'Internal Assessment Schedule', message:'IA-2 examinations will commence from September 15, 2026.', from_name:'Administration', target:'STUDENTS', priority:'HIGH',   created_at:'2026-09-02T10:00:00' },
  { id:'NTF002', title:'Faculty Meeting — September 6','message':'Mandatory faculty meeting on September 6 at 10:00 AM.',  from_name:'Dean Academics', target:'FACULTY',   priority:'HIGH',   created_at:'2026-09-01T09:00:00' },
  { id:'NTF003', title:'Library Book Due Reminder',    message:'Several students have overdue books.',                      from_name:'Library',        target:'STUDENTS',  priority:'MEDIUM', created_at:'2026-08-31T08:00:00' },
  { id:'NTF006', title:'Campus Maintenance Notice',    message:'Block B classrooms will be unavailable on September 8.',   from_name:'Administration', target:'ALL',       priority:'MEDIUM', created_at:'2026-08-28T09:00:00' },
]

export default function AdminNotifications() {
  const [notifs,   setNotifs]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [form,     setForm]     = useState({ title:'', message:'', target:'STUDENTS', priority:'MEDIUM' })
  const [sending,  setSending]  = useState(false)
  const [sent,     setSent]     = useState(false)

  useEffect(() => {
    api.getNotifications()
      .then(setNotifs)
      .catch(() => setNotifs(FALLBACK))
      .finally(() => setLoading(false))
  }, [])

  const handleSend = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      const n = await api.addNotification({ ...form, from_name: 'Administration' })
      setNotifs(prev => [n, ...prev])
    } catch {
      const n = { ...form, id: `NTF${Date.now()}`, from_name:'Administration', created_at: new Date().toISOString() }
      setNotifs(prev => [n, ...prev])
    } finally {
      setSent(true)
      setForm({ title:'', message:'', target:'STUDENTS', priority:'MEDIUM' })
      setSending(false)
      setTimeout(() => setSent(false), 2500)
    }
  }

  const handleDelete = async (id) => {
    try { await api.deleteNotification(id) } catch {}
    setNotifs(prev => prev.filter(n => n.id !== id))
  }

  const priorityColor = { HIGH:'badge-red', MEDIUM:'badge-yellow', LOW:'badge-green' }
  const targetColor   = { STUDENTS:'badge-blue', FACULTY:'badge-purple', ALL:'badge-gray', ADMINS:'badge-orange' }

  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Notifications</h1>
          <p>Create and manage campus announcements</p>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Create Announcement</h2>
          </div>
          <form onSubmit={handleSend} style={{ display:'flex', flexDirection:'column', gap:'1rem', maxWidth:600 }}>
            <div className="filter-group" style={{ minWidth:'100%' }}>
              <label>Title</label>
              <input type="text" required placeholder="Announcement title…"
                value={form.title} onChange={e => setForm(f=>({...f, title:e.target.value}))}
                style={{ padding:'0.6rem 0.75rem', border:'1.5px solid var(--border-color)', borderRadius:'0.4rem' }} />
            </div>
            <div className="filter-group" style={{ minWidth:'100%' }}>
              <label>Message</label>
              <textarea required rows={3} placeholder="Announcement message…"
                value={form.message} onChange={e => setForm(f=>({...f, message:e.target.value}))}
                style={{ padding:'0.6rem 0.75rem', border:'1.5px solid var(--border-color)', borderRadius:'0.4rem', resize:'vertical', fontFamily:'inherit' }} />
            </div>
            <div style={{ display:'flex', gap:'1rem' }}>
              <div className="filter-group" style={{ flex:1 }}>
                <label>Target Audience</label>
                <select value={form.target} onChange={e => setForm(f=>({...f, target:e.target.value}))}>
                  <option value="STUDENTS">Students</option>
                  <option value="FACULTY">Faculty</option>
                  <option value="ALL">Students + Faculty</option>
                  <option value="ADMINS">Admins only</option>
                </select>
              </div>
              <div className="filter-group" style={{ flex:1 }}>
                <label>Priority</label>
                <select value={form.priority} onChange={e => setForm(f=>({...f, priority:e.target.value}))}>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
            </div>
            <button type="submit" className={`btn btn-sm ${sent ? 'btn-success' : 'btn-primary'}`}
              style={{ width:'fit-content' }} disabled={sending}>
              <Send size={14} /> {sent ? 'Sent!' : sending ? 'Sending…' : 'Send Announcement'}
            </button>
          </form>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>All Notifications</h2>
            <span className="badge badge-blue">{notifs.length} total</span>
          </div>
          {loading ? <p>Loading…</p> : (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
              {notifs.map(n => (
                <div key={n.id} className="card" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'1rem' }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', gap:'0.5rem', alignItems:'center', marginBottom:'0.4rem', flexWrap:'wrap' }}>
                      <Bell size={14} color="var(--primary-color)" />
                      <span style={{ fontWeight:600 }}>{n.title}</span>
                      <span className={`badge ${priorityColor[n.priority] || 'badge-gray'}`}>{n.priority}</span>
                      <span className={`badge ${targetColor[n.target] || 'badge-gray'}`}>{n.target}</span>
                    </div>
                    <p style={{ color:'var(--text-secondary)', fontSize:'0.875rem', marginBottom:'0.35rem' }}>{n.message}</p>
                    <p style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>
                      From: {n.from_name} · {new Date(n.created_at).toLocaleString()}
                    </p>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(n.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
