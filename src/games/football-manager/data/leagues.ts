export interface LeagueDef {
  id: string
  name: string
  shortName: string
  country: string
  teamIds: string[]
  totalRounds: number
  promotionSpots: number
  relegationSpots: number
  europaSpots: number
}

export const LEAGUES: LeagueDef[] = [
  {
    id: 'israeli-premier',
    name: 'ליגת העל הישראלית',
    shortName: 'ליגת העל',
    country: 'ישראל',
    teamIds: [
      'maccabi-ta', 'maccabi-haifa', 'hapoel-bs', 'beitar-jerusalem',
      'hapoel-ta', 'maccabi-netanya', 'hapoel-haifa', 'ironi-ks',
      'hapoel-jerusalem', 'maccabi-pt', 'bnei-sakhnin', 'hapoel-hadera',
      'hapoel-akko', 'ms-ashdod',
    ],
    totalRounds: 26,
    promotionSpots: 0,
    relegationSpots: 2,
    europaSpots: 2,
  },
]

export function getLeague(id: string): LeagueDef | undefined {
  return LEAGUES.find(l => l.id === id)
}
