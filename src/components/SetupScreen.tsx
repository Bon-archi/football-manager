import { useState } from 'react'
import { Player } from '../types'

interface Props {
  onStart: (players: [Player, Player], totalRounds: number) => void
}

export default function SetupScreen({ onStart }: Props) {
  const [name1, setName1] = useState('')
  const [name2, setName2] = useState('')
  const [rounds, setRounds] = useState(10)

  const canStart = name1.trim().length > 0 && name2.trim().length > 0

  function handleStart() {
    if (!canStart) return
    onStart(
      [
        { name: name1.trim(), score: 0 },
        { name: name2.trim(), score: 0 },
      ],
      rounds
    )
  }

  return (
    <div className="screen setup-screen">
      <div className="logo">חרטטוני</div>
      <p className="subtitle">ענה תשובות <strong>שגויות</strong> — וצבור נקודות!</p>

      <div className="setup-form">
        <div className="player-input">
          <label>שחקן 1</label>
          <input
            type="text"
            placeholder="הכנס שם..."
            value={name1}
            onChange={e => setName1(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleStart()}
            maxLength={20}
            autoFocus
          />
        </div>

        <div className="vs-badge">VS</div>

        <div className="player-input">
          <label>שחקן 2</label>
          <input
            type="text"
            placeholder="הכנס שם..."
            value={name2}
            onChange={e => setName2(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleStart()}
            maxLength={20}
          />
        </div>

        <div className="rounds-selector">
          <label>מספר סבבים</label>
          <div className="rounds-options">
            {[6, 10, 14].map(r => (
              <button
                key={r}
                className={`round-btn ${rounds === r ? 'active' : ''}`}
                onClick={() => setRounds(r)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <button
          className="start-btn"
          onClick={handleStart}
          disabled={!canStart}
        >
          התחל משחק!
        </button>
      </div>

      <div className="rules-hint">
        <strong>כיצד משחקים?</strong>
        <ul>
          <li>כל שחקן מקבל שאלה ועונה תשובה <em>שגויה</em> מאותו תחום</li>
          <li>היריב שופט: נקודה או פסול</li>
          <li>תשובה נכונה = פסול! תשובה שגויה מתחום אחר = פסול!</li>
        </ul>
      </div>
    </div>
  )
}
