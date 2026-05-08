import { useState } from 'react'
import { GameSave, Formation, PlayStyle, Position, Team } from '../types'
import { FORMATION_POSITIONS } from '../engine/aiEngine'
import { calcPlayerOverall, positionLabel } from '../data/playerGenerator'

interface Props {
  save: GameSave
  onSave: (updatedTeam: Team) => void
}

const FORMATIONS: Formation[] = ['4-4-2', '4-3-3', '3-5-2', '5-3-2', '4-2-3-1']

// מיקומי שחקנים על המגרש (x%, y%) — מהימין לשמאל (RTL)
const PITCH_POSITIONS: Record<Formation, { pos: Position; x: number; y: number }[]> = {
  '4-4-2': [
    { pos: 'GK',  x: 50, y: 88 },
    { pos: 'RB',  x: 80, y: 72 }, { pos: 'CB',  x: 60, y: 72 }, { pos: 'CB',  x: 40, y: 72 }, { pos: 'LB',  x: 20, y: 72 },
    { pos: 'RW',  x: 80, y: 50 }, { pos: 'CM',  x: 60, y: 50 }, { pos: 'CM',  x: 40, y: 50 }, { pos: 'LW',  x: 20, y: 50 },
    { pos: 'ST',  x: 38, y: 22 }, { pos: 'ST',  x: 62, y: 22 },
  ],
  '4-3-3': [
    { pos: 'GK',  x: 50, y: 88 },
    { pos: 'RB',  x: 80, y: 72 }, { pos: 'CB',  x: 60, y: 72 }, { pos: 'CB',  x: 40, y: 72 }, { pos: 'LB',  x: 20, y: 72 },
    { pos: 'CDM', x: 65, y: 52 }, { pos: 'CM',  x: 50, y: 46 }, { pos: 'CAM', x: 35, y: 52 },
    { pos: 'RW',  x: 75, y: 22 }, { pos: 'ST',  x: 50, y: 15 }, { pos: 'LW',  x: 25, y: 22 },
  ],
  '3-5-2': [
    { pos: 'GK',  x: 50, y: 88 },
    { pos: 'CB',  x: 70, y: 72 }, { pos: 'CB',  x: 50, y: 72 }, { pos: 'CB',  x: 30, y: 72 },
    { pos: 'RW',  x: 85, y: 52 }, { pos: 'CDM', x: 65, y: 52 }, { pos: 'CM',  x: 50, y: 46 }, { pos: 'CAM', x: 35, y: 52 }, { pos: 'LW',  x: 15, y: 52 },
    { pos: 'ST',  x: 38, y: 20 }, { pos: 'ST',  x: 62, y: 20 },
  ],
  '5-3-2': [
    { pos: 'GK',  x: 50, y: 88 },
    { pos: 'RB',  x: 85, y: 70 }, { pos: 'CB',  x: 68, y: 73 }, { pos: 'CB',  x: 50, y: 75 }, { pos: 'CB',  x: 32, y: 73 }, { pos: 'LB',  x: 15, y: 70 },
    { pos: 'CM',  x: 65, y: 50 }, { pos: 'CDM', x: 50, y: 46 }, { pos: 'CM',  x: 35, y: 50 },
    { pos: 'ST',  x: 38, y: 20 }, { pos: 'ST',  x: 62, y: 20 },
  ],
  '4-2-3-1': [
    { pos: 'GK',  x: 50, y: 88 },
    { pos: 'RB',  x: 80, y: 72 }, { pos: 'CB',  x: 60, y: 72 }, { pos: 'CB',  x: 40, y: 72 }, { pos: 'LB',  x: 20, y: 72 },
    { pos: 'CDM', x: 60, y: 56 }, { pos: 'CDM', x: 40, y: 56 },
    { pos: 'RW',  x: 75, y: 36 }, { pos: 'CAM', x: 50, y: 34 }, { pos: 'LW',  x: 25, y: 36 },
    { pos: 'ST',  x: 50, y: 15 },
  ],
}

