export interface Player {
  name: string
  score: number
}

export interface Question {
  id: number
  question: string
  correct_answer: string
  topic: string
}

export type GamePhase = 'setup' | 'playing' | 'judging' | 'round_result' | 'gameover'

export interface RoundResult {
  question: Question
  answer: string
  point: boolean
  playerIndex: 0 | 1
}

export interface GameState {
  players: [Player, Player]
  currentPlayerIndex: 0 | 1
  questions: Question[]
  currentQuestionIndex: number
  currentAnswer: string
  totalRounds: number
  phase: GamePhase
  lastResult: RoundResult | null
}
