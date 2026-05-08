interface Props {
  onSelectHartetoni: () => void
  onSelectTicTacToe: () => void
  onSelectFootballManager: () => void
}

export default function HomeScreen({ onSelectHartetoni, onSelectTicTacToe, onSelectFootballManager }: Props) {
  return (
    <div className="screen home-screen">
      <h1 className="logo home-logo">🎮 משחקים</h1>
      <p className="home-subtitle">בחר משחק להתחיל</p>
      <div className="game-choices">
        <button className="game-choice-card" onClick={onSelectHartetoni}>
          <span className="game-choice-icon">🎭</span>
          <span className="game-choice-name">חרטטוני</span>
          <span className="game-choice-desc">ענה תשובות שגויות וצבור נקודות</span>
        </button>
        <button className="game-choice-card" onClick={onSelectTicTacToe}>
          <span className="game-choice-icon">❌⭕</span>
          <span className="game-choice-name">איקס עיגול</span>
          <span className="game-choice-desc">שחק 3 ברצף נגד חבר</span>
        </button>
        <button className="game-choice-card" onClick={onSelectFootballManager}>
          <span className="game-choice-icon">⚽</span>
          <span className="game-choice-name">מנהל על</span>
          <span className="game-choice-desc">נהל קבוצה בליגת העל הישראלית</span>
        </button>
      </div>
    </div>
  )
}
