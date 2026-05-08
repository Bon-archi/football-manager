import { useState, useCallback } from 'react'
import './fm.css'
import { GameSave, FMScreen, Team, MatchResult, Player } from './types'
import { loadGame, saveGame, hasSave } from './store'
import { simulateRoundForAI, advanceRound, updateStandings, isSeasonOver, startNewSeasonFromOld } from './engine/seasonEngine'
import { buildBestLineup, updatePlayerForm } from './engine/aiEngine'

import ClubSelect from './components/ClubSelect'
import Dashboard from './components/Dashboard'
import SquadScreen from './components/SquadScreen'
import PlayerProfile from './components/PlayerProfile'
import TacticsScreen from './components/TacticsScreen'
import TransferMarket from './components/TransferMarket'
import MatchDay from './components/MatchDay'
import LeagueTable from './components/LeagueTable'
import SeasonCalendar from './components/SeasonCalendar'
import SeasonEnd from './components/SeasonEnd'

interface Props {
  onBack: () => void
}

type SubScreen = FMScreen | 'club-select' | 'loading'

const NAV_ITEMS: { id: FMScreen; icon: string; label: string }[] = [
  { id: 'dashboard',       icon: '🏠', label: 'בית' },
  { id: 'squad',           icon: '👥', label: 'סגל' },
  { id: 'tactics',         icon: '🧠', label: 'טקטיקה' },
  { id: 'league-table',    icon: '📊', label: 'טבלה' },
  { id: 'season-calendar', icon: '📅', label: 'לוח' },
]