export default function TacticsScreen({ save, onSave }: Props) {
  const humanTeam = save.allTeams.find(t => t.id === save.humanTeamId)!
  const [formation, setFormation] = useState<Formation>(humanTeam.tactics.formation)
  const [style, setStyle] = useState<PlayStyle>(humanTeam.tactics.style)
  const [lineup, setLineup] = useState<Partial<Record<Position, string>>>(humanTeam.tactics.lineup)
  const [showPicker, setShowPicker] = useState<{ slot: number; pos: Position } | null>(null)
  const [saved, setSaved] = useState(false)

  const pitchSlots = PITCH_POSITIONS[formation]

  function getPlayerAtSlot(slotIdx: number): { player: typeof humanTeam.players[0] | null; slotKey: string } {
    const slot = pitchSlots[slotIdx]
    const slotKey = `${slot.pos}_${slotIdx}`
    const pid = lineup[slot.pos]
    const player = pid ? humanTeam.players.find(p => p.id === pid) ?? null : null
    return { player, slotKey }
  }

  function assignPlayer(slotIdx: number, playerId: string) {
    const pos = pitchSlots[slotIdx].pos
    // הסר מכל מיקום אחר אם קיים
    const newLineup = { ...lineup }
    for (const k of Object.keys(newLineup) as Position[]) {
      if (newLineup[k] === playerId) delete newLineup[k]
    }
    newLineup[pos] = playerId
    setLineup(newLineup)
    setShowPicker(null)
  }

  function handleSave() {
    const updatedTeam: Team = {
      ...humanTeam,
      tactics: { ...humanTeam.tactics, formation, style, lineup, substitutes: [] },
    }
    onSave(updatedTeam)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const usedIds = new Set(Object.values(lineup))
  const availableForPicker = showPicker
    ? humanTeam.players
        .filter(p => !usedIds.has(p.id) || lineup[pitchSlots[showPicker.slot].pos] === p.id)
        .sort((a, b) => calcPlayerOverall(b) - calcPlayerOverall(a))
    : []

  const lineupCount = Object.values(lineup).filter(Boolean).length

  return (
    <div>
      {/* סכמה */}
      <div style={{ padding: '12px 16px 4px' }}>
        <div className="fm-card-title">סכמה</div>
      </div>
      <div className="fm-formation-select">
        {FORMATIONS.map(f => (
          <button
            key={f}
            className={`fm-formation-btn ${formation === f ? 'active' : ''}`}
            onClick={() => { setFormation(f); setLineup({}) }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* מגרש */}
      <div className="fm-tactics-pitch">
        {/* קווי מגרש */}
        <svg
          className="fm-pitch-lines"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        >
          <rect x="20" y="5" width="60" height="15" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
          <rect x="30" y="5" width="40" height="8" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
          <circle cx="50" cy="50" r="12" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
          <rect x="20" y="80" width="60" height="15" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
          <rect x="30" y="87" width="40" height="8" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
        </svg>

        {pitchSlots.map((slot, i) => {
          const { player } = getPlayerAtSlot(i)
          const overall = player ? calcPlayerOverall(player) : null
          const isGK = slot.pos === 'GK'

          return (
            <div
              key={`${slot.pos}_${i}`}
              className="fm-pitch-player"
              style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
              onClick={() => setShowPicker({ slot: i, pos: slot.pos })}
            >
              <div className={`fm-pitch-player-circle ${isGK ? 'gk' : ''}`}>
                {player ? (
                  <>
                    <span style={{ fontSize: 8 }}>{overall}</span>
                  </>
                ) : (
                  <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)' }}>{slot.pos}</span>
                )}
              </div>
              <div className="fm-pitch-player-label">
                {player ? player.name.split(' ')[0] : '—'}
              </div>
            </div>
          )
        })}
      </div>

      {/* סגנון */}
      <div style={{ padding: '0 16px 8px' }}>
        <div className="fm-card-title" style={{ marginBottom: 10 }}>סגנון משחק</div>
      </div>
      <div className="fm-style-select">
        {([['attack', '⚡ התקפי'], ['balanced', '⚖️ מאוזן'], ['defend', '🛡️ הגנתי']] as const).map(([val, label]) => (
          <button
            key={val}
            className={`fm-style-btn ${style === val ? 'active' : ''}`}
            onClick={() => setStyle(val)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* שמירה */}
      <div style={{ padding: '0 16px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          <span style={{ fontSize: 13, color: 'var(--fm-text-muted)' }}>שחקנים בהרכב: {lineupCount}/11</span>
          {lineupCount < 11 && <span style={{ fontSize: 12, color: 'var(--fm-gold)' }}>⚠️ הרכב חסר</span>}
        </div>
        <button
          className="fm-btn-primary"
          onClick={handleSave}
          style={{ background: saved ? '#059669' : undefined }}
        >
          {saved ? '✅ נשמר!' : '💾 שמור טקטיקה'}
        </button>
      </div>

      {/* בוחר שחקן */}
      {showPicker && (
        <div className="fm-modal-overlay" onClick={() => setShowPicker(null)}>
          <div className="fm-modal" onClick={e => e.stopPropagation()}>
            <div className="fm-modal-title">בחר שחקן — {positionLabel(showPicker.pos)}</div>
            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {availableForPicker.map(p => (
                <div
                  key={p.id}
                  onClick={() => assignPlayer(showPicker.slot, p.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '10px 0',
                    borderBottom: '1px solid var(--fm-border)',
                    cursor: 'pointer',
                    gap: 12,
                  }}
                >
                  <div style={{
                    width: 34, height: 34, borderRadius: 8,
                    background: 'var(--fm-surface2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10, fontWeight: 800, color: 'var(--fm-text-muted)',
                  }}>
                    {p.position}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--fm-text-muted)' }}>{positionLabel(p.position)} · גיל {p.age}</div>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--fm-gold)' }}>
                    {calcPlayerOverall(p)}
                  </div>
                </div>
              ))}
              {availableForPicker.length === 0 && (
                <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--fm-text-muted)' }}>
                  אין שחקנים זמינים
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
