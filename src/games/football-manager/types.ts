export type Position = 'GK' | 'CB' | 'LB' | 'RB' | 'CDM' | 'CM' | 'CAM' | 'LW' | 'RW' | 'ST'
export type Formation = '4-4-2' | '4-3-3' | '3-5-2' | '5-3-2' | '4-2-3-1'
export type PlayStyle = 'attack' | 'balanced' | 'defend'
export type FMScreen =
  | 'club-select'
  | 'dashboard'
  | 'squad'
  | 'player-profile'
  | 'tactics'
  | 'transfer-market'
  | 'match-day'
  | 'league-table'
  | 'season-calendar'
  | 'season-end'

export interface PlayerStats {
  pace: number
  dribbling: number
  passing: number
  defending: number
  shooting: number
  strength: number
  mentality: number
}

export interface Player {
  id: string
  name: string
  age: number
  nationality: string
  position: Position
  stats: PlayerStats
  form: number           // 1-5
  fatigue: number        // 0-100
  salary: number
  value: number
  teamId: string
  potential: number      // 60-99
  injuredUntilRound?: number
  seasonStats: {
    goals: number
    assists: number
    appearances: number
    yellowCards: number
    redCards: number
    cleanSheets: number
  }
}

export interface Tactics {
  formation: Formation
  style: PlayStyle
  lineup: Partial<Record<Position, string>>
  substitutes: string[]
}

export interface Team {
  id: string
  name: string
  shortName: string
  city: string
  primaryColor: string
  secondaryColor: string
  budget: number
  wageBudget: number
  currentWages: number
  leagueRating: number   // 60-95
  players: Player[]
  tactics: Tactics
  isHuman: boolean
}

export interface MatchEvent {
  minute: number
  type: 'goal' | 'penalty_goal' | 'penalty_miss' | 'yellow' | 'red' | 'injury' | 'great_save' | 'sub'
  teamId: string
  playerId?: string
  assistId?: string
  description: string
}

export interface MatchResult {
  homeGoals: number
  awayGoals: number
  events: MatchEvent[]
}

export interface Fixture {
  id: string
  round: number
  homeTeamId: string
  awayTeamId: string
  result?: MatchResult
  played: boolean
}

export interface Standing {
  teamId: string
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  points: number
}

export interface TransferOffer {
  id: string
  fromTeamId: string
  toTeamId: string
  playerId: string
  fee: number
  status: 'pending' | 'accepted' | 'rejected'
}

export interface TopScorer {
  playerId: string
  teamId: string
  goals: number
  assists: number
}

export interface Season {
  number: number
  leagueId: string
  fixtures: Fixture[]
  currentRound: number
  totalRounds: number
  standings: Standing[]
  transferWindowOpen: boolean
  transferWindow: 'summer' | 'winter' | 'closed'
  pendingOffers: TransferOffer[]
  topScorers: TopScorer[]
  champion?: string
  relegated?: string[]
}

export interface Trophy {
  type: 'league' | 'cup'
  season: number
  teamId: string
  teamName: string
}

export interface GameSave {
  version: string
  managerName: string
  humanTeamId: string
  currentSeason: Season
  pastSeasons: Season[]
  allTeams: Team[]
  freeAgents: Player[]
  totalSeasons: number
  trophies: Trophy[]
  createdAt: string
  lastPlayed: string
}
