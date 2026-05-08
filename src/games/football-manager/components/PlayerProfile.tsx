import { GameSave, Player } from '../types'
import { calcPlayerOverall, positionLabel } from '../data/playerGenerator'

interface Props {
  save: GameSave
  playerId: string
  onBack: () => void
  onSell?: (playerId: string) => void
}

const STAT_LABELS: Record<string, string> = {
  pace: 'מהירות',
  dribbling: 'כדרור',
  passing: 'מסירה',
  defending: 'הגנה',
  shooting: 'בעיטה',
  strength: 'כוח',
  mentality: 'מנטליות',
}

function statColor(val: number): string {
  if (val >= 80) return '#10b981'
  if (val >= 65) return '#f59e0b'
  if (val >= 50) return '#3b82f6'
  return '#ef4444'
}

function formatValue(n: number): string {
  if (n >= 1_000_000) return `₪${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1000) return `₪${(n / 1000).toFixed(0)}K`
  return `₪${n}`
}

export default function PlayerProfile({ save, playerId, onBack, onSell }: Props) {
  const humanTeam = save.allTeams.find(t => t.id === save.humanTeamId)!
  const player = humanTeam.players.find(p => p.id === playerId)

  if (!player) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--fm-text-muted)' }}>
        שחקן לא נמצא
        <br />
        <button className="fm-back-btn" onClick={onBack} style={{ marginTop: 16 }}>חזור</button>
      </div>
    )
  }

  const overall = calcPlayerOverall(player)
  const stats = player.stats
  const inLineup = Object.values(humanTeam.tactics.lineup).includes(playerId)

  return (
    <div>
      {/* Hero */}
      <div className="fm-profile-hero">
        <div className="fm-profile-avatar">
          {player.position === 'GK' ? '🧤' : player.position === 'ST' ? '⚡' : '⚽'}
        </div>
        <div className="fm-profile-name">{player.name}</div>
        <div className="fm-profile-pos-nat">
          {positionLabel(player.position)} · גיל {player.age} · {player.nationality}
        </div>
        <div className="fm-profile-overall">{overall}</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
          {inLineup && <span className="fm-pill fm-pill-green">בהרכב</span>}
          {player.injuredUntilRound !== undefined && <span className="fm-pill fm-pill-red">פצוע</span>}
          <span className="fm-pill fm-pill-gold">{'★'.repeat(player.form)}{'☆'.repeat(5 - player.form)}</span>
          <span className="fm-pill fm-pill-blue">פוטנציאל {player.potential}</span>
        </div>
      </div>

      {/* מידע כספי */}
      <div style={{ display: 'flex', padding: '14px 16px', gap: 16, borderBottom: '1px solid var(--fm-border)' }}>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: 'var(--fm-text-muted)', marginBottom: 4 }}>ערך שוק</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--fm-gold)' }}>{formatValue(player.value)}</div>
        </div>
        <div style={{ flex: 1, textAlign: 'center', borderRight: '1px solid var(--fm-border)' }}>
          <div style={{ fontSize: 11, color: 'var(--fm-text-muted)', marginBottom: 4 }}>שכר חודשי</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--fm-text)' }}>{formatValue(player.salary)}</div>
        </div>
        <div style={{ flex: 1, textAlign: 'center', borderRight: '1px solid var(--fm-border)' }}>
          <div style={{ fontSize: 11, color: 'var(--fm-text-muted)', marginBottom: 4 }}>עייפות</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: player.fatigue > 70 ? 'var(--fm-red)' : player.fatigue > 40 ? 'var(--fm-gold)' : 'var(--fm-green)' }}>
            {player.fatigue}%
          </div>
        </div>
      </div>

      {/* סטטיסטיקות */}
      <div style={{ padding: '14px 16px' }}>
        <div className="fm-card-title" style={{ marginBottom: 12 }}>יכולות</div>
        {Object.entries(stats).map(([key, val]) => (
          <div key={key} style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 13, color: 'var(--fm-text-muted)' }}>{STAT_LABELS[key] ?? key}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: statColor(val) }}>{val}</span>
            </div>
            <div className="fm-stat-bar-container">
              <div
                className="fm-stat-bar"
                style={{ width: `${val}%`, background: statColor(val) }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* סטטיסטיקות עונה */}
      <div style={{ padding: '0 16px 16px' }}>
        <div className="fm-card-title" style={{ marginBottom: 12 }}>עונה נוכחית</div>
        <div className="fm-season-stats">
          <div className="fm-season-stat">
            <div className="fm-season-stat-val">{player.seasonStats.goals}</div>
            <div className="fm-season-stat-label">שערים</div>
          </div>
          <div className="fm-season-stat">
            <div className="fm-season-stat-val">{player.seasonStats.assists}</div>
            <div className="fm-season-stat-label">בישולים</div>
          </div>
          <div className="fm-season-stat">
            <div className="fm-season-stat-val">{player.seasonStats.appearances}</div>
            <div className="fm-season-stat-label">הופעות</div>
          </div>
          {player.position === 'GK' && (
            <div className="fm-season-stat">
              <div className="fm-season-stat-val">{player.seasonStats.cleanSheets}</div>
              <div className="fm-season-stat-label">שער אפס</div>
            </div>
          )}
          <div className="fm-season-stat">
            <div className="fm-season-stat-val" style={{ color: 'var(--fm-gold)' }}>{player.seasonStats.yellowCards}</div>
            <div className="fm-season-stat-label">צהובים</div>
          </div>
          <div className="fm-season-stat">
            <div className="fm-season-stat-val" style={{ color: 'var(--fm-red)' }}>{player.seasonStats.redCards}</div>
            <div className="fm-season-stat-label">אדומים</div>
          </div>
        </div>
      </div>

      {/* כפתור מכירה */}
      {onSell && (
        <div style={{ padding: '0 16px 16px' }}>
          <button
            onClick={() => onSell(playerId)}
            style={{
              width: '100%',
              background: 'transparent',
              border: '1px solid var(--fm-red)',
              color: 'var(--fm-red)',
              padding: '12px',
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            💸 הצע למכירה ({formatValue(player.value)})
          </button>
        </div>
      )}
    </div>
  )
}
