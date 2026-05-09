export default function Button({ children, variant='primary', size='md', loading=false, className='', ...props }) {
  const base = { display:'inline-flex', alignItems:'center', gap:8, borderRadius:10, fontWeight:600, cursor:'pointer', border:'none', transition:'all 0.2s', fontFamily:'DM Sans, sans-serif' }
  const sizes = { sm:{padding:'6px 14px',fontSize:13}, md:{padding:'10px 22px',fontSize:14}, lg:{padding:'14px 30px',fontSize:16} }
  const variants = {
    primary: { background:'var(--accent)', color:'#fff' },
    secondary: { background:'var(--surface2)', color:'var(--text)', border:'1px solid var(--border)' },
    danger: { background:'rgba(239,68,68,0.1)', color:'#ef4444', border:'1px solid rgba(239,68,68,0.3)' },
    ghost: { background:'transparent', color:'var(--muted)', border:'1px solid var(--border)' },
    success: { background:'rgba(16,185,129,0.1)', color:'#10b981', border:'1px solid rgba(16,185,129,0.3)' },
  }
  return (
    <button style={{...base, ...sizes[size], ...variants[variant], opacity: loading ? 0.7 : 1}} disabled={loading} {...props}>
      {loading ? <span style={{width:16,height:16,border:'2px solid currentColor',borderTopColor:'transparent',borderRadius:'50%',display:'inline-block',animation:'spin 0.7s linear infinite'}} /> : null}
      {children}
    </button>
  )
}
