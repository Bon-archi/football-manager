import { GameSave, FMScreen } from '../types'
import { sortStandings } from '../engine/seasonEngine'

interface Props {
  save: GameSave
  onNavigate: (screen: FMScreen) => void
}

export default function LeagueTable({ save, onNavigate }: Props) {
  const { currentSeason, allTeams, humanTeamId } = save
  const sorted = sortStandings(currentSeason.standings)
  const totalTeams = sorted.length
  const relegationStart = totalTeams - 2

  function getPosClass(pos: number): string {
    if (pos === 1) return 'fm-pos-champion'
    if (pos <= 3) return 'fm-pos-europe'
    if (pos > relegationStart) return 'fm-pos-relegation'
    return ''
  }

  function getRowStyle(teamId: string) {
    if (teamId === humanTeamId) return { background: 'rgba(16,185,129,0.08)', borderRight: '3px solid var(--fm-green)' }
    return {}
  }

  return (
    <div>
      <div style={{ padding: '12px 16px 4px', fontSize: 13, color: 'var(--fm-text-muted)' }}>
        עונה {currentSeason.number} — מחזור {currentSeason.currentRound}/{currentSeason.totalRounds}
      </div>

      <div className="fm-table">
        <div className="fm-table-header">
          <span>#</span>
          <span>קבוצה</span>
          <span style={{ textAlign: 'center' }}>מ</span>
          <span style={{ textAlign: 'center' }}>נ/ת/ה</span>
          <span style={{ textAlign: 'center' }}>הפ</span>
          <span style={{ textAlign: 'center' }}>נק</span>
        </div>

        {sorted.map((standing, i) => {
          const pos = i + 1
          const team = allTeams.find(t => t.id === standing.teamId)
          if (!team) return null
          const diff = standing.goalsFor - standing.goalsAgainst
          const diffStr = diff > 0 ? `+${diff}` : `${diff}`

          return (
            <div
              key={standing.teamId}
              className="fm-table-row"
              style={getRowStyle(standing.teamId)}
              onClick={() => {}}
            >
              <span className={`fm-table-pos ${getPosClass(pos)}`}>{pos}</span>
              <span className="fm-table-team">
                {standing.teamId === humanTeamId ? '👤 ' : ''}{team.shortName}
              </span>
              <span className="fm-table-cell">{standing.played}</span>
              <span className="fm-table-cell" style={{ fontSize: 11 }}>
                {standing.won}/{standing.drawn}/{standing.lost}
              </span>
              <span className="fm-table-cell" style={{ color: diff > 0 ? 'var(--fm-green)' : diff < 0 ? 'var(--fm-red)' : 'var(--fm-text-muted)' }}>
                {diffStr}
              </span>
              <span className="fm-table-pts">{standing.points}</span>
            </div>
          )
        })}
      </div>

      <div className="fm-zone-legend">
        <div className="fm-zone-item">
          <div className="fm-zone-dot" style={{ background: 'var(--fm-gold)' }} />
          אליפות
        </div>
        <div className="fm-zone-item">
          <div className="fm-zone-dot" style={{ background: 'var(--fm-blue)' }} />
          אירופה
        </div>
        <div className="fm-zone-item">
          <div className="fm-zone-dot" style={{ background: 'var(--fm-red)' }} />
          הורדה
        </div>
      </div>
    </div>
  )
}
