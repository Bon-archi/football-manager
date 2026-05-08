import { useState, useEffect, useRef } from 'react'
import { Player, Question } from '../types'

interface Props {
  currentPlayer: Player
  question: Question
  roundNumber: number
  totalRounds: number
  onSubmit: (answer: string) => void
}

const TIMER_SECONDS = 10

export default function GameScreen({ currentPlayer, question, roundNumber, totalRounds, onSubmit }: Props) {
  const [answer, setAnswer] = useState('')
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS)
  const [submitted, setSubmitted] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setAnswer('')
    setTimeLeft(TIMER_SECONDS)
    setSubmitted(false)
    setTimeout(() => inputRef.current?.focus(), 100)
  }, [question.id])

  useEffect(() => {
    if (submitted) return
    if (timeLeft <= 0) {
      setSubmitted(true)
      onSubmit('')
      return
    }
    const t = setTimeout(() => setTimeLeft(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft, submitted, onSubmit])

  function handleSubmit() {
    if (submitted) return
    setSubmitted(true)
    onSubmit(answer.trim())
  }

  const pct = (timeLeft / TIMER_SECONDS) * 100
  const timerClass = timeLeft <= 3 ? 'danger' : timeLeft <= 6 ? 'warning' : 'safe'

  return (
    <div className="screen game-screen">
      <div className="game-header">
        <span className="round-counter">סבב {roundNumber} / {totalRounds}</span>
        <span className="current-player-name">{currentPlayer.name}</span>
      </div>

      <div className={`timer-bar ${timerClass}`}>
        <div className="timer-fill" style={{ width: `${pct}%` }} />
        <span className="timer-text">{timeLeft}</span>
      </div>

      <div className="topic-badge">{question.topic}</div>

      <div className="question-card">
        <p className="question-text">{question.question}</p>
      </div>

      <p className="instruction">ענה תשובה <strong>שגויה</strong> — אבל מאותו תחום!</p>

      <div className="answer-area">
        <input
          ref={inputRef}
          type="text"
          className="answer-input"
          placeholder="התשובה השגויה שלך..."
          value={answer}
          onChange={e => setAnswer(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !submitted && handleSubmit()}
          disabled={submitted}
          maxLength={80}
        />
        <button
          className="submit-btn"
          onClick={handleSubmit}
          disabled={submitted}
        >
          {submitted ? 'נשלח...' : 'שלח תשובה'}
        </button>
      </div>
    </div>
  )
}
