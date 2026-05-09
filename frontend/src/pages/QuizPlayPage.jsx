import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Clock, ChevronRight, ChevronLeft, Send, AlertCircle } from 'lucide-react'
import { quizAPI } from '../api/client'
import useAuthStore from '../store/authStore'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import toast from 'react-hot-toast'

export default function QuizPlayPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [quiz, setQuiz] = useState(null)
  const [loading, setLoading] = useState(true)
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState({})
  const [timeLeft, setTimeLeft] = useState(0)
  const [startTime] = useState(Date.now())
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    // Instructor-ஐ உடனே block பண்ணு — URL direct type பண்ணினாலும் வர முடியாது
    if (user?.is_instructor) {
      toast.error('Instructors cannot attend quizzes.')
      navigate(`/quiz/${id}`)
      return
    }

    quizAPI.take(id)
      .then(r => {
        setQuiz(r.data)
        setTimeLeft(r.data.time_limit * 60)
      })
      .catch(() => {
        toast.error('Quiz not found')
        navigate('/quizzes')
      })
      .finally(() => setLoading(false))
  }, [id])

  // Countdown Timer
  useEffect(() => {
    if (!quiz || timeLeft <= 0) return
    const t = setInterval(() => {
      setTimeLeft(p => {
        if (p <= 1) { clearInterval(t); handleSubmit(); return 0 }
        return p - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [quiz])

  const handleSubmit = useCallback(async () => {
    if (submitting) return
    setSubmitting(true)
    const timeTaken = Math.round((Date.now() - startTime) / 1000)
    const payload = {
      time_taken: timeTaken,
      answers: Object.entries(answers).map(([questionId, choiceId]) => ({
        question: parseInt(questionId),
        selected_choice: choiceId,
      }))
    }
    try {
      const { data } = await quizAPI.submit(id, payload)
      navigate(`/result/${data.id}`)
    } catch (err) {
      toast.error('Submission failed. Please try again.')
      setSubmitting(false)
    }
  }, [answers, id, startTime, submitting])

  if (loading) return <Spinner text="Loading quiz..." />
  if (!quiz) return null

  const questions = quiz.questions || []
  const q = questions[current]
  const progress = ((current + 1) / questions.length) * 100
  const mins = Math.floor(timeLeft / 60)
  const secs = timeLeft % 60
  const isUrgent = timeLeft < 60
  const answered = Object.keys(answers).length

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '1.5rem' }}>

      {/* Header — Title + Timer */}
      <div style={{
        maxWidth: 800, margin: '0 auto', marginBottom: '1.5rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 12
      }}>
        <div>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18 }}>{quiz.title}</h2>
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>{answered}/{questions.length} answered</p>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 18px', borderRadius: 10,
          background: isUrgent ? 'rgba(239,68,68,0.15)' : 'var(--surface)',
          border: `1px solid ${isUrgent ? 'rgba(239,68,68,0.4)' : 'var(--border)'}`,
          animation: isUrgent ? 'pulse-ring 1s ease infinite' : 'none'
        }}>
          <Clock size={16} style={{ color: isUrgent ? '#ef4444' : 'var(--accent)' }} />
          <span style={{
            fontFamily: 'Syne', fontWeight: 700, fontSize: 18,
            color: isUrgent ? '#ef4444' : 'var(--text)'
          }}>
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ maxWidth: 800, margin: '0 auto', marginBottom: '1.5rem' }}>
        <div style={{ background: 'var(--surface)', borderRadius: 99, height: 6, overflow: 'hidden' }}>
          <div style={{
            width: `${progress}%`, background: 'var(--accent)',
            height: '100%', borderRadius: 99, transition: 'width 0.3s ease'
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: 'var(--muted)' }}>
          <span>Question {current + 1} of {questions.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
      </div>

      {/* Question Card */}
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div
          key={q.id}
          className="fade-up"
          style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 20, padding: '2rem', marginBottom: '1.5rem'
          }}
        >
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: '1.5rem' }}>
            <span style={{
              width: 36, height: 36, background: 'var(--accent)', borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'Syne', fontWeight: 800, color: '#fff', flexShrink: 0
            }}>
              {current + 1}
            </span>
            <h3 style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.4 }}>{q.text}</h3>
          </div>

          {/* Answer Choices */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {q.choices.map(choice => {
              const selected = answers[q.id] === choice.id
              return (
                <button
                  key={choice.id}
                  onClick={() => setAnswers(p => ({ ...p, [q.id]: choice.id }))}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '14px 18px', width: '100%',
                    background: selected ? 'rgba(99,102,241,0.15)' : 'var(--surface2)',
                    border: `2px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 12, cursor: 'pointer', textAlign: 'left',
                    transition: 'all 0.15s',
                    color: selected ? 'var(--accent2)' : 'var(--text)',
                  }}
                >
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%',
                    border: `2px solid ${selected ? 'var(--accent)' : 'var(--muted)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>
                    {selected && <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)' }} />}
                  </div>
                  <span style={{ fontSize: 15, fontWeight: selected ? 600 : 400 }}>{choice.text}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Navigation — Prev / Dots / Next or Submit */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Button variant="ghost" onClick={() => setCurrent(p => Math.max(0, p - 1))} disabled={current === 0}>
            <ChevronLeft size={16} /> Previous
          </Button>

          {/* Question dots */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', flex: 1 }}>
            {questions.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                style={{
                  width: 28, height: 28, borderRadius: '50%', border: '2px solid',
                  borderColor: i === current ? 'var(--accent)' : answers[questions[i].id] ? 'var(--green)' : 'var(--border)',
                  background: i === current ? 'var(--accent)' : answers[questions[i].id] ? 'rgba(16,185,129,0.2)' : 'var(--surface2)',
                  cursor: 'pointer', fontSize: 11, fontWeight: 700,
                  color: i === current ? '#fff' : answers[questions[i].id] ? 'var(--green)' : 'var(--muted)'
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {current < questions.length - 1 ? (
            <Button onClick={() => setCurrent(p => p + 1)}>
              Next <ChevronRight size={16} />
            </Button>
          ) : (
            <Button variant="success" onClick={handleSubmit} loading={submitting}>
              <Send size={15} /> Submit Quiz
            </Button>
          )}
        </div>

        {/* Unanswered warning on last question */}
        {answered < questions.length && current === questions.length - 1 && (
          <div style={{
            marginTop: 16, padding: '12px 16px',
            background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
            borderRadius: 10, display: 'flex', gap: 10, alignItems: 'center'
          }}>
            <AlertCircle size={16} style={{ color: '#f59e0b', flexShrink: 0 }} />
            <span style={{ fontSize: 13, color: '#f59e0b' }}>
              {questions.length - answered} question(s) unanswered. You can still submit.
            </span>
          </div>
        )}
      </div>
    </div>
  )
}