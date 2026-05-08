import { useState, useCallback } from 'react'
import { GameState, Player, RoundResult } from './types'
import { ALL_QUESTIONS, shuffleQuestions } from './data/questions'
import SetupScreen from './components/SetupScreen'
import GameScreen from './components/GameScreen'
import JudgeScreen from './components/JudgeScreen'
import RoundResultComponent from './components/RoundResult'
import ResultScreen from './components/ResultScreen'

function initialState(): GameState {
  return {
    players: [{ name: '', score: 0 }, { name: '', score: 0 }],
    currentPlayerIndex: 0,
    questions: [],
    currentQuestionIndex: 0,
    currentAnswer: '',
    totalRounds: 10,
    phase: 'setup',
    lastResult: null,
  }
}

export default function App() {
  const [state, setState] = useState<GameState>(initialState)

  function startGame(players: [Player, Player], totalRounds: number) {
    const questions = shuffleQuestions(ALL_QUESTIONS).slice(0, totalRounds)
    setState({
      players,
      currentPlayerIndex: 0,
      questions,
      currentQuestionIndex: 0,
      currentAnswer: '',
      totalRounds,
      phase: 'playing',
      lastResult: null,
    })
  }

  function handleAnswer(answer: string) {
    setState(s => ({ ...s, currentAnswer: answer, phase: 'judging' }))
  }

  function handleJudge(point: boolean) {
    setState(s => {
      const result: RoundResult = {
        question: s.questions[s.currentQuestionIndex],
        answer: s.currentAnswer,
        point,
        playerIndex: s.currentPlayerIndex,
      }
      const updatedPlayers: [Player, Player] = [
        { ...s.players[0] },
        { ...s.players[1] },
      ]
      if (point) {
        updatedPlayers[s.currentPlayerIndex].score += 1
      }
      return { ...s, players: updatedPlayers, lastResult: result, phase: 'round_result' }
    })
  }

  const handleContinue = useCallback(() => {
    setState(s => {
      const nextQuestionIndex = s.currentQuestionIndex + 1
      if (nextQuestionIndex >= s.totalRounds) {
        return { ...s, phase: 'gameover' }
      }
      const nextPlayerIndex: 0 | 1 = s.currentPlayerIndex === 0 ? 1 : 0
      return {
        ...s,
        currentPlayerIndex: nextPlayerIndex,
        currentQuestionIndex: nextQuestionIndex,
        currentAnswer: '',
        phase: 'playing',
      }
    })
  }, [])

  function newGame() {
    setState(initialState())
  }

  const { phase, players, questions, currentQuestionIndex, currentAnswer, totalRounds, lastResult } = state
  const currentPlayer = players[state.currentPlayerIndex]
  const judgePlayer = players[state.currentPlayerIndex === 0 ? 1 : 0]
  const currentQuestion = questions[currentQuestionIndex]

  return (
    <div className="app">
      {phase === 'setup' && (
        <SetupScreen onStart={startGame} />
      )}

      {phase === 'playing' && currentQuestion && (
        <GameScreen
          currentPlayer={currentPlayer}
          question={currentQuestion}
          roundNumber={currentQuestionIndex + 1}
          totalRounds={totalRounds}
          onSubmit={handleAnswer}
        />
      )}

      {phase === 'judging' && currentQuestion && (
        <JudgeScreen
          judge={judgePlayer}
          answeringPlayer={currentPlayer}
          question={currentQuestion}
          answer={currentAnswer}
          onJudge={handleJudge}
        />
      )}

      {phase === 'round_result' && lastResult && (
        <RoundResultComponent
          result={lastResult}
          playerName={players[lastResult.playerIndex].name}
          onContinue={handleContinue}
        />
      )}

      {phase === 'gameover' && (
        <ResultScreen players={players} onNewGame={newGame} />
      )}

      {(phase === 'playing' || phase === 'judging') && (
        <div className="scoreboard-bar">
          <span className={`score-chip ${state.currentPlayerIndex === 0 ? 'active' : ''}`}>
            {players[0].name}: {players[0].score}
          </span>
          <span className={`score-chip ${state.currentPlayerIndex === 1 ? 'active' : ''}`}>
            {players[1].name}: {players[1].score}
          </span>
        </div>
      )}
    </div>
  )
}
