import { Team, Player, MatchEvent, MatchResult, Formation, PlayStyle } from '../types'
import { calcPlayerOverall } from '../data/playerGenerator'

const FORMATION_BONUS: Record<Formation, Record<Formation, number>> = {
  '4-4-2':   { '4-4-2': 1.0,  '4-3-3': 1.05, '3-5-2': 0.95, '5-3-2': 1.1,  '4-2-3-1': 1.0  },
  '4-3-3':   { '4-4-2': 0.95, '4-3-3': 1.0,  '3-5-2': 1.0,  '5-3-2': 1.15, '4-2-3-1': 0.95 },
  '3-5-2':   { '4-4-2': 1.05, '4-3-3': 1.0,  '3-5-2': 1.0,  '5-3-2': 1.0,  '4-2-3-1': 1.05 },
  '5-3-2':   { '4-4-2': 0.9,  '4-3-3': 0.85, '3-5-2': 1.0,  '5-3-2': 1.0,  '4-2-3-1': 0.95 },
  '4-2-3-1': { '4-4-2': 1.0,  '4-3-3': 1.05, '3-5-2': 0.95, '5-3-2': 1.05, '4-2-3-1': 1.0  },
}

const STYLE_ATTACK_BONUS: Record<PlayStyle, number> = {
  attack: 1.15,
  balanced: 1.0,
  defend: 0.88,
}

const STYLE_DEFEND_BONUS: Record<PlayStyle, number> = {
  attack: 0.88,
  balanced: 1.0,
  defend: 1.12,
}

const GOAL_DESCRIPTIONS = [
  'שער מדהים!',
  'יריה חזקה לרשת!',
  'כדרור מושלם וסיום קר!',
  'מסירת עומק ושער!',
  'כדור חופשי לרשת!',
  'ראש לרשת מקרן!',
  'קאונטר מהיר ושער!',
  'שגיאת הגנה מנוצלת!',
]

const SAVE_DESCRIPTIONS = [
  'הצלה מדהימה של השוער!',
  'עף לפינה ומציל!',
  'חוסם ביריה מרחוק!',
  'הצלה בשני ידיים!',
]

function rand(min: number, max: number): number {
  return Math.random() * (max - min) + min
}

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function calcTeamStrength(team: Team): number {
  const lineup = Object.values(team.tactics.lineup)
  if (lineup.length === 0) return team.leagueRating

  const linedUpPlayers: Player[] = lineup
    .map(id => team.players.find(p => p.id === id))
    .filter(Boolean) as Player[]

  if (linedUpPlayers.length === 0) return team.leagueRating

  const avgOverall = linedUpPlayers.reduce((sum, p) => sum + calcPlayerOverall(p), 0) / linedUpPlayers.length
  const avgForm = linedUpPlayers.reduce((sum, p) => sum + p.form, 0) / linedUpPlayers.length
  const avgFatigue = linedUpPlayers.reduce((sum, p) => sum + p.fatigue, 0) / linedUpPlayers.length

  return avgOverall * (avgForm / 3.5) * (1 - avgFatigue / 250)
}

function getAttackStrength(team: Team, opponentTeam: Team): number {
  const base = calcTeamStrength(team)
  const formBonus = FORMATION_BONUS[team.tactics.formation]?.[opponentTeam.tactics.formation] ?? 1.0
  const styleBonus = STYLE_ATTACK_BONUS[team.tactics.style]
  return base * formBonus * styleBonus
}

function getDefendStrength(team: Team, opponentTeam: Team): number {
  const base = calcTeamStrength(team)
  const styleBonus = STYLE_DEFEND_BONUS[team.tactics.style]
  return base * styleBonus
}

function pickScoringPlayer(team: Team): Player | undefined {
  const attackers = team.players.filter(p =>
    ['ST', 'LW', 'RW', 'CAM'].includes(p.position) &&
    Object.values(team.tactics.lineup).includes(p.id)
  )
  const midfielders = team.players.filter(p =>
    ['CM', 'CDM'].includes(p.position) &&
    Object.values(team.tactics.lineup).includes(p.id)
  )

  if (attackers.length > 0 && Math.random() > 0.3) return randomFrom(attackers)
  if (midfielders.length > 0 && Math.random() > 0.5) return randomFrom(midfielders)
  const any = team.players.filter(p => Object.values(team.tactics.lineup).includes(p.id))
  return any.length > 0 ? randomFrom(any) : undefined
}

function pickAssistPlayer(team: Team, scorerId?: string): Player | undefined {
  const candidates = team.players.filter(p =>
    Object.values(team.tactics.lineup).includes(p.id) &&
    p.id !== scorerId &&
    ['CM', 'CAM', 'LW', 'RW', 'ST'].includes(p.position)
  )
  return candidates.length > 0 && Math.random() > 0.3 ? randomFrom(candidates) : undefined
}

