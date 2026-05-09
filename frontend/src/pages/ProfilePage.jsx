import { useEffect, useState } from 'react'
import { User, Mail, Shield, BookOpen, Trophy, Target } from 'lucide-react'
import { authAPI } from '../api/client'
import useAuthStore from '../store/authStore'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, setUser } = useAuthStore()
  const [profile, setProfile] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ username:'', bio:'' })
  const [pwForm, setPwForm] = useState({ old_password:'', new_password:'' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    authAPI.profile().then(r => { setProfile(r.data); setForm({ username:r.data.username, bio:r.data.bio||'' }) })
  }, [])

  const saveProfile = async () => {
    setLoading(true)
    try {
      const { data } = await authAPI.updateProfile(form)
      setProfile(data); setUser({...user, username:data.username}); setEditing(false)
      toast.success('Profile updated!')
    } catch { toast.error('Failed to update') } finally { setLoading(false) }
  }

  const changePassword = async () => {
    setLoading(true)
    try {
      await authAPI.changePassword(pwForm)
      toast.success('Password changed!'); setPwForm({ old_password:'', new_password:'' })
    } catch (e) { toast.error(e.response?.data?.error || 'Failed') } finally { setLoading(false) }
  }

  if (!profile) return null

  return (
    <div style={{ maxWidth:700, margin:'0 auto', padding:'2rem 1.5rem 6rem' }}>
      <h1 className="fade-up" style={{ fontFamily:'Syne', fontSize:28, fontWeight:800, marginBottom:'2rem' }}>My Profile</h1>

      {/* Profile Card */}
      <Card className="fade-up" style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:20, marginBottom:'1.5rem' }}>
          <div style={{ width:72, height:72, borderRadius:'50%', background:'var(--accent)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne', fontWeight:800, fontSize:32, color:'#fff' }}>
            {profile.username[0].toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontFamily:'Syne', fontWeight:700, fontSize:22 }}>{profile.username}</h2>
            <p style={{ color:'var(--muted)', fontSize:14 }}>{profile.email}</p>
            {profile.is_instructor && <span style={{ fontSize:12, padding:'2px 10px', background:'rgba(99,102,241,0.15)', color:'var(--accent2)', borderRadius:20, marginTop:4, display:'inline-block' }}>🎓 Instructor</span>}
          </div>
          <Button variant="secondary" onClick={() => setEditing(p=>!p)} style={{ marginLeft:'auto' }}>
            {editing ? 'Cancel' : 'Edit'}
          </Button>
        </div>

        {editing ? (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <Input label="Username" value={form.username} onChange={e => setForm(p=>({...p,username:e.target.value}))} />
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              <label style={{ fontSize:13, fontWeight:500, color:'var(--muted)' }}>Bio</label>
              <textarea value={form.bio} onChange={e => setForm(p=>({...p,bio:e.target.value}))} rows={3} style={{ padding:'10px 14px', background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:10, color:'var(--text)', fontSize:14, outline:'none', resize:'vertical', fontFamily:'DM Sans' }} />
            </div>
            <Button onClick={saveProfile} loading={loading}>Save Changes</Button>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(130px,1fr))', gap:12 }}>
            {[
              { icon:BookOpen, label:'Quizzes Taken', val:profile.quizzes_taken },
              { icon:Trophy, label:'Total Score', val:profile.total_score },
              { icon:Target, label:'Avg Score', val:`${profile.average_score}%` },
            ].map(({ icon:Icon, label, val }) => (
              <div key={label} style={{ textAlign:'center', padding:'14px', background:'var(--surface2)', borderRadius:12 }}>
                <Icon size={20} style={{ color:'var(--accent)', margin:'0 auto 6px' }} />
                <div style={{ fontFamily:'Syne', fontWeight:700, fontSize:20 }}>{val}</div>
                <div style={{ color:'var(--muted)', fontSize:12 }}>{label}</div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Change Password */}
      <Card className="fade-up-2">
        <h3 style={{ fontFamily:'Syne', fontWeight:700, marginBottom:16, fontSize:17 }}>Change Password</h3>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <Input label="Current Password" type="password" value={pwForm.old_password} onChange={e => setPwForm(p=>({...p,old_password:e.target.value}))} />
          <Input label="New Password" type="password" value={pwForm.new_password} onChange={e => setPwForm(p=>({...p,new_password:e.target.value}))} />
          <Button variant="secondary" onClick={changePassword} loading={loading}>Update Password</Button>
        </div>
      </Card>
    </div>
  )
}
