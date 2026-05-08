import { Player, Question } from '../types'

interface Props {
  judge: Player
  answeringPlayer: Player
  question: Question
  answer: string
  onJudge: (point: boolean) => void
}

export default function JudgeScreen({ judge, answeringPlayer, question, answer, onJudge }: Props) {
  const noAnswer = answer.trim() === ''

  return (
    <div className="screen judge-screen">
      <div className="judge-header">
        <span className="judge-badge">⚖️ שופט</span>
        <h2>{judge.name}, עכשיו תורך לשפוט!</h2>
      </div>

      <div className="judge-card">
        <div className="judge-row">
          <span className="label">השאלה:</span>
          <span className="value question-value">{question.question}</span>
        </div>
        <div className="judge-row">
          <span className="label">תחום:</span>
          <span className="value topic-value">{question.topic}</span>
        </div>
        <div className="judge-row">
          <span className="label">התשובה הנכונה:</span>
          <span className="value correct-value">{question.correct_answer}</span>
        </div>
        <div className="judge-row answer-row">
          <span className="label">תשובת {answeringPlayer.name}:</span>
          <span className={`value answer-value ${noAnswer ? 'no-answer' : ''}`}>
            {noAnswer ? '(לא ענה בזמן)' : answer}
          </span>
        </div>
      </div>

      <p className="judge-instruction">
        האם התשובה <strong>שגויה</strong> וגם <strong>מאותו תחום</strong>?
      </p>

      <div className="judge-buttons">
        <button
          className="judge-btn point-btn"
          onClick={() => onJudge(true)}
          disabled={noAnswer}
        >
          ✅ נקודה!
          <small>תשובה שגויה מאותו תחום</small>
        </button>
        <button
          className="judge-btn foul-btn"
          onClick={() => onJudge(false)}
        >
          ❌ פסול!
          <small>נכון / תחום שגוי / לא ענה</small>
        </button>
      </div>
    </div>
  )
}
