import { useEffect } from 'react'
import { RoundResult as RoundResultType } from '../types'

interface Props {
  result: RoundResultType
  playerName: string
  onContinue: () => void
}

export default function RoundResult({ result, playerName, onContinue }: Props) {
  useEffect(() => {
    const t = setTimeout(onContinue, 2200)
    return () => clearTimeout(t)
  }, [onContinue])

  return (
    <div className={`screen round-result-screen ${result.point ? 'got-point' : 'no-point'}`}>
      <div className="result-icon">{result.point ? '✅' : '❌'}</div>
      <div className="result-text">
        {result.point
          ? <><strong>{playerName}</strong> קיבל נקודה!</>
          : <><strong>{playerName}</strong> — פסול!</>}
      </div>
      {result.answer === '' && <div className="result-sub">לא ענה בזמן</div>}
    </div>
  )
}
