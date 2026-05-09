import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Trophy, Target, BookOpen, TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react'
import { quizAPI } from '../api/client'
import useAuthStore from '../store/authStore'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'

function StatCard({ icon: Icon, label, value, color='var(--accent)', sub }) {
  return (
    <Card style={{ display:'flex', alignItems:'center', gap:16 }}>
      <div style={{ width:48, height:48, borderRadius:12, background:`${color}22`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div>
        <div style={{ fontSize:26, fontWeight:800, fontFamily:'Syne', color:'var(--text)' }}>{value}</div>
        <div style={{ fontSize:13, color:'var(--muted)' }}>{label}</div>
        {sub && <div style={{ fontSize:12, color, marginTop:2 }}>{sub}</div>}
      </div>
    </Card>
  )
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    quizAPI.dashboardStats().then(r => setStats(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner text="Loading dashboard..." />

  return (
    <div style={{ maxWidth:1100, margin:'0 auto', padding:'2rem 1.5rem 6rem' }}>
      <div className="fade-up" style={{ marginBottom:'2rem' }}>
        <h1 style={{ fontFamily:'Syne', fontSize:30, fontWeight:800 }}>
          Welcome back, <span style={{ color:'var(--accent2)' }}>{user?.username}</span>
        </h1>
        <p style={{ color:'var(--muted)', marginTop:4 }}>Here's your learning overview</p>
      </div>

      {/* Stats */}
      <div className="fade-up-2" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:16, marginBottom:'2rem' }}>
        <StatCard icon={BookOpen} label="Quizzes Taken" value={stats?.total_quizzes_taken || 0} color="var(--accent)" />
        <StatCard icon={Trophy} label="Total Score" value={stats?.total_score || 0} color="var(--gold)" />
        <StatCard icon={Target} label="Avg Score" value={`${stats?.average_score || 0}%`} color="var(--green)" />
        <StatCard icon={CheckCircle} label="Passed" value={stats?.quizzes_passed || 0} color="#10b981" />
        {user?.is_instructor && <>
          <StatCard icon={BookOpen} label="My Quizzes" value={stats?.my_quizzes_count || 0} color="var(--accent2)" />
          <StatCard icon={TrendingUp} label="Total Plays" value={stats?.total_quiz_attempts || 0} color="#f59e0b" />
        </>}
      </div>

      {/* Recent Attempts */}
      <div className="fade-up-3">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
          <h2 style={{ fontFamily:'Syne', fontSize:20, fontWeight:700 }}>Recent Attempts</h2>
          <Link to="/attempts" style={{ color:'var(--accent2)', fontSize:13, textDecoration:'none', fontWeight:500 }}>View all →</Link>
        </div>

        {stats?.recent_attempts?.length === 0 ? (
          <Card style={{ textAlign:'center', padding:'3rem' }}>
            <BookOpen size={40} style={{ color:'var(--muted)', margin:'0 auto 1rem' }} />
            <p style={{ color:'var(--muted)' }}>No quizzes taken yet.</p>
            <Link to="/quizzes" style={{ color:'var(--accent2)', fontWeight:600, marginTop:8, display:'inline-block', textDecoration:'none' }}>Browse Quizzes →</Link>
          </Card>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {stats?.recent_attempts?.map(a => (
              <Card key={a.id} hover style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12 }}>
                <div>
                  <div style={{ fontWeight:600, fontSize:15 }}>{a.quiz_title}</div>
                  <div style={{ color:'var(--muted)', fontSize:13, display:'flex', alignItems:'center', gap:8, marginTop:4 }}>
                    <Clock size={13} />
                    {a.time_taken}s taken
                  </div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:22, fontWeight:800, fontFamily:'Syne', color: a.is_passed ? 'var(--green)' : '#ef4444' }}>{a.score}%</div>
                    <div style={{ fontSize:11, color:'var(--muted)' }}>{a.earned_points}/{a.total_points} pts</div>
                  </div>
                  {a.is_passed
                    ? <CheckCircle size={22} style={{ color:'var(--green)' }} />
                    : <XCircle size={22} style={{ color:'#ef4444' }} />}
                </div>
              </Card>
            ))}
          </div>
        )}

        {user?.is_instructor && (
          <div style={{ marginTop:'2rem', padding:'1.5rem', background:'rgba(99,102,241,0.08)', border:'1px solid rgba(99,102,241,0.2)', borderRadius:16 }}>
            <h3 style={{ fontFamily:'Syne', fontWeight:700, marginBottom:8 }}>Instructor Panel</h3>
            <p style={{ color:'var(--muted)', fontSize:14, marginBottom:12 }}>Manage your quizzes and track student progress.</p>
            <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
              <Link to="/create-quiz" style={{ padding:'8px 18px', background:'var(--accent)', borderRadius:8, color:'#fff', textDecoration:'none', fontSize:13, fontWeight:600 }}>+ Create Quiz</Link>
              <Link to="/quizzes?mine=true" style={{ padding:'8px 18px', background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text)', textDecoration:'none', fontSize:13, fontWeight:500 }}>My Quizzes</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
