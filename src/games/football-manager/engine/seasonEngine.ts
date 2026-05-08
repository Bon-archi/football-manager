import { Season, Fixture, Standing, Team, GameSave, TopScorer } from '../types'
import { getLeague } from '../data/leagues'
import { simulateMatch } from './matchEngine'
import { buildBestLineup, recoverFatigue, updatePlayerForm } from './aiEngine'
import { generateSquad, calcPlayerOverall } from '../data/playerGenerator'

function generateFixtures(teamIds: string[], seasonNumber: number): Fixture[] {
  const fixtures: Fixture[] = []
  const n = teamIds.length
  let id = 0

  // Round-robin כפול (בית + חוץ)
  const teams = [...teamIds]
  if (n % 2 !== 0) teams.push('bye')

  const half = teams.length / 2
  const rounds = (teams.length - 1) * 2

  for (let round = 0; round < rounds; round++) {
    const isSecondHalf = round >= teams.length - 1
    const baseRound = isSecondHalf ? round - (teams.length - 1) : round

    for (let i = 0; i < half; i++) {
      const home = teams[i]
      const away = teams[teams.length - 1 - i]
      if (home === 'bye' || away === 'bye') continue

      const [h, a] = isSecondHalf ? [away, home] : [home, away]
      fixtures.push({
        id: `fix_${seasonNumber}_${id++}`,
        round: round + 1,
        homeTeamId: h,
        awayTeamId: a,
        played: false,
      })
    }

    // סיבוב השחקנים (שיטת round-robin)
    const last = teams[teams.length - 1]
    teams.splice(teams.length - 1, 1)
    teams.splice(1, 0, last)
  }

  return fixtures
}

function initStandings(teamIds: string[]): Standing[] {
  return teamIds.map(id => ({
    teamId: id,
    played: 0, won: 0, drawn: 0, lost: 0,
    goalsFor: 0, goalsAgainst: 0, points: 0,
  }))
}

export function createNewSeason(teams: Team[], seasonNumber: number, leagueId: string): Season {
  const league = getLeague(leagueId)!
  const teamIds = league.teamIds.filter(id => teams.some(t => t.id === id))
  const fixtures = generateFixtures(teamIds, seasonNumber)

  return {
    number: seasonNumber,
    leagueId,
    fixtures,
    currentRound: 1,
    totalRounds: Math.max(...fixtures.map(f => f.round)),
    standings: initStandings(teamIds),
    transferWindowOpen: true,
    transferWindow: 'summer',
    pendingOffers: [],
    topScorers: [],
  }
}

export function updateStandings(standings: Standing[], homeId: string, awayId: string, hg: number, ag: number): Standing[] {
  return standings.map(s => {
    if (s.teamId === homeId) {
      const won = hg > ag, drawn = hg === ag
      return {
        ...s,
        played: s.played + 1,
        won: s.won + (won ? 1 : 0),
        drawn: s.drawn + (drawn ? 1 : 0),
        lost: s.lost + (!won && !drawn ? 1 : 0),
        goalsFor: s.goalsFor + hg,
        goalsAgainst: s.goalsAgainst + ag,
        points: s.points + (won ? 3 : drawn ? 1 : 0),
      }
    }
    if (s.teamId === awayId) {
      const won = ag > hg, drawn = hg === ag
      return {
        ...s,
        played: s.played + 1,
        won: s.won + (won ? 1 : 0),
        drawn: s.drawn + (drawn ? 1 : 0),
        lost: s.lost + (!won && !drawn ? 1 : 0),
        goalsFor: s.goalsFor + ag,
        goalsAgainst: s.goalsAgainst + hg,
        points: s.points + (won ? 3 : drawn ? 1 : 0),
      }
    }
    return s
  })
}

export function sortStandings(standings: Standing[]): Standing[] {
  return [...standings].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    const aDiff = a.goalsFor - a.goalsAgainst
    const bDiff = b.goalsFor - b.goalsAgainst
    if (bDiff !== aDiff) return bDiff - aDiff
    return b.goalsFor - a.goalsFor
  })
}

