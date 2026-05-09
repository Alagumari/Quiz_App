import { Link } from 'react-router-dom'
import { Zap, Trophy, BookOpen, Users, ArrowRight, Star } from 'lucide-react'
import useAuthStore from '../store/authStore'

export default function HomePage() {
  const { isAuthenticated } = useAuthStore()
  const features = [
    { icon: BookOpen, title:'100+ Quizzes', desc:'Wide range of topics from Science to History to Tech' },
    { icon: Zap, title:'Instant Results', desc:'Get detailed feedback and explanations immediately' },
    { icon: Trophy, title:'Leaderboards', desc:'Compete globally and climb the ranks' },
    { icon: Users, title:'For Everyone', desc:'Students and instructors welcome' },
  ]
  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      {/* Hero */}
      <div style={{ position:'relative', overflow:'hidden', padding:'6rem 1.5rem 4rem', textAlign:'center' }}>
        <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% -20%, rgba(99,102,241,0.25) 0%, transparent 65%)', pointerEvents:'none' }} />
        <div style={{ position:'absolute', top:80, left:'10%', width:300, height:300, background:'rgba(99,102,241,0.06)', borderRadius:'50%', filter:'blur(80px)' }} />
        <div style={{ position:'absolute', bottom:0, right:'10%', width:250, height:250, background:'rgba(245,158,11,0.06)', borderRadius:'50%', filter:'blur(80px)' }} />

        <div className="fade-up" style={{ maxWidth:700, margin:'0 auto' }}>
        
          <h1 style={{ fontFamily:'Syne', fontSize:'clamp(36px, 7vw, 64px)', fontWeight:800, lineHeight:1.1, marginBottom:'1.5rem' }}>
            Learn Smarter,<br />
            <span style={{ color:'var(--accent2)' }}>Quiz Better</span>
          </h1>
          <p style={{ color:'var(--muted)', fontSize:18, lineHeight:1.7, marginBottom:'2.5rem', maxWidth:500, margin:'0 auto 2.5rem' }}>
            Challenge yourself with thousands of quizzes across every topic. Track progress, compete globally, and master any subject.
          </p>
          <div style={{ display:'flex', gap:14, justifyContent:'center', flexWrap:'wrap' }}>
            <Link to={isAuthenticated ? '/quizzes' : '/register'} style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'14px 32px', background:'var(--accent)', borderRadius:12, color:'#fff', textDecoration:'none', fontSize:16, fontWeight:700, boxShadow:'0 0 40px rgba(99,102,241,0.4)' }}>
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link to="/quizzes" style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'14px 28px', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, color:'var(--text)', textDecoration:'none', fontSize:16, fontWeight:500 }}>
              Browse Quizzes
            </Link>
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ maxWidth:1000, margin:'0 auto', padding:'4rem 1.5rem' }}>
        <h2 className="fade-up" style={{ fontFamily:'Syne', fontSize:28, fontWeight:800, textAlign:'center', marginBottom:'2.5rem' }}>Everything you need to learn</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:20 }}>
          {features.map(({ icon:Icon, title, desc }, i) => (
            <div key={title} className="fade-up" style={{ padding:'2rem', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:20, animationDelay:`${i*0.1}s` }}>
              <div style={{ width:48, height:48, background:'rgba(99,102,241,0.12)', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'1rem' }}>
                <Icon size={22} style={{ color:'var(--accent2)' }} />
              </div>
              <h3 style={{ fontFamily:'Syne', fontWeight:700, marginBottom:8 }}>{title}</h3>
              <p style={{ color:'var(--muted)', fontSize:14, lineHeight:1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      {!isAuthenticated && (
        <div style={{ textAlign:'center', padding:'4rem 1.5rem', background:'linear-gradient(to bottom, transparent, rgba(99,102,241,0.05))' }}>
          <h2 style={{ fontFamily:'Syne', fontSize:28, fontWeight:800, marginBottom:12 }}>Ready to start quizzing?</h2>
          <p style={{ color:'var(--muted)', marginBottom:'2rem' }}>Join thousands of learners today. Free forever.</p>
          <Link to="/register" style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'14px 32px', background:'var(--accent)', borderRadius:12, color:'#fff', textDecoration:'none', fontSize:16, fontWeight:700 }}>
            Create Free Account <ArrowRight size={18} />
          </Link>
        </div>
      )}
    </div>
  )
}
