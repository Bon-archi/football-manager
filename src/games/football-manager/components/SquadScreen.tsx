import { useState } from 'react'
import { GameSave, FMScreen, Player, Position } from '../types'
import { calcPlayerOverall, positionLabel } from '../data/playerGenerator'

interface Props {
  save: GameSave
  onNavigate: (screen: FMScreen, data?: unknown) => void
  onSelectPlayer: (playerId: string) => void
}

const POSITION_ORDER: Position[] = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST']
const POSITION_FILTERS = ['הכל', 'שוערים', 'מגנים', 'קשרים', 'חלוצים']

const POS_COLORS: Record<Position, string> = {
  GK:  '#92400e',
  CB:  '#1e40af',
  LB:  '#1d4ed8',
  RB:  '#1d4ed8',
  CDM: '#065f46',
  CM:  '#047857',
  CAM: '#0369a1',
  LW:  '#7c3aed',
  RW:  '#7c3aed',
  ST:  '#b91c1c',
}

function filterCategory(pos: Position, filter: string): boolean {
  if (filter === 'הכל') return true
  if (filter === 'שוערים') return pos === 'GK'
  if (filter === 'מגנים') return ['CB', 'LB', 'RB', 'CDM'].includes(pos)
  if (filter === 'קשרים') return ['CM', 'CAM'].includes(pos)
  if (filter === 'חלוצים') return ['LW', 'RW', 'ST'].includes(pos)
  return true
}

function formStars(form: number): string {
  return '★'.repeat(form) + '☆'.repeat(5 - form)
}

export default function SquadScreen({ save, onNavigate, onSelectPlayer }: Props) {
  const [filter, setFilter] = useState('הכל')
  const [sortBy, setSortBy] = useState<'overall' | 'age' | 'salary'>('overall')

  const humanTeam = save.allTeams.find(t => t.id === save.humanTeamId)!
  const inLineup = new Set(Object.values(humanTeam.tactics.lineup))

  const filtered = humanTeam.players
    .filter(p => filterCategory(p.position, filter))
    .sort((a, b) => {
      if (sortBy === 'overall') return calcPlayerOverall(b) - calcPlayerOverall(a)
      if (sortBy === 'age') return a.age - b.age
      return b.salary - a.salary
    })

  function formatSalary(n: number): string {
    if (n >= 1000) return `₪${(n / 1000).toFixed(0)}K`
    return `₪${n}`
  }

  return (
    <div>
      {/* סינון */}
      <div className="fm-squad-filter">
        {POSITION_FILTERS.map(f => (
          <button
            key={f}
            className={`fm-filter-btn ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* מיון */}
      <div style={{ display: 'flex', gap: 8, padding: '0 16px 12px' }}>
        {(['overall', 'age', 'salary'] as const).map(s => (
          <button
            key={s}
            onClick={() => setSortBy(s)}
            style={{
              background: sortBy === s ? 'rgba(16,185,129,0.15)' : 'var(--fm-surface2)',
              border: `1px solid ${sortBy === s ? 'var(--fm-green)' : 'var(--fm-border)'}`,
              color: sortBy === s ? 'var(--fm-green)' : 'var(--fm-text-muted)',
              padding: '5px 12px',
              borderRadius: 20,
              fontSize: 12,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {s === 'overall' ? 'דירוג' : s === 'age' ? 'גיל' : 'שכר'}
          </button>
        ))}
      </div>

      {/* רשימת שחקנים */}
      {filtered.map(player => {
        const overall = calcPlayerOverall(player)
        const isInLineup = inLineup.has(player.id)
        const isInjured = player.injuredUntilRound !== undefined

        return (
          <div
            key={player.id}
            className="fm-player-row"
            onClick={() => onSelectPlayer(player.id)}
          >
            <div
              className="fm-player-pos-badge"
              style={{ background: POS_COLORS[player.position] + '30', color: POS_COLORS[player.position], borderColor: POS_COLORS[player.position] + '50' }}
            >
              {player.position}
            </div>

            <div className="fm-player-info">
              <div className="fm-player-name">
                {isInjured ? '🏥 ' : isInLineup ? '✅ ' : ''}{player.name}
              </div>
              <div className="fm-player-meta">
                {positionLabel(player.position)} · גיל {player.age} · {player.nationality}
              </div>
              <div className="fm-form-stars" style={{ fontSize: 11, marginTop: 2 }}>
                {formStars(player.form)}
              </div>
            </div>

            <div className="fm-player-right">
              <div className="fm-player-overall">{overall}</div>
              <div className="fm-player-salary">{formatSalary(player.salary)}</div>
            </div>
          </div>
        )
      })}

      {filtered.length === 0 && (
        <div className="fm-empty-state">אין שחקנים בקטגוריה זו</div>
      )}
    </div>
  )
}
