import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { CheckCircle, XCircle, Clock, Trophy, RotateCcw, Home, ChevronDown, ChevronUp } from 'lucide-react'
import { quizAPI } from '../api/client'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

function AnswerReview({ a, idx }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ border:`1px solid ${a.is_correct?'rgba(16,185,129,0.3)':'rgba(239,68,68,0.3)'}`, borderRadius:14, overflow:'hidden', marginBottom:10 }}>
      <button onClick={() => setOpen(p=>!p)} style={{ width:'100%', padding:'14px 18px', background: a.is_correct?'rgba(16,185,129,0.08)':'rgba(239,68,68,0.08)', display:'flex', gap:12, alignItems:'center', cursor:'pointer', border:'none', textAlign:'left' }}>
        <span style={{ flexShrink:0 }}>{a.is_correct ? <CheckCircle size={18} style={{color:'#10b981'}} /> : <XCircle size={18} style={{color:'#ef4444'}} />}</span>
        <span style={{ flex:1, fontSize:14, fontWeight:500, color:'var(--text)' }}>Q{idx+1}: {a.question_text}</span>
        <span style={{ fontSize:12, color: a.is_correct?'#10b981':'#ef4444', fontWeight:600, flexShrink:0 }}>{a.points_earned}/{a.points} pts</span>
        {open ? <ChevronUp size={16} style={{color:'var(--muted)',flexShrink:0}} /> : <ChevronDown size={16} style={{color:'var(--muted)',flexShrink:0}} />}
      </button>
      {open && (
        <div style={{ padding:'14px 18px', background:'var(--surface)', borderTop:'1px solid var(--border)' }}>
          <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:12 }}>
            {a.choices.map(c => (
              <div key={c.id} style={{ display:'flex', gap:10, alignItems:'center', padding:'8px 12px', borderRadius:8,
                background: c.is_correct ? 'rgba(16,185,129,0.1)' : c.id === a.selected_choice_id && !c.is_correct ? 'rgba(239,68,68,0.1)' : 'var(--surface2)',
                border:`1px solid ${c.is_correct?'rgba(16,185,129,0.3)':c.id===a.selected_choice_id&&!c.is_correct?'rgba(239,68,68,0.3)':'var(--border)'}`
              }}>
                {c.is_correct ? <CheckCircle size={14} style={{color:'#10b981',flexShrink:0}} /> : c.id===a.selected_choice_id ? <XCircle size={14} style={{color:'#ef4444',flexShrink:0}} /> : <div style={{width:14,flexShrink:0}} />}
                <span style={{ fontSize:13 }}>{c.text}</span>
                {c.id === a.selected_choice_id && <span style={{ marginLeft:'auto', fontSize:11, color:'var(--muted)', flexShrink:0 }}>Your answer</span>}
              </div>
            ))}
          </div>
          {a.explanation && (
            <div style={{ padding:'10px 14px', background:'rgba(99,102,241,0.1)', borderRadius:8, fontSize:13, color:'var(--muted)', borderLeft:'3px solid var(--accent)' }}>
              <strong style={{ color:'var(--accent2)' }}>Explanation: </strong>{a.explanation}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function ResultPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    quizAPI.attemptDetail(id).then(r => setResult(r.data)).catch(() => navigate('/dashboard')).finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner text="Loading results..." />
  if (!result) return null

  const passed = result.is_passed
  const mins = Math.floor(result.time_taken / 60)
  const secs = result.time_taken % 60

  return (
    <div style={{ maxWidth:800, margin:'0 auto', padding:'2rem 1.5rem 6rem' }}>
      {/* Hero result */}
      <div className="fade-up" style={{ textAlign:'center', marginBottom:'2.5rem' }}>
        <div style={{ width:100, height:100, margin:'0 auto 1.5rem', borderRadius:'50%', background: passed?'rgba(16,185,129,0.15)':'rgba(239,68,68,0.15)', display:'flex', alignItems:'center', justifyContent:'center', border:`3px solid ${passed?'#10b981':'#ef4444'}` }}>
          {passed ? <Trophy size={44} style={{color:'#10b981'}} /> : <XCircle size={44} style={{color:'#ef4444'}} />}
        </div>
        <h1 style={{ fontFamily:'Syne', fontSize:34, fontWeight:800, color: passed?'#10b981':'#ef4444', marginBottom:8 }}>
          {passed ? '🎉 You Passed!' : '😞 Not Quite'}
        </h1>
        <p style={{ color:'var(--muted)', fontSize:16 }}>{result.quiz_title}</p>
      </div>

      {/* Score breakdown */}
      <div className="fade-up-2" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(150px, 1fr))', gap:16, marginBottom:'2rem' }}>
        {[
          { label:'Score', value:`${result.score}%`, color: passed?'#10b981':'#ef4444' },
          { label:'Points', value:`${result.earned_points}/${result.total_points}`, color:'var(--accent2)' },
          { label:'Time', value:`${mins}m ${secs}s`, color:'#f59e0b' },
          { label:'Status', value: passed?'PASSED':'FAILED', color: passed?'#10b981':'#ef4444' },
        ].map(({ label, value, color }) => (
          <Card key={label} style={{ textAlign:'center', padding:'1.2rem' }}>
            <div style={{ fontFamily:'Syne', fontSize:24, fontWeight:800, color }}>{value}</div>
            <div style={{ color:'var(--muted)', fontSize:12, marginTop:4 }}>{label}</div>
          </Card>
        ))}
      </div>

      {/* Score bar */}
      <Card className="fade-up-2" style={{ marginBottom:'2rem' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
          <span style={{ fontWeight:600 }}>Your Score</span>
          <span style={{ color:'var(--muted)', fontSize:13 }}>Pass: {result.quiz?.pass_score || 60}%</span>
        </div>
        <div style={{ background:'var(--surface2)', borderRadius:99, height:12, overflow:'hidden' }}>
          <div style={{ width:`${result.score}%`, height:'100%', borderRadius:99, background: passed?'#10b981':'#ef4444', transition:'width 1s ease' }} />
        </div>
      </Card>

      {/* Actions */}
      <div className="fade-up-3" style={{ display:'flex', gap:12, justifyContent:'center', marginBottom:'2rem', flexWrap:'wrap' }}>
        <Button variant="secondary" onClick={() => navigate('/quizzes')}>
          <Home size={15} /> Browse More
        </Button>
        <Button onClick={() => navigate(`/quiz/${result.quiz}`)}>
          <RotateCcw size={15} /> Retake Quiz
        </Button>
      </div>

      {/* Detailed review */}
      <div className="fade-up-3">
        <h2 style={{ fontFamily:'Syne', fontSize:20, fontWeight:700, marginBottom:16 }}>📋 Answer Review</h2>
        {result.answers?.map((a, i) => <AnswerReview key={a.question_id} a={a} idx={i} />)}
      </div>
    </div>
  )
}
