import { GameSave, FMScreen } from '../types'
import { sortStandings } from '../engine/seasonEngine'

interface Props {
  save: GameSave
  onNavigate: (screen: FMScreen) => void
  onBack: () => void
}

function formatBudget(n: number): string {
  if (n >= 1_000_000) return `₪${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1000) return `₪${(n / 1000).toFixed(0)}K`
  return `₪${n}`
}

export default function Dashboard({ save, onNavigate, onBack }: Props) {
  const { currentSeason, allTeams, humanTeamId, managerName } = save
  const humanTeam = allTeams.find(t => t.id === humanTeamId)!
  const sorted = sortStandings(currentSeason.standings)
  const myPos = sorted.findIndex(s => s.teamId === humanTeamId) + 1
  const myStanding = sorted.find(s => s.teamId === humanTeamId)

  // משחק הבא
  const nextFixture = currentSeason.fixtures.find(
    f => !f.played && (f.homeTeamId === humanTeamId || f.awayTeamId === humanTeamId)
  )
  const nextOpponent = nextFixture
    ? allTeams.find(t => t.id === (nextFixture.homeTeamId === humanTeamId ? nextFixture.awayTeamId : nextFixture.homeTeamId))
    : null
  const isHome = nextFixture?.homeTeamId === humanTeamId

  // תוצאה אחרונה
  const lastFixture = [...currentSeason.fixtures]
    .reverse()
    .find(f => f.played && (f.homeTeamId === humanTeamId || f.awayTeamId === humanTeamId))

  const pendingOffers = currentSeason.pendingOffers.filter(o => o.toTeamId === humanTeamId)

  // שחקנים פצועים
  const injured = humanTeam.players.filter(p => p.injuredUntilRound !== undefined)

  function getLastResultLabel(): { text: string; color: string } {
    if (!lastFixture?.result) return { text: 'אין', color: 'var(--fm-text-muted)' }
    const r = lastFixture.result
    const isH = lastFixture.homeTeamId === humanTeamId
    const myGoals = isH ? r.homeGoals : r.awayGoals
    const theirGoals = isH ? r.awayGoals : r.homeGoals
    const opp = allTeams.find(t => t.id === (isH ? lastFixture.awayTeamId : lastFixture.homeTeamId))
    const score = `${myGoals}:${theirGoals}`
    if (myGoals > theirGoals) return { text: `✅ ${score} נגד ${opp?.shortName}`, color: 'var(--fm-green)' }
    if (myGoals === theirGoals) return { text: `🟡 ${score} נגד ${opp?.shortName}`, color: 'var(--fm-gold)' }
    return { text: `❌ ${score} נגד ${opp?.shortName}`, color: 'var(--fm-red)' }
  }

  const lastResult = getLastResultLabel()

  const allRoundsDone = currentSeason.fixtures
    .filter(f => f.homeTeamId === humanTeamId || f.awayTeamId === humanTeamId)
    .every(f => f.played)

  return (
    <div className="fm-app">
      <div className="fm-header">
        <button className="fm-back-btn" onClick={onBack}>← יציאה</button>
        <div>
          <div className="fm-header-title">⚽ מנהל על</div>
          <div className="fm-header-sub">{managerName}</div>
        </div>
      </div>

      <div className="fm-content">
        {/* Hero */}
        <div className="fm-dashboard-hero">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: 48, height: 48, borderRadius: '50%',
                background: humanTeam.primaryColor,
                color: humanTeam.secondaryColor,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 900, fontSize: 14, flexShrink: 0,
                border: '2px solid rgba(255,255,255,0.2)',
              }}
            >
              {humanTeam.shortName.slice(0, 3)}
            </div>
            <div>
              <div className="fm-team-name-hero">{humanTeam.name}</div>
              <div className="fm-season-badge">עונה {currentSeason.number} | מחזור {currentSeason.currentRound}/{currentSeason.totalRounds}</div>
            </div>
          </div>

          <div className="fm-hero-stats">
            <div className="fm-hero-stat">
              <div className="fm-hero-stat-value">#{myPos}</div>
              <div className="fm-hero-stat-label">עמדה</div>
            </div>
            <div className="fm-hero-stat">
              <div className="fm-hero-stat-value">{myStanding?.points ?? 0}</div>
              <div className="fm-hero-stat-label">נקודות</div>
            </div>
            <div className="fm-hero-stat">
              <div className="fm-hero-stat-value">{myStanding?.won ?? 0}/{myStanding?.drawn ?? 0}/{myStanding?.lost ?? 0}</div>
              <div className="fm-hero-stat-label">נ/ת/ה</div>
            </div>
            <div className="fm-hero-stat">
              <div className="fm-hero-stat-value" style={{ color: 'var(--fm-gold)' }}>
                {formatBudget(humanTeam.budget)}
              </div>
              <div className="fm-hero-stat-label">תקציב</div>
            </div>
          </div>
        </div>

        {/* התראות */}
        {pendingOffers.length > 0 && (
          <div className="fm-alert" onClick={() => onNavigate('transfer-market')} style={{ cursor: 'pointer' }}>
            💰 יש לך {pendingOffers.length} הצעת העברה ממתינה! לחץ לצפייה
          </div>
        )}
        {injured.length > 0 && (
          <div className="fm-alert fm-alert-warning">
            🏥 {injured.length} שחקן פצוע בסגל שלך
          </div>
        )}
        {currentSeason.transferWindowOpen && (
          <div className="fm-alert">
            🔄 חלון העברות פתוח — {currentSeason.transferWindow === 'summer' ? 'קיץ' : 'חורף'}
          </div>
        )}

        {/* משחק הבא */}
        {nextFixture && nextOpponent && !allRoundsDone ? (
          <div className="fm-next-match">
            <div className="fm-next-match-label">משחק הבא — מחזור {nextFixture.round}</div>
            <div className="fm-match-teams">
              <div className="fm-match-team-name" style={{ fontWeight: isHome ? 900 : 600 }}>
                {isHome ? humanTeam.name : nextOpponent.name}
              </div>
              <div className="fm-match-vs">נגד</div>
              <div className="fm-match-team-name" style={{ fontWeight: !isHome ? 900 : 600 }}>
                {isHome ? nextOpponent.name : humanTeam.name}
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--fm-text-muted)', textAlign: 'center', marginTop: 8 }}>
              {isHome ? '🏟️ ביתי' : '✈️ חוץ'}
            </div>
            <button className="fm-play-btn" onClick={() => onNavigate('match-day')}>
              ▶ שחק עכשיו
            </button>
          </div>
        ) : allRoundsDone ? (
          <div className="fm-next-match">
            <div className="fm-next-match-label">העונה הסתיימה!</div>
            <button className="fm-play-btn" onClick={() => onNavigate('season-end')}>
              🏆 צפה בתוצאות העונה
            </button>
          </div>
        ) : (
          <div className="fm-next-match">
            <div className="fm-next-match-label">כל המשחקים שוחקו במחזור זה</div>
            <div style={{ fontSize: 13, color: 'var(--fm-text-muted)', marginTop: 8 }}>
              המשחקים הבאים יגיעו במחזור {currentSeason.currentRound}
            </div>
          </div>
        )}

        {/* תוצאה אחרונה */}
        {lastFixture && (
          <div className="fm-card" style={{ margin: '0 16px 12px' }}>
            <div className="fm-card-title">תוצאה אחרונה</div>
            <div style={{ fontSize: 14, color: lastResult.color, fontWeight: 600 }}>
              {lastResult.text}
            </div>
          </div>
        )}

        {/* קיצורי דרך */}
        <div className="fm-cards-row">
          <div className="fm-mini-card" onClick={() => onNavigate('squad')}>
            <div className="fm-mini-card-icon">👥</div>
            <div className="fm-mini-card-label">הסגל</div>
            <div className="fm-mini-card-sub">{humanTeam.players.length} שחקנים</div>
          </div>
          <div className="fm-mini-card" onClick={() => onNavigate('tactics')}>
            <div className="fm-mini-card-icon">🧠</div>
            <div className="fm-mini-card-label">טקטיקה</div>
            <div className="fm-mini-card-sub">{humanTeam.tactics.formation}</div>
          </div>
          <div className="fm-mini-card" onClick={() => onNavigate('transfer-market')}>
            <div className="fm-mini-card-icon">💰</div>
            <div className="fm-mini-card-label">העברות</div>
            <div className="fm-mini-card-sub" style={{ color: currentSeason.transferWindowOpen ? 'var(--fm-green)' : 'var(--fm-red)' }}>
              {currentSeason.transferWindowOpen ? 'פתוח' : 'סגור'}
            </div>
          </div>
          <div className="fm-mini-card" onClick={() => onNavigate('league-table')}>
            <div className="fm-mini-card-icon">📊</div>
            <div className="fm-mini-card-label">טבלה</div>
            <div className="fm-mini-card-sub">מקום #{myPos}</div>
          </div>
          <div className="fm-mini-card" onClick={() => onNavigate('season-calendar')}>
            <div className="fm-mini-card-icon">📅</div>
            <div className="fm-mini-card-label">לוח משחקים</div>
            <div className="fm-mini-card-sub">מחזור {currentSeason.currentRound}</div>
          </div>
          <div className="fm-mini-card" onClick={() => {}}>
            <div className="fm-mini-card-icon">🏆</div>
            <div className="fm-mini-card-label">גביעים</div>
            <div className="fm-mini-card-sub">{save.trophies.length} גביעים</div>
          </div>
        </div>

        {/* מלך שערים */}
        {currentSeason.topScorers.length > 0 && (
          <div className="fm-card">
            <div className="fm-card-title">מלך שערים</div>
            {currentSeason.topScorers.slice(0, 3).map((ts, i) => {
              const team = allTeams.find(t => t.id === ts.teamId)
              const player = team?.players.find(p => p.id === ts.playerId)
              if (!player) return null
              return (
                <div key={ts.playerId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: i < 2 ? '1px solid var(--fm-border)' : 'none' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{player.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--fm-text-muted)' }}>{team?.shortName}</div>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: 'var(--fm-gold)' }}>
                    ⚽ {ts.goals}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
