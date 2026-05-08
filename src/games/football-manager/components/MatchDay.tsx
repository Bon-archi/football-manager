import { useState, useEffect, useRef } from 'react'
import { GameSave, MatchEvent, MatchResult } from '../types'
import { simulateMatch } from '../engine/matchEngine'
import { buildBestLineup } from '../engine/aiEngine'

interface Props {
  save: GameSave
  onMatchComplete: (result: MatchResult, fixtureId: string) => void
  onBack: () => void
}

export default function MatchDay({ save, onMatchComplete, onBack }: Props) {
  const { currentSeason, allTeams, humanTeamId } = save

  const fixture = currentSeason.fixtures.find(
    f => !f.played && (f.homeTeamId === humanTeamId || f.awayTeamId === humanTeamId)
  )

  const homeTeam = fixture ? allTeams.find(t => t.id === fixture.homeTeamId)! : null
  const awayTeam = fixture ? allTeams.find(t => t.id === fixture.awayTeamId)! : null

  const isHome = fixture?.homeTeamId === humanTeamId

  const [phase, setPhase] = useState<'preview' | 'live' | 'final'>('preview')
  const [displayMinute, setDisplayMinute] = useState(0)
  const [homeGoals, setHomeGoals] = useState(0)
  const [awayGoals, setAwayGoals] = useState(0)
  const [visibleEvents, setVisibleEvents] = useState<MatchEvent[]>([])
  const [fullResult, setFullResult] = useState<MatchResult | null>(null)
  const eventsRef = useRef<HTMLDivElement>(null)

  // pre-simulate in preview
  const preSimulated = useRef<MatchResult | null>(null)

  useEffect(() => {
    if (!homeTeam || !awayTeam) return
    const ht = buildBestLineup(homeTeam)
    const at = buildBestLineup(awayTeam)
    preSimulated.current = simulateMatch(ht, at)
  }, [])

  function startMatch() {
    if (!preSimulated.current) return
    setPhase('live')
    setDisplayMinute(0)
    setHomeGoals(0)
    setAwayGoals(0)
    setVisibleEvents([])

    const result = preSimulated.current
    const events = result.events

    let eventIdx = 0
    let minute = 0
    const totalMinutes = Math.max(...events.map(e => e.minute), 90) + 5

    const interval = setInterval(() => {
      minute++
      setDisplayMinute(minute)

      // הצג אירועים שמגיעים עד לדקה הנוכחית
      while (eventIdx < events.length && events[eventIdx].minute <= minute) {
        const ev = events[eventIdx]
        setVisibleEvents(prev => [ev, ...prev])

        if (ev.type === 'goal' || ev.type === 'penalty_goal') {
          if (ev.teamId === fixture!.homeTeamId) {
            setHomeGoals(g => g + 1)
          } else {
            setAwayGoals(g => g + 1)
          }
        }

        eventIdx++
      }

      // גלול לאחרונה
      if (eventsRef.current) {
        eventsRef.current.scrollTop = 0
      }

      if (minute >= totalMinutes) {
        clearInterval(interval)
        setFullResult(result)
        setPhase('final')
      }
    }, 80) // 80ms לדקה = ~7 שניות למשחק מלא
  }

  function skipToEnd() {
    if (!preSimulated.current) return
    const r = preSimulated.current
    setHomeGoals(r.homeGoals)
    setAwayGoals(r.awayGoals)
    setVisibleEvents([...r.events].reverse())
    setDisplayMinute(90)
    setFullResult(r)
    setPhase('final')
  }

  function handleComplete() {
    if (!fullResult || !fixture) return
    onMatchComplete(fullResult, fixture.id)
  }

  if (!fixture || !homeTeam || !awayTeam) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--fm-text-muted)' }}>
        אין משחק ממתין
        <br />
        <button className="fm-back-btn" onClick={onBack} style={{ marginTop: 16 }}>חזור</button>
      </div>
    )
  }

  const humanTeamName = isHome ? homeTeam.name : awayTeam.name
  const oppTeamName = isHome ? awayTeam.name : homeTeam.name
  const myGoals = isHome ? homeGoals : awayGoals
  const theirGoals = isHome ? awayGoals : homeGoals

  function resultLabel(): { text: string; color: string } {
    if (!fullResult) return { text: '', color: '' }
    const mg = isHome ? fullResult.homeGoals : fullResult.awayGoals
    const tg = isHome ? fullResult.awayGoals : fullResult.homeGoals
    if (mg > tg) return { text: '🏆 ניצחתם!', color: 'var(--fm-green)' }
    if (mg === tg) return { text: '🤝 תיקו', color: 'var(--fm-gold)' }
    return { text: '😔 הפסד', color: 'var(--fm-red)' }
  }

  const res = resultLabel()

  return (
    <div className="fm-app" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* ניקוד */}
      <div className="fm-match-scoreboard">
        <div style={{ fontSize: 11, color: 'var(--fm-text-muted)', marginBottom: 12, textAlign: 'center' }}>
          {phase === 'live' ? '🔴 LIVE' : phase === 'final' ? 'FT' : `מחזור ${fixture.round}`}
        </div>
        <div className="fm-match-score">
          <div className="fm-match-team-name-large" style={{ color: isHome ? 'var(--fm-green)' : 'var(--fm-text)' }}>
            {homeTeam.shortName}
          </div>
          <div className="fm-score-display">
            <div className="fm-score-num">{homeGoals}</div>
            <div className="fm-score-dash">:</div>
            <div className="fm-score-num">{awayGoals}</div>
          </div>
          <div className="fm-match-team-name-large" style={{ color: !isHome ? 'var(--fm-green)' : 'var(--fm-text)' }}>
            {awayTeam.shortName}
          </div>
        </div>

        {phase === 'live' && (
          <div className="fm-match-minute">⏱ {displayMinute}'</div>
        )}

        {phase === 'final' && (
          <div style={{ fontSize: 20, fontWeight: 900, color: res.color, marginTop: 8 }}>
            {res.text}
          </div>
        )}
      </div>

      {/* תצוגה מקדימה */}
      {phase === 'preview' && (
        <div style={{ flex: 1, padding: '24px 20px', textAlign: 'center' }}>
          <div style={{ fontSize: 14, color: 'var(--fm-text-muted)', marginBottom: 8 }}>
            {isHome ? '🏟️ ביתי' : '✈️ חוץ'} · מחזור {fixture.round}
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 24 }}>
            {homeTeam.name} נגד {awayTeam.name}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: 28 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--fm-gold)' }}>
                {homeTeam.leagueRating}
              </div>
              <div style={{ fontSize: 12, color: 'var(--fm-text-muted)' }}>דירוג</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>{homeTeam.shortName}</div>
            </div>
            <div style={{ alignSelf: 'center', fontSize: 20, color: 'var(--fm-text-muted)' }}>VS</div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--fm-gold)' }}>
                {awayTeam.leagueRating}
              </div>
              <div style={{ fontSize: 12, color: 'var(--fm-text-muted)' }}>דירוג</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>{awayTeam.shortName}</div>
            </div>
          </div>

          <button className="fm-play-btn" onClick={startMatch}>
            ▶ התחל משחק
          </button>
          <button
            onClick={skipToEnd}
            style={{
              width: '100%', marginTop: 12,
              background: 'transparent', border: '1px solid var(--fm-border)',
              color: 'var(--fm-text-muted)', padding: 12, borderRadius: 10,
              fontSize: 14, cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            ⏩ דלג לתוצאה
          </button>
        </div>
      )}

      {/* משחק חי */}
      {phase === 'live' && (
        <>
          <div ref={eventsRef} className="fm-events-feed" style={{ flex: 1, overflowY: 'auto', padding: '0' }}>
            {visibleEvents.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: 'var(--fm-text-muted)' }}>
                ⏳ ממתין לאירועים...
              </div>
            ) : (
              visibleEvents.map((ev, i) => (
                <div key={i} className="fm-event-item">
                  <span className="fm-event-minute">{ev.minute}'</span>
                  <span
                    className="fm-event-desc"
                    style={{
                      color: ev.teamId === humanTeamId
                        ? (ev.type === 'goal' || ev.type === 'penalty_goal' ? 'var(--fm-green)' : 'var(--fm-text)')
                        : (ev.type === 'goal' || ev.type === 'penalty_goal' ? 'var(--fm-red)' : 'var(--fm-text-muted)'),
                    }}
                  >
                    {ev.description}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="fm-match-controls">
            <button className="fm-skip-btn" onClick={skipToEnd}>
              ⏩ דלג לסוף
            </button>
          </div>
        </>
      )}

      {/* סיום */}
      {phase === 'final' && fullResult && (
        <>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {/* אירועים עיקריים */}
            <div style={{ padding: '12px 0' }}>
              {fullResult.events
                .filter(e => e.type === 'goal' || e.type === 'penalty_goal')
                .map((ev, i) => {
                  const team = allTeams.find(t => t.id === ev.teamId)
                  const player = team?.players.find(p => p.id === ev.playerId)
                  const assist = team?.players.find(p => p.id === ev.assistId)
                  return (
                    <div key={i} className="fm-event-item">
                      <span className="fm-event-minute">{ev.minute}'</span>
                      <span className="fm-event-desc" style={{ color: ev.teamId === humanTeamId ? 'var(--fm-green)' : 'var(--fm-red)' }}>
                        ⚽ {player?.name ?? 'שחקן'}{assist ? ` (${assist.name})` : ''} — {team?.shortName}
                      </span>
                    </div>
                  )
                })}
              {fullResult.events.filter(e => e.type === 'goal' || e.type === 'penalty_goal').length === 0 && (
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--fm-text-muted)' }}>
                  🔒 שני השוערים שמרו על שער נקי!
                </div>
              )}
            </div>

            {/* סיכום שחקנים */}
            <div style={{ padding: '0 16px 16px' }}>
              <div className="fm-card-title" style={{ marginBottom: 12 }}>שחקני הקבוצה שלך</div>
              {(isHome ? homeTeam : awayTeam).players
                .filter(p => Object.values((isHome ? homeTeam : awayTeam).tactics.lineup).includes(p.id))
                .filter(p => p.seasonStats.goals > 0 || p.seasonStats.assists > 0)
                .map(p => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--fm-border)', fontSize: 13 }}>
                    <span>{p.name}</span>
                    <span style={{ color: 'var(--fm-green)' }}>
                      {p.seasonStats.goals > 0 ? `⚽ ${p.seasonStats.goals}` : ''}
                      {p.seasonStats.assists > 0 ? ` 🅰️ ${p.seasonStats.assists}` : ''}
                    </span>
                  </div>
                ))}
            </div>
          </div>

          <div style={{ padding: '16px' }}>
            <button className="fm-play-btn" onClick={handleComplete}>
              המשך →
            </button>
          </div>
        </>
      )}
    </div>
  )
}
