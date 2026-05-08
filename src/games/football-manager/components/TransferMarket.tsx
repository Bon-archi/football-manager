import { useState } from 'react'
import { GameSave, Player } from '../types'
import { calcPlayerOverall, positionLabel, generatePlayer } from '../data/playerGenerator'

interface Props {
  save: GameSave
  onBuy: (playerId: string, price: number) => void
  onSell: (playerId: string) => void
}

function formatMoney(n: number): string {
  if (n >= 1_000_000) return `₪${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1000) return `₪${(n / 1000).toFixed(0)}K`
  return `₪${n}`
}

function generateMarketPlayers(save: GameSave): Player[] {
  const allPlayerIds = new Set(save.allTeams.flatMap(t => t.players.map(p => p.id)))
  const freeAgents = save.freeAgents.filter(p => !allPlayerIds.has(p.id))

  // צור שחקני שוק אם אין מספיק
  while (freeAgents.length < 20) {
    const rating = 55 + Math.floor(Math.random() * 30)
    freeAgents.push(generatePlayer('market', rating))
  }

  return freeAgents.slice(0, 20)
}

export default function TransferMarket({ save, onBuy, onSell }: Props) {
  const [tab, setTab] = useState<'market' | 'my-squad' | 'offers'>('market')
  const [negotiating, setNegotiating] = useState<{ player: Player; offered: number } | null>(null)
  const [offerAmount, setOfferAmount] = useState('')

  const humanTeam = save.allTeams.find(t => t.id === save.humanTeamId)!
  const marketPlayers = generateMarketPlayers(save)
  const pendingOffers = save.currentSeason.pendingOffers.filter(o => o.toTeamId === save.humanTeamId)

  function canAfford(price: number): boolean {
    return humanTeam.budget >= price
  }

  function startNegotiation(player: Player) {
    setNegotiating({ player, offered: Math.round(player.value * 0.75) })
    setOfferAmount(String(Math.round(player.value * 0.75)))
  }

  function submitOffer() {
    if (!negotiating) return
    const offered = parseInt(offerAmount)
    if (isNaN(offered) || offered <= 0) return

    const minPrice = negotiating.player.value * 0.6
    if (offered >= minPrice && canAfford(offered)) {
      onBuy(negotiating.player.id, offered)
      setNegotiating(null)
    } else if (offered < minPrice) {
      alert(`${negotiating.player.name} דחה את ההצעה. המחיר המינימלי הוא ${formatMoney(Math.round(minPrice))}`)
    } else {
      alert('אין לך מספיק תקציב!')
    }
  }

  return (
    <div>
      {/* תקציב */}
      <div className="fm-budget-bar">
        <span className="fm-budget-label">תקציב זמין</span>
        <span className="fm-budget-value">{formatMoney(humanTeam.budget)}</span>
      </div>

      {!save.currentSeason.transferWindowOpen && (
        <div className="fm-alert fm-alert-warning" style={{ margin: '12px 16px' }}>
          🔒 חלון העברות סגור כרגע
        </div>
      )}

      {/* טאבים */}
      <div className="fm-transfer-tabs">
        <button className={`fm-transfer-tab ${tab === 'market' ? 'active' : ''}`} onClick={() => setTab('market')}>
          שוק ({marketPlayers.length})
        </button>
        <button className={`fm-transfer-tab ${tab === 'my-squad' ? 'active' : ''}`} onClick={() => setTab('my-squad')}>
          הסגל שלי
        </button>
        <button className={`fm-transfer-tab ${tab === 'offers' ? 'active' : ''}`} onClick={() => setTab('offers')}>
          הצעות {pendingOffers.length > 0 && `(${pendingOffers.length})`}
        </button>
      </div>

      {/* שוק */}
      {tab === 'market' && marketPlayers.map(player => {
        const overall = calcPlayerOverall(player)
        const affordable = canAfford(player.value)
        const windowOpen = save.currentSeason.transferWindowOpen

        return (
          <div key={player.id} className="fm-market-player">
            <div style={{
              width: 34, height: 34, borderRadius: 8,
              background: 'var(--fm-surface2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 10, fontWeight: 800, color: 'var(--fm-text-muted)',
              flexShrink: 0,
            }}>
              {player.position}
            </div>
            <div className="fm-market-player-info">
              <div className="fm-market-player-name">{player.name}</div>
              <div className="fm-market-player-meta">
                {positionLabel(player.position)} · גיל {player.age} · {overall} כולל
              </div>
            </div>
            <div className="fm-market-player-price">
              <div className="fm-price-value">{formatMoney(player.value)}</div>
              <button
                className="fm-buy-btn"
                disabled={!affordable || !windowOpen}
                onClick={() => startNegotiation(player)}
              >
                {windowOpen ? (affordable ? 'קנה' : 'יקר') : 'סגור'}
              </button>
            </div>
          </div>
        )
      })}

      {/* הסגל שלי */}
      {tab === 'my-squad' && humanTeam.players.map(player => {
        const overall = calcPlayerOverall(player)
        return (
          <div key={player.id} className="fm-market-player">
            <div style={{
              width: 34, height: 34, borderRadius: 8,
              background: 'var(--fm-surface2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 10, fontWeight: 800, color: 'var(--fm-text-muted)',
              flexShrink: 0,
            }}>
              {player.position}
            </div>
            <div className="fm-market-player-info">
              <div className="fm-market-player-name">{player.name}</div>
              <div className="fm-market-player-meta">
                {positionLabel(player.position)} · גיל {player.age} · {overall} כולל
              </div>
            </div>
            <div className="fm-market-player-price">
              <div className="fm-price-value">{formatMoney(player.value)}</div>
              <button
                className="fm-buy-btn"
                style={{ background: '#7f1d1d', borderColor: 'var(--fm-red)' }}
                disabled={!save.currentSeason.transferWindowOpen}
                onClick={() => onSell(player.id)}
              >
                מכור
              </button>
            </div>
          </div>
        )
      })}

      {/* הצעות שהתקבלו */}
      {tab === 'offers' && (
        <>
          {pendingOffers.length === 0 ? (
            <div className="fm-empty-state">אין הצעות ממתינות</div>
          ) : (
            pendingOffers.map(offer => {
              const fromTeam = save.allTeams.find(t => t.id === offer.fromTeamId)
              const player = humanTeam.players.find(p => p.id === offer.playerId)
              if (!player || !fromTeam) return null

              return (
                <div key={offer.id} className="fm-card" style={{ margin: '12px 16px' }}>
                  <div style={{ fontWeight: 700, marginBottom: 8 }}>
                    הצעה מ{fromTeam.name}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--fm-text-muted)', marginBottom: 12 }}>
                    עבור: {player.name} | סכום: {formatMoney(offer.fee)}
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      className="fm-buy-btn"
                      style={{ flex: 1 }}
                      onClick={() => onSell(player.id)}
                    >
                      ✅ קבל
                    </button>
                    <button
                      className="fm-buy-btn"
                      style={{ flex: 1, background: 'transparent', border: '1px solid var(--fm-border)', color: 'var(--fm-text)' }}
                      onClick={() => {}}
                    >
                      ❌ דחה
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </>
      )}

      {/* מודל משא ומתן */}
      {negotiating && (
        <div className="fm-modal-overlay" onClick={() => setNegotiating(null)}>
          <div className="fm-modal" onClick={e => e.stopPropagation()}>
            <div className="fm-modal-title">מו"מ — {negotiating.player.name}</div>
            <div style={{ fontSize: 13, color: 'var(--fm-text-muted)', marginBottom: 16 }}>
              ערך שוק: {formatMoney(negotiating.player.value)} | תקציב: {formatMoney(humanTeam.budget)}
            </div>
            <div style={{ marginBottom: 8, fontSize: 13, color: 'var(--fm-text-muted)' }}>
              סכום ההצעה שלך (₪):
            </div>
            <input
              className="fm-input"
              type="number"
              value={offerAmount}
              onChange={e => setOfferAmount(e.target.value)}
              placeholder="הכנס סכום..."
            />
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button className="fm-btn-primary" onClick={submitOffer} style={{ flex: 1 }}>
                שלח הצעה
              </button>
              <button
                onClick={() => setNegotiating(null)}
                style={{
                  flex: 1, background: 'transparent', border: '1px solid var(--fm-border)',
                  color: 'var(--fm-text)', borderRadius: 10, padding: 14, cursor: 'pointer',
                  fontFamily: 'inherit', fontSize: 14, fontWeight: 600,
                }}
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
