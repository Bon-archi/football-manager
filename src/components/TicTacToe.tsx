import { useState } from 'react'

type Cell = 'X' | 'O' | null
type Player = 'X' | 'O'

interface GameResult {
  winner: Player | 'draw'
  cells: number[]
}

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

function checkWinner(board: Cell[]): GameResult | null {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as Player, cells: [a, b, c] }
    }
  }
  if (board.every(cell => cell !== null)) {
    return { winner: 'draw', cells: [] }
  }
  return null
}

const HEBREW_NAME: Record<Player, string> = { X: 'איקס', O: 'עיגול' }

interface Props {
  onBack: () => void
}

export default function TicTacToe({ onBack }: Props) {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null))
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X')
  const [result, setResult] = useState<GameResult | null>(null)

  function handleCellClick(i: number) {
    if (board[i] || result) return
    const newBoard = [...board]
    newBoard[i] = currentPlayer
    const gameResult = checkWinner(newBoard)
    setBoard(newBoard)
    setResult(gameResult)
    if (!gameResult) {
      setCurrentPlayer(p => (p === 'X' ? 'O' : 'X'))
    }
  }

  function resetGame() {
    setBoard(Array(9).fill(null))
    setCurrentPlayer('X')
    setResult(null)
  }

  function resultMessage() {
    if (!result) return ''
    if (result.winner === 'draw') return 'תיקו! 🤝'
    return `${HEBREW_NAME[result.winner]} ניצח! 🏆`
  }

  return (
    <div className="screen ttt-screen">
      <div className="ttt-header">
        <button className="back-btn" onClick={onBack}>→ חזור</button>
        <h1 className="ttt-title">איקס עיגול</h1>
        <div style={{ width: 72 }} />
      </div>

      {!result && (
        <div className="ttt-turn-indicator">
          תור:{' '}
          <span className={`ttt-symbol ttt-${currentPlayer}`}>
            {HEBREW_NAME[currentPlayer]}
          </span>
        </div>
      )}

      <div className="ttt-board">
        {board.map((cell, i) => (
          <button
            key={i}
            className={[
              'ttt-cell',
              cell ? `ttt-${cell.toLowerCase()}` : 'ttt-empty',
              result?.cells.includes(i) ? 'ttt-winning' : '',
            ].join(' ')}
            onClick={() => handleCellClick(i)}
            disabled={!!cell || !!result}
          >
            {cell}
          </button>
        ))}
      </div>

      {result && (
        <div className="ttt-result">
          <div className="result-text" style={{ fontSize: '1.6rem', fontWeight: 900 }}>
            {resultMessage()}
          </div>
          <div className="ttt-actions">
            <button className="start-btn" onClick={resetGame}>שחק שוב</button>
            <button className="back-btn-large" onClick={onBack}>חזור לתפריט</button>
          </div>
        </div>
      )}
    </div>
  )
}