export function simulateRoundForAI(season: Season, allTeams: Team[], humanTeamId: string): {
  updatedSeason: Season
  updatedTeams: Team[]
} {
  const roundFixtures = season.fixtures.filter(
    f => f.round === season.currentRound && !f.played
  )

  let updatedTeams = allTeams.map(t => buildBestLineup(t))
  let standings = [...season.standings]
  const fixtures = season.fixtures.map(f => ({ ...f }))
  const topScorers = [...season.topScorers]

  for (const fixture of roundFixtures) {
    if (fixture.homeTeamId === humanTeamId || fixture.awayTeamId === humanTeamId) continue

    const homeTeam = updatedTeams.find(t => t.id === fixture.homeTeamId)
    const awayTeam = updatedTeams.find(t => t.id === fixture.awayTeamId)
    if (!homeTeam || !awayTeam) continue

    const result = simulateMatch(homeTeam, awayTeam)
    const fix = fixtures.find(f => f.id === fixture.id)!
    fix.result = result
    fix.played = true

    standings = updateStandings(standings, fixture.homeTeamId, fixture.awayTeamId, result.homeGoals, result.awayGoals)

    // עדכן טופ סקורארס
    for (const event of result.events) {
      if (event.type === 'goal' || event.type === 'penalty_goal') {
        if (!event.playerId) continue
        const existing = topScorers.find(ts => ts.playerId === event.playerId)
        if (existing) existing.goals++
        else topScorers.push({ playerId: event.playerId, teamId: event.teamId, goals: 1, assists: 0 })
      }
    }

    // עדכן פורמה
    const hWon = result.homeGoals > result.awayGoals
    const drew = result.homeGoals === result.awayGoals
    const homeIdx = updatedTeams.findIndex(t => t.id === fixture.homeTeamId)
    const awayIdx = updatedTeams.findIndex(t => t.id === fixture.awayTeamId)
    if (homeIdx >= 0) updatedTeams[homeIdx] = updatePlayerForm(updatedTeams[homeIdx], hWon, drew)
    if (awayIdx >= 0) updatedTeams[awayIdx] = updatePlayerForm(updatedTeams[awayIdx], !hWon && !drew, drew)
  }

  // עדכן עייפות שחקנים (ריקברי בין מחזורים)
  updatedTeams = updatedTeams.map(t => recoverFatigue(t, 1))

  const updatedSeason: Season = {
    ...season,
    fixtures,
    standings,
    topScorers: topScorers.sort((a, b) => b.goals - a.goals),
  }

  return { updatedSeason, updatedTeams }
}

export function advanceRound(season: Season): Season {
  const nextRound = season.currentRound + 1
  const isWinter = nextRound === Math.floor(season.totalRounds / 2)
  const isClosed = nextRound > season.totalRounds

  return {
    ...season,
    currentRound: Math.min(nextRound, season.totalRounds + 1),
    transferWindowOpen: isWinter || nextRound === 1,
    transferWindow: isClosed ? 'closed' : isWinter ? 'winter' : season.transferWindow,
  }
}

export function isSeasonOver(season: Season): boolean {
  return season.fixtures.every(f => f.played)
}

export function getChampion(standings: Standing[]): string {
  return sortStandings(standings)[0]?.teamId ?? ''
}

export function getRelegated(standings: Standing[], count: number): string[] {
  const sorted = sortStandings(standings)
  return sorted.slice(-count).map(s => s.teamId)
}

export function startNewSeasonFromOld(save: GameSave): GameSave {
  const newSeasonNumber = save.totalSeasons + 1

  // הזקן שחקנים
  let updatedTeams = save.allTeams.map(team => ({
    ...team,
    players: team.players.map(p => {
      const newAge = p.age + 1
      const isYoung = p.age <= 22
      const potentialGap = p.potential - calcPlayerOverall(p)

      // פיתוח שחקנים צעירים
      const statBoost = isYoung && potentialGap > 5 ? Math.floor(Math.random() * 3) + 1 : 0

      return {
        ...p,
        age: newAge,
        fatigue: 10,
        form: 3,
        seasonStats: { goals: 0, assists: 0, appearances: 0, yellowCards: 0, redCards: 0, cleanSheets: 0 },
        stats: statBoost > 0 ? {
          ...p.stats,
          shooting: Math.min(99, p.stats.shooting + (Math.random() > 0.5 ? statBoost : 0)),
          passing: Math.min(99, p.stats.passing + (Math.random() > 0.5 ? statBoost : 0)),
          pace: Math.min(99, p.stats.pace + (Math.random() > 0.7 ? 1 : 0)),
        } : p.stats,
        // שחקנים מבוגרים מאבדים קצת
        ...(newAge > 32 ? {
          stats: {
            ...p.stats,
            pace: Math.max(30, p.stats.pace - (Math.random() > 0.5 ? 1 : 0)),
            strength: Math.max(30, p.stats.strength - (Math.random() > 0.7 ? 1 : 0)),
          }
        } : {}),
      }
    }),
  }))

  // עדכון תקציב לפי מיקום
  const sorted = sortStandings(save.currentSeason.standings)
  updatedTeams = updatedTeams.map(team => {
    const pos = sorted.findIndex(s => s.teamId === team.id) + 1
    const totalTeams = sorted.length
    let budgetChange = 1.0
    if (pos <= 3) budgetChange = 1.2
    else if (pos <= 7) budgetChange = 1.0
    else if (pos <= 11) budgetChange = 0.9
    else budgetChange = 0.8

    return { ...team, budget: Math.round(team.budget * budgetChange) }
  })

  // עונה חדשה
  const newSeason = createNewSeason(updatedTeams, newSeasonNumber, save.currentSeason.leagueId)

  return {
    ...save,
    allTeams: updatedTeams,
    pastSeasons: [...save.pastSeasons, save.currentSeason],
    currentSeason: newSeason,
    totalSeasons: newSeasonNumber,
    lastPlayed: new Date().toISOString(),
  }
}
