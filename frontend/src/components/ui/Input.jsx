export default function Input({ label, error, icon: Icon, ...props }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
      {label && <label style={{ fontSize:13, fontWeight:500, color:'var(--muted)' }}>{label}</label>}
      <div style={{ position:'relative' }}>
        {Icon && <Icon size={16} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--muted)' }} />}
        <input style={{
          width:'100%', padding: Icon ? '10px 14px 10px 40px' : '10px 14px',
          background:'var(--surface2)', border:`1px solid ${error ? '#ef4444' : 'var(--border)'}`,
          borderRadius:10, color:'var(--text)', fontSize:14, outline:'none',
          fontFamily:'DM Sans, sans-serif'
        }}
        onFocus={e => e.target.style.borderColor = error ? '#ef4444' : 'var(--accent)'}
        onBlur={e => e.target.style.borderColor = error ? '#ef4444' : 'var(--border)'}
        {...props} />
      </div>
      {error && <span style={{ fontSize:12, color:'#ef4444' }}>{error}</span>}
    </div>
  )
}
