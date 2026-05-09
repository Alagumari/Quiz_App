export default function Spinner({ size=40, text='' }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16, padding:'3rem' }}>
      <div style={{ width:size, height:size, border:`3px solid var(--border)`, borderTopColor:'var(--accent)', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
      {text && <p style={{ color:'var(--muted)', fontSize:14 }}>{text}</p>}
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
