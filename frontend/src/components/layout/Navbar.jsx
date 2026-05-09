import { Link, useNavigate, useLocation } from 'react-router-dom'
import { LogOut, User, BookOpen, LayoutDashboard, Trophy, PlusCircle, Menu, X } from 'lucide-react'
import { useState } from 'react'
import useAuthStore from '../../store/authStore'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  const navLinks = [
    { to: '/quizzes', label: 'Quizzes', icon: BookOpen },
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    ...(user?.is_instructor ? [{ to: '/create-quiz', label: 'Create', icon: PlusCircle }] : []),
  ]

  const isActive = (path) => location.pathname.startsWith(path)

  return (
    <nav style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          
          <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 20, color: 'var(--text)' }}>QuizMaster</span>
        </Link>

        {/* Desktop nav */}
        {isAuthenticated && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="hidden md:flex">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px',
                borderRadius: 8, textDecoration: 'none', fontSize: 14, fontWeight: 500,
                color: isActive(to) ? 'var(--accent2)' : 'var(--muted)',
                background: isActive(to) ? 'rgba(99,102,241,0.1)' : 'transparent',
                transition: 'all 0.2s'
              }}>
                <Icon size={16} /> {label}
              </Link>
            ))}
          </div>
        )}

        {/* Right section */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {isAuthenticated ? (
            <>
              <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', padding: '6px 12px', borderRadius: 8, background: 'var(--surface2)' }}>
                <div style={{ width: 28, height: 28, background: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>
                  {user?.username?.[0]?.toUpperCase()}
                </div>
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }} className="hidden md:block">{user?.username}</span>
              </Link>
              <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
                <LogOut size={15} /> <span className="hidden md:block">Logout</span>
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid var(--border)', color: 'var(--text)', textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>Login</Link>
              <Link to="/register" style={{ padding: '8px 18px', borderRadius: 8, background: 'var(--accent)', color: '#fff', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>Sign Up</Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile bottom nav */}
      {isAuthenticated && (
        <div style={{ display: 'flex', background: 'var(--surface)', borderTop: '1px solid var(--border)', padding: '8px 0', position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50 }} className="md:hidden">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} style={{
              flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              padding: '6px 0', textDecoration: 'none', fontSize: 10, fontWeight: 500,
              color: isActive(to) ? 'var(--accent2)' : 'var(--muted)'
            }}>
              <Icon size={18} /> {label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}
