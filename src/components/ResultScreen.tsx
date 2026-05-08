import { Player } from '../types'

interface Props {
  players: [Player, Player]
  onNewGame: () => void
}

export default function ResultScreen({ players, onNewGame }: Props) {
  const [p1, p2] = players
  const tie = p1.score === p2.score
  const winner = tie ? null : p1.score > p2.score ? p1 : p2

  return (
    <div className="screen result-screen">
      <h1 className="game-over-title">המשחק נגמר!</h1>

      <div className="final-scores">
        <div className={`score-card ${!tie && winner === p1 ? 'winner' : ''}`}>
          <div className="score-name">{p1.name}</div>
          <div className="score-number">{p1.score}</div>
          <div className="score-label">נקודות</div>
          {!tie && winner === p1 && <div className="crown">👑</div>}
        </div>

        <div className="score-divider">VS</div>

        <div className={`score-card ${!tie && winner === p2 ? 'winner' : ''}`}>
          <div className="score-name">{p2.name}</div>
          <div className="score-number">{p2.score}</div>
          <div className="score-label">נקודות</div>
          {!tie && winner === p2 && <div className="crown">👑</div>}
        </div>
      </div>

      <div className="winner-announcement">
        {tie
          ? '🤝 תיקו! שניכם חרטטנים!'
          : `🎉 ${winner!.name} ניצח!`}
      </div>

      <button className="start-btn" onClick={onNewGame}>
        משחק חדש
      </button>
    </div>
  )
}
