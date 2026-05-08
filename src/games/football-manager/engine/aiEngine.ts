import { Team, Player, Position, Formation } from '../types'
import { calcPlayerOverall } from '../data/playerGenerator'

const FORMATION_POSITIONS: Record<Formation, Position[]> = {
  '4-4-2':   ['GK', 'CB', 'CB', 'LB', 'RB', 'CM', 'CM', 'LW', 'RW', 'ST', 'ST'],
  '4-3-3':   ['GK', 'CB', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CM', 'LW', 'RW', 'ST'],
  '3-5-2':   ['GK', 'CB', 'CB', 'CB', 'CDM', 'CM', 'CM', 'LW', 'RW', 'ST', 'ST'],
  '5-3-2':   ['GK', 'CB', 'CB', 'CB', 'LB', 'RB', 'CM', 'CM', 'CM', 'ST', 'ST'],
  '4-2-3-1': ['GK', 'CB', 'CB', 'LB', 'RB', 'CDM', 'CDM', 'CAM', 'LW', 'RW', 'ST'],
}

const POSITION_COMPATIBILITY: Record<Position, Position[]> = {
  GK:  ['GK'],
  CB:  ['CB', 'LB', 'RB', 'CDM'],
  LB:  ['LB', 'CB', 'LW'],
  RB:  ['RB', 'CB', 'RW'],
  CDM: ['CDM', 'CM', 'CB'],
  CM:  ['CM', 'CDM', 'CAM', 'LW', 'RW'],
  CAM: ['CAM', 'CM', 'LW', 'RW', 'ST'],
  LW:  ['LW', 'LB', 'CAM', 'ST'],
  RW:  ['RW', 'RB', 'CAM', 'ST'],
  ST:  ['ST', 'LW', 'RW', 'CAM'],
}

export function buildBestLineup(team: Team): Team {
  const formation = team.tactics.formation
  const positions = FORMATION_POSITIONS[formation]
  const availablePlayers = team.players
    .filter(p => !p.injuredUntilRound)
    .sort((a, b) => calcPlayerOverall(b) - calcPlayerOverall(a))

  const lineup: Partial<Record<Position, string>> = {}
  const usedIds = new Set<string>()

  for (const pos of positions) {
    const compatible = POSITION_COMPATIBILITY[pos]
    const best = availablePlayers.find(p =>
      !usedIds.has(p.id) && compatible.includes(p.position)
    )
    if (best) {
      lineup[pos] = best.id
      usedIds.add(best.id)
    }
  }

  const substitutes = availablePlayers
    .filter(p => !usedIds.has(p.id))
    .slice(0, 7)
    .map(p => p.id)

  return {
    ...team,
    tactics: { ...team.tactics, lineup, substitutes },
  }
}

export function aiSelectBestFormation(team: Team): Formation {
  const players = team.players
  const defenders = players.filter(p => ['CB', 'LB', 'RB'].includes(p.position)).length
  const midfielders = players.filter(p => ['CM', 'CDM', 'CAM'].includes(p.position)).length
  const forwards = players.filter(p => ['ST', 'LW', 'RW'].includes(p.position)).length

  if (defenders >= 5 && team.leagueRating < 72) return '5-3-2'
  if (forwards >= 4) return '4-3-3'
  if (midfielders >= 5) return '4-2-3-1'
  return '4-4-2'
}

export function recoverFatigue(team: Team, roundsSinceLastMatch: number): Team {
  const recovery = Math.min(25, roundsSinceLastMatch * 12)
  return {
    ...team,
    players: team.players.map(p => ({
      ...p,
      fatigue: Math.max(0, p.fatigue - recovery),
    })),
  }
}

export function updatePlayerForm(team: Team, won: boolean, drew: boolean): Team {
  return {
    ...team,
    players: team.players.map(p => {
      if (!Object.values(team.tactics.lineup).includes(p.id)) return p
      let formChange = 0
      if (won) formChange = Math.random() > 0.4 ? 1 : 0
      else if (drew) formChange = 0
      else formChange = Math.random() > 0.4 ? -1 : 0
      return {
        ...p,
        form: Math.max(1, Math.min(5, p.form + formChange)),
      }
    }),
  }
}

export function aiMakeTransferDecision(team: Team, availablePlayers: Player[]): Player | null {
  if (team.budget < 500_000) return null
  if (Math.random() > 0.3) return null

  const weakPositions: Position[] = []
  const formation = FORMATION_POSITIONS[team.tactics.formation]

  for (const pos of formation) {
    const hasGood = team.players.some(p =>
      POSITION_COMPATIBILITY[pos].includes(p.position) &&
      calcPlayerOverall(p) >= team.leagueRating - 5
    )
    if (!hasGood) weakPositions.push(pos)
  }

  if (weakPositions.length === 0) return null

  const targetPos = weakPositions[0]
  const affordable = availablePlayers.filter(p =>
    POSITION_COMPATIBILITY[targetPos].includes(p.position) &&
    p.value <= team.budget * 0.4 &&
    calcPlayerOverall(p) >= team.leagueRating - 3
  )

  return affordable.length > 0 ? affordable[0] : null
}

export { FORMATION_POSITIONS }