export default function FootballManager({ onBack }: Props) {
  const [save, setSave] = useState<GameSave | null>(() => loadGame())
  const [screen, setScreen] = useState<SubScreen>(hasSave() && loadGame() ? 'dashboard' : 'club-select')
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null)

  const persistSave = useCallback((newSave: GameSave) => {
    setSave(newSave)
    saveGame(newSave)
  }, [])

  function handleStart(newSave: GameSave) {
    const readySave = {
      ...newSave,
      allTeams: newSave.allTeams.map(t => buildBestLineup(t)),
    }
    persistSave(readySave)
    setScreen('dashboard')
  }

  function handleNavigate(s: FMScreen, _data?: unknown) {
    setScreen(s)
  }

  function handleSelectPlayer(playerId: string) {
    setSelectedPlayerId(playerId)
    setScreen('player-profile')
  }

  function handleUpdateTactics(updatedTeam: Team) {
    if (!save) return
    const newSave: GameSave = {
      ...save,
      allTeams: save.allTeams.map(t => t.id === updatedTeam.id ? updatedTeam : t),
    }
    persistSave(newSave)
  }

  function handleBuyPlayer(playerId: string, price: number) {
    if (!save) return
    const humanTeam = save.allTeams.find(t => t.id === save.humanTeamId)!
    if (humanTeam.budget < price) return

    // מצא שחקן בשוק החופשי או ב-free agents
    let player = save.freeAgents.find(p => p.id === playerId)
    if (!player) {
      // שחקן שנוצר דינמית — צור אחד חדש עם אותו ID
      const allPlayers = save.allTeams.flatMap(t => t.players)
      player = allPlayers.find(p => p.id === playerId)
    }
    if (!player) return

    const updatedPlayer: Player = { ...player, teamId: save.humanTeamId }

    const updatedTeams = save.allTeams.map(t => {
      if (t.id === save.humanTeamId) {
        return {
          ...t,
          players: [...t.players, updatedPlayer],
          budget: t.budget - price,
          currentWages: t.currentWages + updatedPlayer.salary,
        }
      }
      return t
    })

    const newSave: GameSave = {
      ...save,
      allTeams: updatedTeams,
      freeAgents: save.freeAgents.filter(p => p.id !== playerId),
    }
    persistSave(newSave)
    alert(`✅ ${updatedPlayer.name} הצטרף לסגל!`)
  }

  function handleSellPlayer(playerId: string) {
    if (!save) return
    const humanTeam = save.allTeams.find(t => t.id === save.humanTeamId)!
    const player = humanTeam.players.find(p => p.id === playerId)
    if (!player) return

    const soldPrice = Math.round(player.value * 0.85)

    const updatedTeams = save.allTeams.map(t => {
      if (t.id === save.humanTeamId) {
        return {
          ...t,
          players: t.players.filter(p => p.id !== playerId),
          budget: t.budget + soldPrice,
          currentWages: Math.max(0, t.currentWages - player.salary),
          tactics: {
            ...t.tactics,
            lineup: Object.fromEntries(
              Object.entries(t.tactics.lineup).filter(([, v]) => v !== playerId)
            ) as typeof t.tactics.lineup,
          },
        }
      }
      return t
    })

    const newSave: GameSave = {
      ...save,
      allTeams: updatedTeams,
      freeAgents: [...save.freeAgents, { ...player, teamId: 'free' }],
    }
    persistSave(newSave)
    alert(`💸 ${player.name} נמכר תמורת ${Math.round(soldPrice / 1000)}K₪`)
    setScreen('squad')
  }

  function handleMatchComplete(result: MatchResult, fixtureId: string) {
    if (!save) return

    const fixture = save.currentSeason.fixtures.find(f => f.id === fixtureId)!
    const isHome = fixture.homeTeamId === save.humanTeamId
    const hWon = result.homeGoals > result.awayGoals
    const drew = result.homeGoals === result.awayGoals

    // עדכן fixtures
    const updatedFixtures = save.currentSeason.fixtures.map(f =>
      f.id === fixtureId ? { ...f, result, played: true } : f
    )

    // עדכן standings
    let updatedStandings = updateStandings(
      save.currentSeason.standings,
      fixture.homeTeamId,
      fixture.awayTeamId,
      result.homeGoals,
      result.awayGoals,
    )

    // עדכן topScorers
    const updatedTopScorers = [...save.currentSeason.topScorers]
    for (const ev of result.events) {
      if (ev.type === 'goal' || ev.type === 'penalty_goal') {
        if (!ev.playerId) continue
        const existing = updatedTopScorers.find(ts => ts.playerId === ev.playerId)
        if (existing) existing.goals++
        else updatedTopScorers.push({ playerId: ev.playerId, teamId: ev.teamId, goals: 1, assists: 0 })
      }
    }
    updatedTopScorers.sort((a, b) => b.goals - a.goals)

    // עדכן פורמה
    let updatedTeams = save.allTeams.map(t => {
      if (t.id === fixture.homeTeamId) return updatePlayerForm(t, hWon, drew)
      if (t.id === fixture.awayTeamId) return updatePlayerForm(t, !hWon && !drew, drew)
      return t
    })

    // סמולציה AI לשאר המחזור
    const updatedSeason = {
      ...save.currentSeason,
      fixtures: updatedFixtures,
      standings: updatedStandings,
      topScorers: updatedTopScorers,
    }

    const { updatedSeason: seasonAfterAI, updatedTeams: teamsAfterAI } =
      simulateRoundForAI(updatedSeason, updatedTeams, save.humanTeamId)

    const advancedSeason = advanceRound(seasonAfterAI)

    const newSave: GameSave = {
      ...save,
      currentSeason: advancedSeason,
      allTeams: teamsAfterAI,
    }

    persistSave(newSave)
    setScreen('dashboard')
  }

  function handleNextSeason() {
    if (!save) return
    const newSave = startNewSeasonFromOld(save)
    persistSave(newSave)
    setScreen('dashboard')
  }

  // ===== RENDER =====

  if (!save || screen === 'club-select') {
    return (
      <div className="fm-app">
        <ClubSelect
          onStart={handleStart}
          existingSave={hasSave() ? loadGame() : null}
          onContinue={() => {
            const s = loadGame()
            if (s) { setSave(s); setScreen('dashboard') }
          }}
        />
      </div>
    )
  }

  // מסכים עם ניווט תחתון
  const showNav = ['dashboard', 'squad', 'tactics', 'league-table', 'season-calendar'].includes(screen)

  return (
    <div className="fm-app">
      {/* HEADER לכל מסך פרט ל-dashboard ו-match-day */}
      {screen !== 'dashboard' && screen !== 'match-day' && (
        <div className="fm-header">
          <button
            className="fm-back-btn"
            onClick={() => {
              if (screen === 'player-profile') { setScreen('squad'); return }
              setScreen('dashboard')
            }}
          >
            ← חזור
          </button>
          <div>
            <div className="fm-header-title">
              {screen === 'squad' && '👥 הסגל'}
              {screen === 'player-profile' && '⚽ שחקן'}
              {screen === 'tactics' && '🧠 טקטיקה'}
              {screen === 'transfer-market' && '💰 שוק העברות'}
              {screen === 'league-table' && '📊 טבלת ליגה'}
              {screen === 'season-calendar' && '📅 לוח משחקים'}
              {screen === 'season-end' && '🏆 סוף עונה'}
            </div>
            <div className="fm-header-sub">
              עונה {save.currentSeason.number}
            </div>
          </div>
        </div>
      )}

      <div className={showNav ? 'fm-content' : ''} style={{ overflowY: 'auto', flex: 1 }}>
        {screen === 'dashboard' && (
          <Dashboard save={save} onNavigate={handleNavigate} onBack={onBack} />
        )}

        {screen === 'squad' && (
          <SquadScreen save={save} onNavigate={handleNavigate} onSelectPlayer={handleSelectPlayer} />
        )}

        {screen === 'player-profile' && selectedPlayerId && (
          <PlayerProfile
            save={save}
            playerId={selectedPlayerId}
            onBack={() => setScreen('squad')}
            onSell={handleSellPlayer}
          />
        )}

        {screen === 'tactics' && (
          <TacticsScreen save={save} onSave={handleUpdateTactics} />
        )}

        {screen === 'transfer-market' && (
          <TransferMarket
            save={save}
            onBuy={handleBuyPlayer}
            onSell={handleSellPlayer}
          />
        )}

        {screen === 'match-day' && (
          <MatchDay
            save={save}
            onMatchComplete={handleMatchComplete}
            onBack={() => setScreen('dashboard')}
          />
        )}

        {screen === 'league-table' && (
          <LeagueTable save={save} onNavigate={handleNavigate} />
        )}

        {screen === 'season-calendar' && (
          <SeasonCalendar save={save} onNavigate={handleNavigate} />
        )}

        {screen === 'season-end' && (
          <SeasonEnd
            save={save}
            onNextSeason={handleNextSeason}
            onMainMenu={() => setScreen('dashboard')}
          />
        )}
      </div>

      {/* ניווט תחתון */}
      {showNav && (
        <nav className="fm-nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`fm-nav-item ${screen === item.id ? 'active' : ''}`}
              onClick={() => setScreen(item.id)}
            >
              <span className="fm-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
