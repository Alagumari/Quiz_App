import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Filter, Clock, Users, Star, BookOpen } from 'lucide-react'
import { quizAPI } from '../api/client'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'
import Button from '../components/ui/Button'

function QuizCard({ quiz }) {
  return (
    <Card hover style={{ display:'flex', flexDirection:'column', gap:12 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div style={{ flex:1 }}>
          <div style={{ display:'flex', gap:8, marginBottom:8, flexWrap:'wrap' }}>
            <Badge label={quiz.difficulty} type={quiz.difficulty} />
            {quiz.is_featured && <Badge label="⭐ Featured" type="default" />}
          </div>
          <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:17, lineHeight:1.3, marginBottom:6 }}>{quiz.title}</h3>
          <p style={{ color:'var(--muted)', fontSize:13, lineHeight:1.5, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{quiz.description}</p>
        </div>
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:16, color:'var(--muted)', fontSize:13, paddingTop:8, borderTop:'1px solid var(--border)' }}>
        <span style={{ display:'flex', gap:5, alignItems:'center' }}><BookOpen size={13} /> {quiz.question_count} Qs</span>
        <span style={{ display:'flex', gap:5, alignItems:'center' }}><Clock size={13} /> {quiz.time_limit}m</span>
        <span style={{ display:'flex', gap:5, alignItems:'center' }}><Users size={13} /> {quiz.total_attempts} plays</span>
        {quiz.average_score > 0 && <span style={{ display:'flex', gap:5, alignItems:'center' }}><Star size={13} /> {quiz.average_score}% avg</span>}
        <span style={{ marginLeft:'auto', fontSize:12, color:'var(--muted)' }}>by {quiz.creator_name}</span>
      </div>
      {quiz.category && (
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <span style={{ fontSize:12, padding:'3px 10px', borderRadius:20, background:'var(--surface2)', color:'var(--muted)' }}>
            {quiz.category.icon} {quiz.category.name}
          </span>
          <Link to={`/quiz/${quiz.id}`} style={{ padding:'8px 18px', background:'var(--accent)', borderRadius:8, color:'#fff', textDecoration:'none', fontSize:13, fontWeight:600 }}>
            Start →
          </Link>
        </div>
      )}
    </Card>
  )
}

export default function QuizListPage() {
  const [quizzes, setQuizzes] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryFilter = searchParams.get('category') || ''
  const diffFilter = searchParams.get('difficulty') || ''

  const fetchQuizzes = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (categoryFilter) params.category = categoryFilter
      if (diffFilter) params.difficulty = diffFilter
      const { data } = await quizAPI.list(params)
     setQuizzes(Array.isArray(data) ? data : data.results || [])
    } finally { setLoading(false) }
  }

 useEffect(() => {
  quizAPI.categories()
    .then(r => setCategories(Array.isArray(r.data) ? r.data : r.data.results || []))
    .catch(() => setCategories([]))
}, [])
  useEffect(() => { fetchQuizzes() }, [categoryFilter, diffFilter])

  const handleSearch = e => { e.preventDefault(); fetchQuizzes() }

  const setFilter = (key, val) => {
    const p = new URLSearchParams(searchParams)
    if (val) p.set(key, val); else p.delete(key)
    setSearchParams(p)
  }

  return (
    <div style={{ maxWidth:1100, margin:'0 auto', padding:'2rem 1.5rem 6rem' }}>
      <div className="fade-up" style={{ marginBottom:'2rem' }}>
        <h1 style={{ fontFamily:'Syne', fontSize:30, fontWeight:800 }}>Browse Quizzes</h1>
        <p style={{ color:'var(--muted)', marginTop:4 }}>Discover and test your knowledge</p>
      </div>

      {/* Search */}
      <div className="fade-up-2" style={{ marginBottom:'1.5rem' }}>
        <form onSubmit={handleSearch} style={{ display:'flex', gap:10 }}>
          <div style={{ flex:1, position:'relative' }}>
            <Search size={16} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--muted)' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search quizzes..." style={{ width:'100%', padding:'10px 14px 10px 42px', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, color:'var(--text)', fontSize:14, outline:'none', fontFamily:'DM Sans' }} />
          </div>
          <Button type="submit">Search</Button>
        </form>
      </div>

      {/* Filters */}
      <div className="fade-up-3" style={{ display:'flex', gap:8, marginBottom:'1.5rem', flexWrap:'wrap' }}>
        {/* Category pills */}
        <button onClick={() => setFilter('category','')} style={{ padding:'6px 14px', borderRadius:20, fontSize:13, fontWeight:500, border:'1px solid', borderColor: !categoryFilter ? 'var(--accent)' : 'var(--border)', background: !categoryFilter ? 'rgba(99,102,241,0.15)' : 'var(--surface)', color: !categoryFilter ? 'var(--accent2)' : 'var(--muted)', cursor:'pointer' }}>All</button>
        {categories.map(c => (
          <button key={c.id} onClick={() => setFilter('category', c.id)} style={{ padding:'6px 14px', borderRadius:20, fontSize:13, fontWeight:500, border:'1px solid', borderColor: categoryFilter == c.id ? 'var(--accent)' : 'var(--border)', background: categoryFilter == c.id ? 'rgba(99,102,241,0.15)' : 'var(--surface)', color: categoryFilter == c.id ? 'var(--accent2)' : 'var(--muted)', cursor:'pointer' }}>
            {c.icon} {c.name}
          </button>
        ))}
        <div style={{ width:1, background:'var(--border)', margin:'0 4px' }} />
        {['easy','medium','hard'].map(d => (
          <button key={d} onClick={() => setFilter('difficulty', diffFilter===d ? '' : d)} style={{ padding:'6px 14px', borderRadius:20, fontSize:13, fontWeight:500, border:'1px solid', borderColor: diffFilter===d ? 'var(--accent)' : 'var(--border)', background: diffFilter===d ? 'rgba(99,102,241,0.15)' : 'var(--surface)', color: diffFilter===d ? 'var(--accent2)' : 'var(--muted)', cursor:'pointer', textTransform:'capitalize' }}>{d}</button>
        ))}
      </div>

      {loading ? <Spinner text="Loading quizzes..." /> : (
        quizzes.length === 0 ? (
          <Card style={{ textAlign:'center', padding:'4rem' }}>
            <BookOpen size={48} style={{ color:'var(--muted)', margin:'0 auto 1rem' }} />
            <p style={{ color:'var(--muted)', fontSize:16 }}>No quizzes found.</p>
          </Card>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(320px, 1fr))', gap:16 }}>
            {quizzes.map(q => <QuizCard key={q.id} quiz={q} />)}
          </div>
        )
      )}
    </div>
  )
}
