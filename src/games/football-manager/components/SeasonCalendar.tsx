import { GameSave, FMScreen } from '../types'

interface Props {
  save: GameSave
  onNavigate: (screen: FMScreen) => void
}

export default function SeasonCalendar({ save, onNavigate }: Props) {
  const { currentSeason, allTeams, humanTeamId } = save

  // קבץ לפי מחזור
  const rounds: Record<number, typeof currentSeason.fixtures> = {}
  for (const f of currentSeason.fixtures) {
    if (!rounds[f.round]) rounds[f.round] = []
    rounds[f.round].push(f)
  }

  const roundNumbers = Object.keys(rounds).map(Number).sort((a, b) => a - b)

  function teamName(id: string): string {
    return allTeams.find(t => t.id === id)?.shortName ?? id
  }

  function isHumanFixture(f: typeof currentSeason.fixtures[0]): boolean {
    return f.homeTeamId === humanTeamId || f.awayTeamId === humanTeamId
  }

  return (
    <div>
      <div style={{ padding: '12px 16px 4px', fontSize: 13, color: 'var(--fm-text-muted)' }}>
        {currentSeason.fixtures.filter(f => f.played).length} / {currentSeason.fixtures.length} משחקים שוחקו
      </div>

      {roundNumbers.map(round => {
        const isCurrentRound = round === currentSeason.currentRound
        const fixtures = rounds[round]

        return (
          <div key={round} className="fm-round-section">
            <div className={`fm-round-header ${isCurrentRound ? 'current-round' : ''}`}>
              מחזור {round} {isCurrentRound ? '← עכשיו' : ''}
            </div>
            {fixtures.map(f => {
              const isHuman = isHumanFixture(f)
              const result = f.result
              const isHome = f.homeTeamId === humanTeamId

              let scoreText = 'טרם שוחק'
              if (result) {
                scoreText = `${result.homeGoals} - ${result.awayGoals}`
              }

              return (
                <div
                  key={f.id}
                  className={`fm-fixture-row ${isHuman ? 'fm-fixture-human' : ''}`}
                  style={isHuman ? { background: 'rgba(16,185,129,0.04)' } : {}}
                >
                  <div
                    className="fm-fixture-home"
                    style={{ fontWeight: f.homeTeamId === humanTeamId ? 800 : 600, color: f.homeTeamId === humanTeamId ? 'var(--fm-green)' : 'var(--fm-text)' }}
                  >
                    {teamName(f.homeTeamId)}
                  </div>
                  <div className={`fm-fixture-score ${!f.played ? 'not-played' : ''}`}>
                    {result ? `${result.homeGoals}:${result.awayGoals}` : '—'}
                  </div>
                  <div
                    className="fm-fixture-away"
                    style={{ fontWeight: f.awayTeamId === humanTeamId ? 800 : 600, color: f.awayTeamId === humanTeamId ? 'var(--fm-green)' : 'var(--fm-text)' }}
                  >
                    {teamName(f.awayTeamId)}
                  </div>
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
