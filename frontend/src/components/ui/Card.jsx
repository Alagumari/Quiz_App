export default function Card({ children, className='', style={}, hover=false, ...props }) {
  return (
    <div style={{
      background:'var(--surface)', border:'1px solid var(--border)', borderRadius:16,
      padding: '1.5rem', transition: hover ? 'all 0.2s' : undefined,
      ...style
    }}
    onMouseEnter={hover ? e => { e.currentTarget.style.borderColor='var(--accent)'; e.currentTarget.style.transform='translateY(-2px)' } : undefined}
    onMouseLeave={hover ? e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.transform='translateY(0)' } : undefined}
    {...props}>
      {children}
    </div>
  )
}
