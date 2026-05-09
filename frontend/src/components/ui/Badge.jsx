const colors = {
  easy: { bg:'rgba(16,185,129,0.15)', color:'#10b981' },
  medium: { bg:'rgba(245,158,11,0.15)', color:'#f59e0b' },
  hard: { bg:'rgba(239,68,68,0.15)', color:'#ef4444' },
  default: { bg:'rgba(99,102,241,0.15)', color:'#818cf8' },
}
export default function Badge({ label, type='default', style={} }) {
  const c = colors[type] || colors.default
  return <span style={{ padding:'3px 10px', borderRadius:20, fontSize:12, fontWeight:600, ...c, ...style }}>{label}</span>
}
