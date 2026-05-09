import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Save, Eye, ChevronDown, ChevronUp } from 'lucide-react'
import { quizAPI } from '../api/client'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import toast from 'react-hot-toast'
import { useEffect } from 'react'

const EMPTY_CHOICE = () => ({ text:'', is_correct:false, order:0 })
const EMPTY_QUESTION = () => ({ text:'', question_type:'mcq', points:1, explanation:'', choices:[EMPTY_CHOICE(),EMPTY_CHOICE(),EMPTY_CHOICE(),EMPTY_CHOICE()] })

export default function CreateQuizPage() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [quiz, setQuiz] = useState({ title:'', description:'', category_id:'', difficulty:'medium', time_limit:20, pass_score:60, is_published:false })
  const [questions, setQuestions] = useState([EMPTY_QUESTION()])
  const [saving, setSaving] = useState(false)
  const [openQ, setOpenQ] = useState(0)

  useEffect(() => {
  quizAPI.categories()
    .then(r => setCategories(Array.isArray(r.data) ? r.data : r.data.results || []))
    .catch(() => setCategories([]))
}, [])

  const setQ = field => e => setQuiz(p => ({ ...p, [field]: e.target.value }))

  const addQuestion = () => { setQuestions(p => [...p, EMPTY_QUESTION()]); setOpenQ(questions.length) }
  const removeQuestion = i => setQuestions(p => p.filter((_,j) => j!==i))
  const updateQuestion = (i, field, val) => setQuestions(p => p.map((q,j) => j===i ? {...q,[field]:val} : q))
  const updateChoice = (qi, ci, field, val) => setQuestions(p => p.map((q,j) => j!==qi ? q : {...q, choices:q.choices.map((c,k) => k===ci ? {...c,[field]:val} : c)}))
  const markCorrect = (qi, ci) => setQuestions(p => p.map((q,j) => j!==qi ? q : {...q, choices:q.choices.map((c,k) => ({...c,is_correct:k===ci}))}))
  const addChoice = qi => setQuestions(p => p.map((q,j) => j===qi ? {...q,choices:[...q.choices,EMPTY_CHOICE()]} : q))
  const removeChoice = (qi,ci) => setQuestions(p => p.map((q,j) => j===qi ? {...q,choices:q.choices.filter((_,k)=>k!==ci)} : q))

  const handleSave = async (publish=false) => {
    if (!quiz.title.trim()) return toast.error('Quiz title required')
    if (questions.some(q => !q.text.trim())) return toast.error('All questions must have text')
    setSaving(true)
    try {
      const quizData = { ...quiz, is_published: publish }
      const { data: createdQuiz } = await quizAPI.create(quizData)
      for (let i=0; i<questions.length; i++) {
        const q = { ...questions[i], order:i+1, choices:questions[i].choices.map((c,j)=>({...c,order:j+1})) }
        await quizAPI.createQuestion(createdQuiz.id, q)
      }
      if (publish) { await quizAPI.update(createdQuiz.id, { is_published:true }) }
      toast.success(publish ? 'Quiz published!' : 'Quiz saved as draft!')
      navigate(`/quiz/${createdQuiz.id}`)
    } catch (e) { toast.error('Failed to save quiz') } finally { setSaving(false) }
  }

  const labelStyle = { fontSize:13, fontWeight:500, color:'var(--muted)', display:'block', marginBottom:6 }
  const selectStyle = { width:'100%', padding:'10px 14px', background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:10, color:'var(--text)', fontSize:14, outline:'none', fontFamily:'DM Sans' }

  return (
    <div style={{ maxWidth:800, margin:'0 auto', padding:'2rem 1.5rem 6rem' }}>
      <div className="fade-up" style={{ marginBottom:'2rem' }}>
        <h1 style={{ fontFamily:'Syne', fontSize:28, fontWeight:800 }}>Create New Quiz</h1>
        <p style={{ color:'var(--muted)', marginTop:4 }}>Build an engaging quiz for your students</p>
      </div>

      {/* Quiz Info */}
      <Card className="fade-up" style={{ marginBottom:20, display:'flex', flexDirection:'column', gap:16 }}>
        <h2 style={{ fontFamily:'Syne', fontWeight:700, fontSize:17 }}>Quiz Details</h2>
        <Input label="Quiz Title *" placeholder="e.g. Python Fundamentals" value={quiz.title} onChange={setQ('title')} />
        <div>
          <label style={labelStyle}>Description</label>
          <textarea placeholder="What will students learn from this quiz?" value={quiz.description} onChange={e => setQuiz(p=>({...p,description:e.target.value}))} rows={3} style={{...selectStyle, resize:'vertical'}} />
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(160px,1fr))', gap:14 }}>
          <div>
            <label style={labelStyle}>Category</label>
            <select value={quiz.category_id} onChange={setQ('category_id')} style={selectStyle}>
              <option value="">No category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Difficulty</label>
            <select value={quiz.difficulty} onChange={setQ('difficulty')} style={selectStyle}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <Input label="Time Limit (min)" type="number" value={quiz.time_limit} onChange={setQ('time_limit')} min={1} max={180} />
          <Input label="Pass Score (%)" type="number" value={quiz.pass_score} onChange={setQ('pass_score')} min={1} max={100} />
        </div>
      </Card>

      {/* Questions */}
      <h2 className="fade-up" style={{ fontFamily:'Syne', fontWeight:700, fontSize:20, marginBottom:14 }}>Questions ({questions.length})</h2>
      {questions.map((q, qi) => (
        <Card key={qi} className="fade-up" style={{ marginBottom:14, border: openQ===qi ? '1px solid var(--accent)' : '1px solid var(--border)' }}>
          <div style={{ display:'flex', gap:12, alignItems:'center', cursor:'pointer' }} onClick={() => setOpenQ(openQ===qi?-1:qi)}>
            <span style={{ width:30, height:30, background:'var(--accent)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, color:'#fff', fontSize:13, flexShrink:0 }}>{qi+1}</span>
            <span style={{ flex:1, fontWeight:500, color: q.text ? 'var(--text)' : 'var(--muted)', fontSize:14 }}>{q.text || 'Untitled question...'}</span>
            <div style={{ display:'flex', gap:8 }}>
              {questions.length > 1 && <button onClick={e=>{e.stopPropagation();removeQuestion(qi)}} style={{ color:'#ef4444', background:'none', border:'none', cursor:'pointer', padding:4 }}><Trash2 size={15}/></button>}
              {openQ===qi ? <ChevronUp size={18} style={{color:'var(--muted)'}} /> : <ChevronDown size={18} style={{color:'var(--muted)'}} />}
            </div>
          </div>

          {openQ === qi && (
            <div style={{ marginTop:16, display:'flex', flexDirection:'column', gap:14 }}>
              <div>
                <label style={labelStyle}>Question Text *</label>
                <textarea value={q.text} onChange={e => updateQuestion(qi,'text',e.target.value)} rows={2} placeholder="Enter your question..." style={{...selectStyle,resize:'vertical'}} />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))', gap:12 }}>
                <div>
                  <label style={labelStyle}>Type</label>
                  <select value={q.question_type} onChange={e => updateQuestion(qi,'question_type',e.target.value)} style={selectStyle}>
                    <option value="mcq">Multiple Choice</option>
                    <option value="true_false">True / False</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Points</label>
                  <input type="number" value={q.points} onChange={e => updateQuestion(qi,'points',parseInt(e.target.value)||1)} min={1} style={{...selectStyle}} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Explanation (optional)</label>
                <input value={q.explanation} onChange={e => updateQuestion(qi,'explanation',e.target.value)} placeholder="Shown after answering..." style={selectStyle} />
              </div>

              {/* Choices */}
              <div>
                <label style={labelStyle}>Answer Choices (click ✓ to mark correct)</label>
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {q.choices.map((c,ci) => (
                    <div key={ci} style={{ display:'flex', gap:8, alignItems:'center' }}>
                      <button onClick={() => markCorrect(qi,ci)} style={{ width:32, height:32, borderRadius:8, border:`2px solid ${c.is_correct?'#10b981':'var(--border)'}`, background:c.is_correct?'rgba(16,185,129,0.15)':'transparent', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:c.is_correct?'#10b981':'var(--muted)', flexShrink:0, fontWeight:700, fontSize:16 }}>✓</button>
                      <input value={c.text} onChange={e => updateChoice(qi,ci,'text',e.target.value)} placeholder={`Choice ${ci+1}`} style={{...selectStyle, flex:1, border:`1px solid ${c.is_correct?'rgba(16,185,129,0.5)':'var(--border)'}`}} />
                      {q.choices.length > 2 && <button onClick={() => removeChoice(qi,ci)} style={{ color:'#ef4444', background:'none', border:'none', cursor:'pointer', padding:4, flexShrink:0 }}><Trash2 size={14}/></button>}
                    </div>
                  ))}
                  {q.question_type==='mcq' && q.choices.length < 6 && (
                    <button onClick={() => addChoice(qi)} style={{ padding:'8px', background:'var(--surface2)', border:'1px dashed var(--border)', borderRadius:8, color:'var(--muted)', cursor:'pointer', fontSize:13, display:'flex', alignItems:'center', gap:6, justifyContent:'center' }}>
                      <Plus size={14} /> Add Choice
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </Card>
      ))}

      <button onClick={addQuestion} style={{ width:'100%', padding:'14px', background:'var(--surface)', border:'2px dashed var(--border)', borderRadius:14, color:'var(--muted)', cursor:'pointer', fontSize:14, display:'flex', alignItems:'center', gap:8, justifyContent:'center', marginBottom:'2rem' }}>
        <Plus size={18} /> Add Question
      </button>

      {/* Save Buttons */}
      <div style={{ display:'flex', gap:12, justifyContent:'flex-end', flexWrap:'wrap' }}>
        <Button variant="secondary" onClick={() => handleSave(false)} loading={saving}>
          <Save size={15} /> Save Draft
        </Button>
        <Button onClick={() => handleSave(true)} loading={saving}>
          <Eye size={15} /> Publish Quiz
        </Button>
      </div>
    </div>
  )
}
