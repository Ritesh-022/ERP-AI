import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/client'
import { Send, Brain, Map, Target, BarChart3, Zap } from 'lucide-react'
import '../../styles/pages/dashboard.css'
import '../../styles/campusverse.css'

const SUGGESTIONS = [
  "What is my attendance in all subjects?",
  "Which canteen is least crowded?",
  "Which classrooms are free right now?",
  "What events are happening today?",
  "Show students with attendance below 75%",
  "How many library seats are available?",
  "Show my marks",
]

function CVSidebar() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const { logout } = useAuth()
  const items = [
    { icon: Brain,    label: 'Genie Chat',         path: '/campusverse'           },
    { icon: Map,      label: 'Digital Twin',        path: '/campusverse/twin'      },
    { icon: Target,   label: 'Opportunity Matcher', path: '/campusverse/matcher'   },
    { icon: Zap,      label: 'What-If Simulator',   path: '/campusverse/simulator' },
    { icon: BarChart3,label: 'Analytics',           path: '/campusverse/analytics' },
  ]
  return (
    <div className="sidebar cv-sidebar">
      <div className="sidebar-header">
        <p style={{ fontSize:'0.75rem', opacity:0.7, marginBottom:'0.25rem' }}>CampusVerse</p>
        <h2>AI+ Suite</h2>
      </div>
      <nav className="sidebar-menu">
        {items.map((item, i) => {
          const Icon = item.icon
          return (
            <button key={i} className={`sidebar-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}>
              <Icon size={18} /><span>{item.label}</span>
            </button>
          )
        })}
      </nav>
      <div className="sidebar-footer">
        <button className="sidebar-item" onClick={() => navigate(-1)} style={{ color:'rgba(255,255,255,0.7)' }}>
          ← Back to ERP
        </button>
      </div>
    </div>
  )
}

export { CVSidebar }

export default function GenieChat() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([
    { role:'bot', text:"Hi! I'm **CampusVerse Genie** 🤖 — powered by your campus data.\n\nAsk me anything about attendance, classrooms, canteens, events, marks, and more.", time: new Date().toLocaleTimeString() }
  ])
  const [input,   setInput]   = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }) }, [messages])

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg) return
    setInput('')
    setMessages(prev => [...prev, { role:'user', text: msg, time: new Date().toLocaleTimeString() }])
    setLoading(true)
    try {
      const res = await api.genieChat(msg, user?.id || '', user?.role || 'student')
      setMessages(prev => [...prev, { role:'bot', text: res.response, data: res.data, type: res.type, time: new Date().toLocaleTimeString() }])
    } catch {
      setMessages(prev => [...prev, { role:'bot', text:'⚠️ Could not connect to backend. Start `app.py` to enable live queries.', time: new Date().toLocaleTimeString() }])
    } finally {
      setLoading(false)
    }
  }

  const renderText = (text) =>
    text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>')

  return (
    <div className="dashboard">
      <CVSidebar />
      <div className="dashboard-content cv-content" style={{ display:'flex', flexDirection:'column', height:'100vh', padding:0 }}>

        <div className="cv-chat-header">
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
            <div className="cv-genie-avatar">🤖</div>
            <div>
              <h2 style={{ margin:0, fontSize:'1.1rem' }}>CampusVerse Genie</h2>
              <p style={{ margin:0, fontSize:'0.8rem', opacity:0.8 }}>Powered by campus data · Natural language queries</p>
            </div>
          </div>
          <span className="badge badge-green">Online</span>
        </div>

        <div className="cv-chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`cv-msg-row ${m.role}`}>
              {m.role === 'bot' && <div className="cv-msg-avatar">🤖</div>}
              <div>
                <div className={`chat-bubble ${m.role}`}
                  dangerouslySetInnerHTML={{ __html: renderText(m.text) }} />
                <p style={{ fontSize:'0.7rem', color:'var(--text-secondary)', marginTop:'0.25rem', textAlign: m.role==='user'?'right':'left' }}>{m.time}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="cv-msg-row bot">
              <div className="cv-msg-avatar">🤖</div>
              <div className="chat-bubble bot cv-typing">
                <span /><span /><span />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="cv-suggestions">
          {SUGGESTIONS.slice(0,4).map((s, i) => (
            <button key={i} className="cv-chip" onClick={() => send(s)}>{s}</button>
          ))}
        </div>

        <div className="cv-chat-input">
          <input
            type="text"
            placeholder="Ask anything about campus…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            disabled={loading}
          />
          <button className="btn btn-primary" onClick={() => send()} disabled={loading || !input.trim()}>
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
