import { useState, useEffect } from 'react'
import { CVSidebar } from './GenieChat'
import api from '../../api/client'
import { useAuth } from '../../context/AuthContext'


import { Target, Star, Clock, Trophy, Cpu, Briefcase, FlaskConical, GraduationCap, Users } from 'lucide-react'

const FALLBACK_OPPS = [
  { id:'OPP001', type:'Hackathon',   title:'National Hackathon 2026',       tags:['DSA','AI','Web'],    deadline:'2026-09-07', prize:'₹1,00,000',     score:95 },
  { id:'OPP003', type:'Internship',  title:'SDE Intern — Amazon',           tags:['DSA','Java','Cloud'],deadline:'2026-09-30', prize:'₹80k/mo',        score:88 },
  { id:'OPP002', type:'Research',    title:'AI Research Internship — IISc', tags:['AI','Python','ML'],  deadline:'2026-09-20', prize:'Stipend ₹20k/mo',score:82 },
  { id:'OPP005', type:'Scholarship', title:'VTU Research Fellowship',       tags:['Research','CGPA'],   deadline:'2026-10-15', prize:'₹25,000/year',   score:75 },
  { id:'OPP004', type:'Club',        title:'Join IEEE Chapter',             tags:['Electronics','IoT'], deadline:'Open',       prize:'Network + Events',score:70 },
]

const typeColors = {
  Hackathon:'badge-red', Internship:'badge-green',
  Research:'badge-purple', Scholarship:'badge-blue', Club:'badge-yellow',
}

const typeIconComponents = {
  Hackathon: Trophy, Internship: Briefcase, Research: FlaskConical,
  Scholarship: GraduationCap, Club: Users,
}

export default function OpportunityMatcher() {
  const { user } = useAuth()
  const [opps,    setOpps]    = useState([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('All')

  useEffect(() => {
    const fn = user?.id
      ? api.getRecommended(user.id)
          .then(d => d.recommendations || FALLBACK_OPPS)
          .catch(() => FALLBACK_OPPS)
      : Promise.resolve(FALLBACK_OPPS)

    fn.then(setOpps).finally(() => setLoading(false))
  }, [user])

  const types   = ['All', ...new Set(FALLBACK_OPPS.map(o => o.type))]
  const filtered = opps.filter(o => filter === 'All' || o.type === filter)

  return (
    <div className="dashboard">
      <CVSidebar />
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Opportunity Matcher</h1>
          <p>AI-recommended hackathons, internships, research and clubs based on your profile</p>
        </div>

        {user && (
          <div style={{ background:'linear-gradient(135deg, #f5f3ff, #ede9fe)', border:'1px solid #c4b5fd', borderRadius:'0.75rem', padding:'1rem 1.25rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.75rem' }}>
            <Target size={20} color="#6366f1" />
            <span style={{ color:'#4c1d95', fontWeight:500 }}>
              Showing opportunities matched to <strong>{user.name}</strong>'s profile and interests
            </span>
          </div>
        )}

        <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginBottom:'1.5rem' }}>
          {types.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className={`btn btn-sm ${filter === t ? 'btn-primary' : 'btn-secondary'}`}>
              {t}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="dashboard-section"><p style={{ color:'var(--text-secondary)' }}>Matching opportunities…</p></div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            {filtered.map((o, i) => (
              <div key={o.id} className="card" style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'1rem', flexWrap:'wrap' }}>
                <div style={{ display:'flex', gap:'1rem', alignItems:'flex-start', flex:1 }}>
                  <div style={{ fontSize:'2rem', minWidth:48, textAlign:'center', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  {(() => { const I = typeIconComponents[o.type]; return I ? <I size={28} color="var(--primary-color)" /> : <Target size={28} /> })()} 
                </div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', gap:'0.5rem', alignItems:'center', marginBottom:'0.4rem', flexWrap:'wrap' }}>
                      <span style={{ fontWeight:700, fontSize:'1rem' }}>{o.title}</span>
                      <span className={`badge ${typeColors[o.type] || 'badge-gray'}`}>{o.type}</span>
                    </div>
                    <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginBottom:'0.5rem' }}>
                      {o.tags.map(t => <span key={t} className="badge badge-gray">{t}</span>)}
                    </div>
                    <div style={{ display:'flex', gap:'1.5rem', fontSize:'0.85rem', color:'var(--text-secondary)', flexWrap:'wrap' }}>
                      <span style={{ display:'flex', alignItems:'center', gap:'0.3rem' }}><Clock size={13}/> {o.deadline}</span>
                      <span style={{ display:'flex', alignItems:'center', gap:'0.3rem' }}><Trophy size={13}/> {o.prize}</span>
                    </div>
                  </div>
                </div>
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'0.5rem', minWidth:80 }}>
                  <div style={{ position:'relative', width:56, height:56 }}>
                    <svg width="56" height="56" viewBox="0 0 56 56">
                      <circle cx="28" cy="28" r="24" fill="none" stroke="#e2e8f0" strokeWidth="5"/>
                      <circle cx="28" cy="28" r="24" fill="none" stroke="#6366f1" strokeWidth="5"
                        strokeDasharray={`${(o.score/100)*150.8} 150.8`}
                        strokeLinecap="round" transform="rotate(-90 28 28)"/>
                    </svg>
                    <span style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', fontWeight:700, fontSize:'0.85rem', color:'var(--primary-color)' }}>{o.score}%</span>
                  </div>
                  <span style={{ fontSize:'0.7rem', color:'var(--text-secondary)' }}>Match</span>
                  <button className="btn btn-primary btn-sm">Apply</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