export function simulateMatch(homeTeam: Team, awayTeam: Team): MatchResult {
  const events: MatchEvent[] = []
  let homeGoals = 0
  let awayGoals = 0

  const homeAttack = getAttackStrength(homeTeam, awayTeam)
  const awayAttack = getAttackStrength(awayTeam, homeTeam)
  const homeDefend = getDefendStrength(homeTeam, awayTeam)
  const awayDefend = getDefendStrength(awayTeam, homeTeam)

  // יתרון בית
  const homeBonus = 1.08

  const homeChancePerMinute = (homeAttack * homeBonus) / (homeAttack * homeBonus + awayDefend) * 0.032
  const awayChancePerMinute = awayAttack / (awayAttack + homeDefend) * 0.028

  const stoppageTime = Math.floor(rand(2, 6))
  const totalMinutes = 90 + stoppageTime

  let homeYellows = 0
  let awayYellows = 0

  for (let minute = 1; minute <= totalMinutes; minute++) {
    const roll = Math.random()

    if (roll < homeChancePerMinute) {
      const eventRoll = Math.random()
      if (eventRoll < 0.65) {
        const scorer = pickScoringPlayer(homeTeam)
        const assist = pickAssistPlayer(homeTeam, scorer?.id)
        homeGoals++
        if (scorer) scorer.seasonStats.goals++
        if (assist) assist.seasonStats.assists++
        events.push({
          minute,
          type: 'goal',
          teamId: homeTeam.id,
          playerId: scorer?.id,
          assistId: assist?.id,
          description: `⚽ ${randomFrom(GOAL_DESCRIPTIONS)}${scorer ? ` (${scorer.name})` : ''}`,
        })
      } else if (eventRoll < 0.73) {
        const penaltyRoll = Math.random()
        const scorer = pickScoringPlayer(homeTeam)
        if (penaltyRoll > 0.25) {
          homeGoals++
          if (scorer) scorer.seasonStats.goals++
          events.push({
            minute,
            type: 'penalty_goal',
            teamId: homeTeam.id,
            playerId: scorer?.id,
            description: `🎯 פנדל! שער!${scorer ? ` (${scorer.name})` : ''}`,
          })
        } else {
          events.push({
            minute,
            type: 'penalty_miss',
            teamId: homeTeam.id,
            description: `❌ פנדל מוחמץ!`,
          })
        }
      } else if (eventRoll < 0.85) {
        if (homeYellows < 4) {
          const player = randomFrom(homeTeam.players.filter(p =>
            Object.values(homeTeam.tactics.lineup).includes(p.id)
          ))
          if (player) {
            homeYellows++
            player.seasonStats.yellowCards++
            events.push({
              minute,
              type: 'yellow',
              teamId: homeTeam.id,
              playerId: player.id,
              description: `🟨 כרטיס צהוב (${player.name})`,
            })
          }
        }
      } else if (eventRoll < 0.92) {
        events.push({
          minute,
          type: 'great_save',
          teamId: awayTeam.id,
          description: `🧤 ${randomFrom(SAVE_DESCRIPTIONS)}`,
        })
      }
    } else if (roll < homeChancePerMinute + awayChancePerMinute) {
      const eventRoll = Math.random()
      if (eventRoll < 0.65) {
        const scorer = pickScoringPlayer(awayTeam)
        const assist = pickAssistPlayer(awayTeam, scorer?.id)
        awayGoals++
        if (scorer) scorer.seasonStats.goals++
        if (assist) assist.seasonStats.assists++
        events.push({
          minute,
          type: 'goal',
          teamId: awayTeam.id,
          playerId: scorer?.id,
          assistId: assist?.id,
          description: `⚽ ${randomFrom(GOAL_DESCRIPTIONS)}${scorer ? ` (${scorer.name})` : ''}`,
        })
      } else if (eventRoll < 0.73) {
        const penaltyRoll = Math.random()
        const scorer = pickScoringPlayer(awayTeam)
        if (penaltyRoll > 0.25) {
          awayGoals++
          if (scorer) scorer.seasonStats.goals++
          events.push({
            minute,
            type: 'penalty_goal',
            teamId: awayTeam.id,
            playerId: scorer?.id,
            description: `🎯 פנדל! שער!${scorer ? ` (${scorer.name})` : ''}`,
          })
        } else {
          events.push({
            minute,
            type: 'penalty_miss',
            teamId: awayTeam.id,
            description: `❌ פנדל מוחמץ!`,
          })
        }
      } else if (eventRoll < 0.85) {
        if (awayYellows < 4) {
          const player = randomFrom(awayTeam.players.filter(p =>
            Object.values(awayTeam.tactics.lineup).includes(p.id)
          ))
          if (player) {
            awayYellows++
            player.seasonStats.yellowCards++
            events.push({
              minute,
              type: 'yellow',
              teamId: awayTeam.id,
              playerId: player.id,
              description: `🟨 כרטיס צהוב (${player.name})`,
            })
          }
        }
      } else if (eventRoll < 0.92) {
        events.push({
          minute,
          type: 'great_save',
          teamId: homeTeam.id,
          description: `🧤 ${randomFrom(SAVE_DESCRIPTIONS)}`,
        })
      }
    }

    // עדכון עייפות לשחקני ה-lineup
    if (minute === 45 || minute === 90) {
      for (const team of [homeTeam, awayTeam]) {
        Object.values(team.tactics.lineup).forEach(id => {
          const p = team.players.find(pl => pl.id === id)
          if (p) {
            p.fatigue = Math.min(100, p.fatigue + rand(8, 15))
            p.seasonStats.appearances++
          }
        })
      }
    }
  }

  // עדכון clean sheets לשוערים
  const homeGK = homeTeam.players.find(p => p.position === 'GK' &&
    Object.values(homeTeam.tactics.lineup).includes(p.id))
  const awayGK = awayTeam.players.find(p => p.position === 'GK' &&
    Object.values(awayTeam.tactics.lineup).includes(p.id))
  if (homeGK && awayGoals === 0) homeGK.seasonStats.cleanSheets++
  if (awayGK && homeGoals === 0) awayGK.seasonStats.cleanSheets++

  return { homeGoals, awayGoals, events }
}

export function getMatchResultLabel(homeGoals: number, awayGoals: number, isHome: boolean): string {
  if (homeGoals === awayGoals) return 'תיקו'
  if (isHome) return homeGoals > awayGoals ? 'ניצחון' : 'הפסד'
  return awayGoals > homeGoals ? 'ניצחון' : 'הפסד'
}
