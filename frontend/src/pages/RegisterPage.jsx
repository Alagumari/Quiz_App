import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, GraduationCap } from 'lucide-react'
import { authAPI } from '../api/client'
import toast from 'react-hot-toast'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

export default function RegisterPage() {
  const [form, setForm] = useState({ username:'', email:'', password:'', password2:'', is_instructor:false })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const navigate = useNavigate()

  const handle = async e => {
    e.preventDefault()
    setLoading(true); setErrors({})
    try {
      await authAPI.register(form)
      toast.success('Account created! Please login.')
      navigate('/login')
    } catch (err) {
      const d = err.response?.data || {}
      setErrors(d)
      toast.error(Object.values(d).flat()[0] || 'Registration failed')
    } finally { setLoading(false) }
  }

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem', background:'var(--bg)' }}>
      <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.12) 0%, transparent 70%)', pointerEvents:'none' }} />
      
      <div className="fade-up" style={{ width:'100%', maxWidth:440 }}>
        <div style={{ textAlign:'center', marginBottom:'2rem' }}>
          <h1 style={{ fontFamily:'Syne', fontSize:28, fontWeight:800 }}>Create Account</h1>
          <p style={{ color:'var(--muted)', marginTop:6, fontSize:14 }}>Join QuizMaster today — it's free</p>
        </div>

        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:20, padding:'2rem', display:'flex', flexDirection:'column', gap:18 }}>
          <Input label="Username" icon={User} placeholder="cooluser123" value={form.username} onChange={set('username')} error={errors.username?.[0]} required />
          <Input label="Email" type="email" icon={Mail} placeholder="you@example.com" value={form.email} onChange={set('email')} error={errors.email?.[0]} required />
          <Input label="Password" type="password" icon={Lock} placeholder="Min. 8 characters" value={form.password} onChange={set('password')} error={errors.password?.[0]} required />
          <Input label="Confirm Password" type="password" icon={Lock} placeholder="Repeat password" value={form.password2} onChange={set('password2')} required />

          <label style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer', padding:'12px 14px', background:'var(--surface2)', borderRadius:10, border:'1px solid var(--border)' }}>
            <input type="checkbox" checked={form.is_instructor} onChange={e => setForm(p=>({...p, is_instructor:e.target.checked}))} style={{ width:16, height:16, accentColor:'var(--accent)' }} />
            <GraduationCap size={16} style={{ color:'var(--accent2)' }} />
            <div>
              <div style={{ fontSize:14, fontWeight:500 }}>Register as Instructor</div>
              <div style={{ fontSize:12, color:'var(--muted)' }}>Create and manage your own quizzes</div>
            </div>
          </label>

          <Button type="button" onClick={handle} loading={loading} size="lg" style={{ width:'100%', justifyContent:'center', marginTop:4 }}>
            Create Account
          </Button>
        </div>

        <p style={{ textAlign:'center', marginTop:'1.5rem', color:'var(--muted)', fontSize:14 }}>
          Already have an account? <Link to="/login" style={{ color:'var(--accent2)', fontWeight:600, textDecoration:'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
