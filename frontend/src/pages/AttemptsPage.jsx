import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, XCircle, Clock, Trophy, BookOpen } from 'lucide-react'
import { quizAPI } from '../api/client'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'

export default function AttemptsPage() {
  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    quizAPI.myAttempts().then(r => setAttempts(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner text="Loading attempts..." />

  return (
    <div style={{ maxWidth:800, margin:'0 auto', padding:'2rem 1.5rem 6rem' }}>
      <div className="fade-up" style={{ marginBottom:'2rem' }}>
        <h1 style={{ fontFamily:'Syne', fontSize:28, fontWeight:800 }}>My Attempts</h1>
        <p style={{ color:'var(--muted)', marginTop:4 }}>All your quiz history in one place</p>
      </div>

      {attempts.length === 0 ? (
        <Card style={{ textAlign:'center', padding:'4rem' }}>
          <BookOpen size={48} style={{ color:'var(--muted)', margin:'0 auto 1rem' }} />
          <p style={{ color:'var(--muted)', fontSize:16 }}>No attempts yet.</p>
          <Link to="/quizzes" style={{ color:'var(--accent2)', fontWeight:600, marginTop:8, display:'inline-block', textDecoration:'none' }}>Browse Quizzes →</Link>
        </Card>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {attempts.map((a, i) => {
            const mins = Math.floor(a.time_taken / 60)
            const secs = a.time_taken % 60
            return (
              <Link key={a.id} to={`/result/${a.id}`} style={{ textDecoration:'none' }}>
                <Card hover className="fade-up" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12, animationDelay:`${i*0.04}s` }}>
                  <div style={{ display:'flex', gap:14, alignItems:'center' }}>
                    <div style={{ width:44, height:44, borderRadius:12, background: a.is_passed ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      {a.is_passed ? <CheckCircle size={22} style={{ color:'#10b981' }} /> : <XCircle size={22} style={{ color:'#ef4444' }} />}
                    </div>
                    <div>
                      <div style={{ fontWeight:600, fontSize:15 }}>{a.quiz_title}</div>
                      <div style={{ color:'var(--muted)', fontSize:12, display:'flex', gap:10, marginTop:3 }}>
                        <span style={{ display:'flex', alignItems:'center', gap:4 }}><Clock size={12} /> {mins}m {secs}s</span>
                        <span>{a.earned_points}/{a.total_points} pts</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <Badge label={a.is_passed ? 'Passed' : 'Failed'} type={a.is_passed ? 'easy' : 'hard'} />
                    <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:24, color: a.is_passed ? '#10b981' : '#ef4444' }}>{a.score}%</div>
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
