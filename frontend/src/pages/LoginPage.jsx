import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Zap } from 'lucide-react'
import { authAPI } from '../api/client'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuthStore()
  const navigate = useNavigate()

  const handle = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await authAPI.login(form)
      login(data)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid credentials')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem', background:'var(--bg)' }}>
      <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.12) 0%, transparent 70%)', pointerEvents:'none' }} />
      
      <div className="fade-up" style={{ width:'100%', maxWidth:420 }}>
        <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
          <div style={{ width:56, height:56, background:'var(--accent)', borderRadius:14, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1rem', fontFamily:'Syne', fontWeight:800, fontSize:26, color:'#fff' }}>Q</div>
          <h1 style={{ fontFamily:'Syne', fontSize:28, fontWeight:800, color:'var(--text)' }}>Welcome back</h1>
          <p style={{ color:'var(--muted)', marginTop:6, fontSize:14 }}>Sign in to continue your journey</p>
        </div>

        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:20, padding:'2rem' }}>
          <form onSubmit={handle} style={{ display:'flex', flexDirection:'column', gap:20 }}>
            <Input label="Email" type="email" icon={Mail} placeholder="you@example.com" value={form.email} onChange={e => setForm(p=>({...p,email:e.target.value}))} required />
            <Input label="Password" type="password" icon={Lock} placeholder="••••••••" value={form.password} onChange={e => setForm(p=>({...p,password:e.target.value}))} required />
            <Button type="submit" loading={loading} size="lg" style={{ width:'100%', justifyContent:'center', marginTop:4 }}>
              <Zap size={16} /> Sign In
            </Button>
          </form>

        </div>

        <p style={{ textAlign:'center', marginTop:'1.5rem', color:'var(--muted)', fontSize:14 }}>
          No account? <Link to="/register" style={{ color:'var(--accent2)', fontWeight:600, textDecoration:'none' }}>Sign up free</Link>
        </p>
      </div>
    </div>
  )
}
