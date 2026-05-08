import { GameSave } from '../types'
import { sortStandings, getChampion, getRelegated } from '../engine/seasonEngine'

interface Props {
  save: GameSave
  onNextSeason: () => void
  onMainMenu: () => void
}

export default function SeasonEnd({ save, onNextSeason, onMainMenu }: Props) {
  const { currentSeason, allTeams, humanTeamId } = save
  const sorted = sortStandings(currentSeason.standings)
  const myPos = sorted.findIndex(s => s.teamId === humanTeamId) + 1
  const myStanding = sorted.find(s => s.teamId === humanTeamId)
  const humanTeam = allTeams.find(t => t.id === humanTeamId)!
  const totalTeams = sorted.length

  const champion = allTeams.find(t => t.id === getChampion(sorted))
  const relegated = getRelegated(sorted, 2)
  const isChampion = humanTeamId === champion?.id
  const isRelegated = relegated.includes(humanTeamId)

  // מלך שערים
  const topScorer = currentSeason.topScorers[0]
  const topScorerTeam = topScorer ? allTeams.find(t => t.id === topScorer.teamId) : null
  const topScorerPlayer = topScorer ? topScorerTeam?.players.find(p => p.id === topScorer.playerId) : null

  // שחקן עונה — שחקן מהסגל עם הכי הרבה שערים + בישולים
  const humanPlayers = humanTeam.players
  const bestPlayer = [...humanPlayers].sort((a, b) =>
    (b.seasonStats.goals + b.seasonStats.assists) - (a.seasonStats.goals + a.seasonStats.assists)
  )[0]

  // ניקוד מנהל
  function getManagerGrade(): { grade: string; color: string; desc: string } {
    if (myPos === 1) return { grade: 'S', color: 'var(--fm-gold)', desc: 'אגדתי! אלוף הליגה!' }
    if (myPos === 2) return { grade: 'A+', color: 'var(--fm-green)', desc: 'מצוין! סיימת שני!' }
    if (myPos <= 4) return { grade: 'A', color: 'var(--fm-green)', desc: 'עונה מצוינת!' }
    if (myPos <= 7) return { grade: 'B', color: 'var(--fm-blue)', desc: 'עונה סבירה' }
    if (myPos <= totalTeams - 2) return { grade: 'C', color: 'var(--fm-gold)', desc: 'צריך להשתפר' }
    return { grade: 'D', color: 'var(--fm-red)', desc: 'ירידה לליגה נמוכה!' }
  }

  const grade = getManagerGrade()

  return (
    <div>
      {/* תוצאה ראשית */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1a2744 100%)',
        padding: '32px 20px',
        textAlign: 'center',
        borderBottom: '1px solid var(--fm-border)',
      }}>
        <div className="fm-trophy-icon">
          {isChampion ? '🏆' : isRelegated ? '😞' : myPos <= 3 ? '🥈' : '⚽'}
        </div>
        <div className="fm-champion-text">
          {isChampion ? 'אלופים!' : isRelegated ? 'הורדה...' : `מקום ${myPos}`}
        </div>
        <div style={{ color: 'var(--fm-text-muted)', marginTop: 8, fontSize: 14 }}>
          עונה {currentSeason.number} — {humanTeam.name}
        </div>
        <div style={{ marginTop: 16, fontSize: 14, color: 'var(--fm-text)' }}>
          {myStanding?.won}נ · {myStanding?.drawn}ת · {myStanding?.lost}ה · {myStanding?.points} נקודות
        </div>
        <div style={{ marginTop: 12, fontSize: 14, color: 'var(--fm-text-muted)' }}>
          שערים: {myStanding?.goalsFor}:{myStanding?.goalsAgainst}
        </div>
      </div>

      {/* ניקוד מנהל */}
      <div className="fm-card" style={{ margin: '16px 16px 0', textAlign: 'center' }}>
        <div className="fm-card-title">ניקוד מנהל</div>
        <div className="fm-manager-grade" style={{ color: grade.color }}>{grade.grade}</div>
        <div style={{ fontSize: 14, color: grade.color, fontWeight: 600 }}>{grade.desc}</div>
      </div>

      {/* פרסים */}
      <div className="fm-awards-grid" style={{ padding: '0 16px' }}>
        <div className="fm-award-card">
          <div className="fm-award-title">🏆 אלוף</div>
          <div className="fm-award-winner">{champion?.shortName ?? '—'}</div>
          <div className="fm-award-value">{sorted[0]?.points} נקודות</div>
        </div>
        <div className="fm-award-card">
          <div className="fm-award-title">⚽ מלך שערים</div>
          <div className="fm-award-winner">{topScorerPlayer?.name ?? '—'}</div>
          <div className="fm-award-value">{topScorer?.goals ?? 0} שערים</div>
        </div>
        <div className="fm-award-card">
          <div className="fm-award-title">⭐ שחקן הקבוצה</div>
          <div className="fm-award-winner">{bestPlayer?.name ?? '—'}</div>
          <div className="fm-award-value">
            {bestPlayer ? `${bestPlayer.seasonStats.goals}שע + ${bestPlayer.seasonStats.assists}בי` : ''}
          </div>
        </div>
        <div className="fm-award-card">
          <div className="fm-award-title">📉 יורדות</div>
          <div className="fm-award-winner">
            {relegated.map(id => allTeams.find(t => t.id === id)?.shortName).join(', ')}
          </div>
        </div>
      </div>

      {/* טבלה מסכמת */}
      <div style={{ padding: '16px 0 0' }}>
        <div className="fm-section-title">טבלת סיום</div>
        {sorted.slice(0, 5).map((s, i) => {
          const team = allTeams.find(t => t.id === s.teamId)
          const isMe = s.teamId === humanTeamId
          return (
            <div key={s.teamId} style={{
              display: 'flex',
              padding: '10px 16px',
              borderBottom: '1px solid rgba(55,65,81,0.3)',
              background: isMe ? 'rgba(16,185,129,0.06)' : 'transparent',
              alignItems: 'center',
              gap: 12,
            }}>
              <span style={{ fontSize: 14, fontWeight: 800, color: i === 0 ? 'var(--fm-gold)' : 'var(--fm-text-muted)', minWidth: 20 }}>
                {i + 1}
              </span>
              <span style={{ flex: 1, fontSize: 14, fontWeight: isMe ? 800 : 600, color: isMe ? 'var(--fm-green)' : 'var(--fm-text)' }}>
                {isMe ? '👤 ' : ''}{team?.shortName}
              </span>
              <span style={{ fontSize: 15, fontWeight: 900 }}>{s.points}</span>
            </div>
          )
        })}
        {myPos > 5 && (
          <>
            <div style={{ padding: '6px 16px', fontSize: 12, color: 'var(--fm-text-muted)', textAlign: 'center' }}>· · ·</div>
            <div style={{
              display: 'flex', padding: '10px 16px',
              background: 'rgba(16,185,129,0.06)',
              borderBottom: '1px solid rgba(55,65,81,0.3)',
              alignItems: 'center', gap: 12,
            }}>
              <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--fm-text-muted)', minWidth: 20 }}>{myPos}</span>
              <span style={{ flex: 1, fontSize: 14, fontWeight: 800, color: 'var(--fm-green)' }}>👤 {humanTeam.shortName}</span>
              <span style={{ fontSize: 15, fontWeight: 900 }}>{myStanding?.points}</span>
            </div>
          </>
        )}
      </div>

      {/* כפתורים */}
      <div style={{ padding: '20px 16px 32px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <button className="fm-next-season-btn" onClick={onNextSeason}>
          עונה {currentSeason.number + 1} →
        </button>
        <button
          onClick={onMainMenu}
          style={{
            background: 'transparent',
            border: '1px solid var(--fm-border)',
            color: 'var(--fm-text-muted)',
            padding: '14px',
            borderRadius: 12,
            fontSize: 14,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          תפריט ראשי
        </button>
      </div>
    </div>
  )
}
