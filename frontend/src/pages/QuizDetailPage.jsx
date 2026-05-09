import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Clock, BookOpen, Target, Users, Play, Award, Lock } from 'lucide-react'
import { quizAPI } from '../api/client'
import useAuthStore from '../store/authStore'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import toast from 'react-hot-toast'

export default function QuizDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [quiz, setQuiz] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([quizAPI.detail(id), quizAPI.leaderboard(id)])
      .then(([qr, lr]) => { setQuiz(qr.data); setLeaderboard(lr.data) })
      .catch(() => { toast.error('Quiz not found'); navigate('/quizzes') })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner text="Loading quiz..." />
  if (!quiz) return null

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1.5rem 6rem' }}>

      {/* Title & Badges */}
      <div className="fade-up" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
          {quiz.category && (
            <span style={{ fontSize: 13, padding: '4px 12px', borderRadius: 20, background: 'var(--surface2)', color: 'var(--muted)' }}>
              {quiz.category.icon} {quiz.category.name}
            </span>
          )}
          <Badge label={quiz.difficulty} type={quiz.difficulty} />
          {quiz.is_featured && <Badge label="⭐ Featured" />}
        </div>
        <h1 style={{ fontFamily: 'Syne', fontSize: 32, fontWeight: 800, lineHeight: 1.2, marginBottom: 12 }}>
          {quiz.title}
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 16, lineHeight: 1.6 }}>{quiz.description}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>

        {/* Left — Stats + Questions Preview */}
        <div>
          <div className="fade-up-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: '1.5rem' }}>
            {[
              { icon: BookOpen, label: 'Questions', val: quiz.question_count },
              { icon: Clock,    label: 'Time Limit', val: `${quiz.time_limit} min` },
              { icon: Target,   label: 'Pass Score', val: `${quiz.pass_score}%` },
              { icon: Users,    label: 'Attempts',   val: quiz.total_attempts },
            ].map(({ icon: Icon, label, val }) => (
              <Card key={label} style={{ textAlign: 'center', padding: '1rem' }}>
                <Icon size={20} style={{ color: 'var(--accent)', margin: '0 auto 6px' }} />
                <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 20 }}>{val}</div>
                <div style={{ color: 'var(--muted)', fontSize: 12 }}>{label}</div>
              </Card>
            ))}
          </div>

          <Card className="fade-up-3" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 16, fontSize: 17 }}>
              Questions Preview
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {quiz.questions?.slice(0, 5).map((q, i) => (
                <div key={q.id} style={{ display: 'flex', gap: 12, padding: '10px 14px', background: 'var(--surface2)', borderRadius: 10 }}>
                  <span style={{ color: 'var(--accent2)', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>Q{i + 1}</span>
                  <span style={{ fontSize: 14, color: 'var(--text)' }}>{q.text}</span>
                </div>
              ))}
              {quiz.question_count > 5 && (
                <p style={{ color: 'var(--muted)', fontSize: 13, textAlign: 'center' }}>
                  + {quiz.question_count - 5} more questions...
                </p>
              )}
            </div>
          </Card>
        </div>

        {/* Right — CTA Card + Leaderboard */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {user?.is_instructor ? (
            // ─── Instructor — எந்த quiz-உம் attend பண்ண முடியாது ───
            <Card style={{
              background: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(245,158,11,0.04))',
              border: '1px solid rgba(245,158,11,0.3)',
              textAlign: 'center'
            }}>
              <Lock size={40} style={{ color: '#f59e0b', margin: '0 auto 12px' }} />
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, marginBottom: 8 }}>
                Instructors Cannot Attend
              </h3>
            
              <div style={{
                marginTop: 16, padding: '10px 14px',
                background: 'rgba(245,158,11,0.1)', borderRadius: 10,
                fontSize: 13, color: '#f59e0b', fontWeight: 500
              }}>
                👨‍🏫 Instructor View Only
              </div>
            </Card>
          ) : (
            
            <Card style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(99,102,241,0.05))',
              border: '1px solid rgba(99,102,241,0.3)',
              textAlign: 'center'
            }}>
              <Award size={40} style={{ color: 'var(--accent)', margin: '0 auto 12px' }} />
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, marginBottom: 6 }}>
                Ready to play?
              </h3>
              <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 16 }}>
                Pass score: {quiz.pass_score}% · {quiz.time_limit} minutes
              </p>
              <Button
                onClick={() => navigate(`/quiz/${id}/play`)}
                size="lg"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <Play size={16} /> Start Quiz
              </Button>
            </Card>
          )}

          {/* Leaderboard */}
          {leaderboard.length > 0 && (
            <Card>
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 14, fontSize: 16 }}>
                🏆 Leaderboard
              </h3>
              {leaderboard.slice(0, 8).map((entry, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '8px 0',
                    borderBottom: i < leaderboard.length - 1 ? '1px solid var(--border)' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{
                      width: 22, height: 22, borderRadius: '50%',
                      background: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : i === 2 ? '#cd7c32' : 'var(--surface2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700,
                      color: i < 3 ? '#000' : 'var(--muted)', flexShrink: 0
                    }}>
                      {i + 1}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{entry.username}</span>
                  </div>
                  <span style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--accent2)', fontSize: 15 }}>
                    {entry.score}%
                  </span>
                </div>
              ))}
            </Card>
          )}

        </div>
      </div>
    </div>
  )
}