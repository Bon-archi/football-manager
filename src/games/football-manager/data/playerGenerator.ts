import { Player, Position, PlayerStats } from '../types'

const FIRST_NAMES = [
  'יואב', 'עמית', 'נדב', 'איתי', 'רון', 'גל', 'אור', 'ליאור', 'שחר', 'אלון',
  'דני', 'מתן', 'אבי', 'ניר', 'עידן', 'בר', 'תום', 'אדם', 'נתן', 'שי',
  'אריאל', 'עמר', 'ירון', 'גיל', 'אסף', 'רועי', 'לירן', 'עוז', 'כפיר', 'הראל',
  'Omar', 'Ahmed', 'Ali', 'Mahmoud', 'Karim', 'Samir', 'Tariq', 'Nabil', 'Fadi', 'Walid',
  'Carlos', 'Diego', 'Mateo', 'Lucas', 'Sergio', 'Ivan', 'Luka', 'Stefan', 'Nikola', 'Marko',
]

const LAST_NAMES = [
  'כהן', 'לוי', 'מזרחי', 'פרץ', 'ביטון', 'אברהם', 'דהן', 'חדד', 'בן דוד', 'שלום',
  'אזולאי', 'גבאי', 'חיים', 'נחום', 'זכאי', 'בן שמעון', 'אלון', 'גל', 'שפירא', 'רוזן',
  'Abu Salah', 'Mansour', 'Khoury', 'Daher', 'Nasser', 'Farhat', 'Badran', 'Taha', 'Issa', 'Younis',
  'Silva', 'Santos', 'Pereira', 'Costa', 'Ferreira', 'Gomes', 'Popovic', 'Kovac', 'Novak', 'Jovic',
]

const NATIONALITIES = [
  'ישראל', 'ישראל', 'ישראל', 'ישראל', 'ישראל', 'ישראל',
  'ברזיל', 'ארגנטינה', 'סרביה', 'קרואטיה', 'בוסניה',
  'ניגריה', 'סנגל', 'גאנה', 'קמרון',
  'ישראל ערבי', 'ישראל ערבי',
]

const POSITIONS: Position[] = ['GK', 'CB', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CM', 'CAM', 'LW', 'RW', 'ST', 'ST']

let playerIdCounter = 1

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randName(): string {
  const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)]
  const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)]
  return `${first} ${last}`
}

function generateStats(position: Position, rating: number): PlayerStats {
  const base = rating
  const noise = () => rand(-12, 12)

  if (position === 'GK') {
    return {
      pace: rand(40, 60),
      dribbling: rand(30, 50),
      passing: base + noise(),
      defending: base + 5 + noise(),
      shooting: rand(20, 40),
      strength: base - 5 + noise(),
      mentality: base + noise(),
    }
  }

  const isDefender = ['CB', 'LB', 'RB', 'CDM'].includes(position)
  const isMidfielder = ['CM', 'CAM', 'LW', 'RW'].includes(position)
  const isAttacker = ['ST'].includes(position)

  return {
    pace: isAttacker || position === 'LW' || position === 'RW'
      ? base + 5 + noise()
      : base - 5 + noise(),
    dribbling: isMidfielder || isAttacker
      ? base + 5 + noise()
      : base - 8 + noise(),
    passing: isMidfielder
      ? base + 8 + noise()
      : base - 5 + noise(),
    defending: isDefender
      ? base + 8 + noise()
      : base - 10 + noise(),
    shooting: isAttacker
      ? base + 10 + noise()
      : isMidfielder
        ? base + noise()
        : base - 15 + noise(),
    strength: isDefender
      ? base + 5 + noise()
      : base + noise(),
    mentality: base + noise(),
  }
}

function clampStats(stats: PlayerStats): PlayerStats {
  const clamp = (v: number) => Math.max(30, Math.min(99, v))
  return {
    pace: clamp(stats.pace),
    dribbling: clamp(stats.dribbling),
    passing: clamp(stats.passing),
    defending: clamp(stats.defending),
    shooting: clamp(stats.shooting),
    strength: clamp(stats.strength),
    mentality: clamp(stats.mentality),
  }
}

export function generatePlayer(teamId: string, leagueRating: number, forcePosition?: Position): Player {
  const position = forcePosition ?? POSITIONS[Math.floor(Math.random() * POSITIONS.length)]
  const ageFactor = rand(0, 1)
  const age = ageFactor === 0 ? rand(17, 21) : rand(22, 34)
  const isYoung = age <= 21

  const ratingVariance = rand(-8, 8)
  const playerRating = Math.max(45, Math.min(92, leagueRating + ratingVariance))
  const potential = isYoung
    ? Math.min(95, playerRating + rand(5, 20))
    : playerRating + rand(0, 3)

  const salary = Math.round((playerRating * playerRating * 8) / 1000) * 1000
  const value = salary * rand(18, 30)

  return {
    id: `p_${playerIdCounter++}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: randName(),
    age,
    nationality: NATIONALITIES[Math.floor(Math.random() * NATIONALITIES.length)],
    position,
    stats: clampStats(generateStats(position, playerRating)),
    form: rand(2, 5),
    fatigue: rand(0, 20),
    salary,
    value,
    teamId,
    potential,
    seasonStats: {
      goals: 0,
      assists: 0,
      appearances: 0,
      yellowCards: 0,
      redCards: 0,
      cleanSheets: 0,
    },
  }
}

export function generateSquad(teamId: string, leagueRating: number): Player[] {
  const squad: Player[] = []

  // ממלוי מינימלי לפי מיקום
  const requiredPositions: Position[] = [
    'GK', 'GK',
    'CB', 'CB', 'CB',
    'LB', 'LB',
    'RB', 'RB',
    'CDM', 'CDM',
    'CM', 'CM', 'CM',
    'CAM', 'CAM',
    'LW', 'LW',
    'RW', 'RW',
    'ST', 'ST', 'ST',
  ]

  for (const pos of requiredPositions) {
    squad.push(generatePlayer(teamId, leagueRating, pos))
  }

  return squad
}

export function calcPlayerOverall(player: Player): number {
  const s = player.stats
  const pos = player.position

  if (pos === 'GK') {
    return Math.round((s.defending * 3 + s.passing + s.strength + s.mentality) / 6)
  }
  if (['CB', 'LB', 'RB'].includes(pos)) {
    return Math.round((s.defending * 2 + s.strength + s.pace + s.passing + s.mentality) / 6)
  }
  if (['CDM', 'CM'].includes(pos)) {
    return Math.round((s.passing * 2 + s.defending + s.strength + s.mentality + s.dribbling) / 6)
  }
  if (['CAM', 'LW', 'RW'].includes(pos)) {
    return Math.round((s.dribbling * 2 + s.passing + s.pace + s.shooting + s.mentality) / 6)
  }
  // ST
  return Math.round((s.shooting * 2 + s.pace + s.dribbling + s.strength + s.mentality) / 6)
}

export function positionLabel(pos: Position): string {
  const labels: Record<Position, string> = {
    GK: 'שוער',
    CB: 'מגן מרכזי',
    LB: 'מגן שמאל',
    RB: 'מגן ימין',
    CDM: 'קשר הגנתי',
    CM: 'קשר מרכזי',
    CAM: 'קשר התקפי',
    LW: 'כנף שמאל',
    RW: 'כנף ימין',
    ST: 'חלוץ',
  }
  return labels[pos]
}
