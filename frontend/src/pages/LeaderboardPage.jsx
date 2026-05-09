import { useEffect, useState } from 'react'
import { Trophy, Medal } from 'lucide-react'
import { authAPI } from '../api/client'
import Card from '../components/ui/Card'
import Spinner from '../components/ui/Spinner'
import useAuthStore from '../store/authStore'

export default function LeaderboardPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuthStore()

  useEffect(() => { authAPI.leaderboard().then(r => setUsers(r.data)).finally(() => setLoading(false)) }, [])

  if (loading) return <Spinner text="Loading leaderboard..." />

  const medals = ['🥇','🥈','🥉']

  return (
    <div style={{ maxWidth:700, margin:'0 auto', padding:'2rem 1.5rem 6rem' }}>
      <div className="fade-up" style={{ textAlign:'center', marginBottom:'2.5rem' }}>
        <Trophy size={48} style={{ color:'#f59e0b', margin:'0 auto 1rem' }} />
        <h1 style={{ fontFamily:'Syne', fontSize:32, fontWeight:800 }}>Global Leaderboard</h1>
        <p style={{ color:'var(--muted)', marginTop:6 }}>Top performers on QuizMaster</p>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {users.map((u, i) => {
          const isMe = u.email === user?.email
          return (
            <Card key={u.id} className="fade-up" style={{
              display:'flex', alignItems:'center', gap:16, padding:'1.2rem 1.5rem',
              background: isMe ? 'rgba(99,102,241,0.1)' : 'var(--surface)',
              border: `1px solid ${isMe ? 'var(--accent)' : 'var(--border)'}`,
              animationDelay: `${i*0.05}s`
            }}>
              <div style={{ width:36, height:36, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne', fontWeight:800, fontSize: i<3?22:16, flexShrink:0 }}>
                {i < 3 ? medals[i] : <span style={{ color:'var(--muted)' }}>#{i+1}</span>}
              </div>
              <div style={{ width:42, height:42, borderRadius:'50%', background:'var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne', fontWeight:800, fontSize:18, color:'#fff', flexShrink:0 }}>
                {u.username[0].toUpperCase()}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600, fontSize:15 }}>{u.username} {isMe && <span style={{ color:'var(--accent2)', fontSize:12 }}>(You)</span>}</div>
                <div style={{ color:'var(--muted)', fontSize:12 }}>{u.quizzes_taken} quizzes · {u.average_score}% avg</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:22, color: i===0?'#f59e0b':i===1?'#94a3b8':i===2?'#cd7c32':'var(--text)' }}>{u.total_score}</div>
                <div style={{ color:'var(--muted)', fontSize:11 }}>total score</div>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
