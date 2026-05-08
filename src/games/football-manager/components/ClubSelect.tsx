import { useState } from 'react'
import { TEAM_TEMPLATES, getDifficultyLabel } from '../data/teams'
import { generateSquad } from '../data/playerGenerator'
import { buildBestLineup } from '../engine/aiEngine'
import { createNewSeason } from '../engine/seasonEngine'
import { Team, GameSave } from '../types'
import { saveGame } from '../store'

interface Props {
  onStart: (save: GameSave) => void
  existingSave: GameSave | null
  onContinue: () => void
}

export default function ClubSelect({ onStart, existingSave, onContinue }: Props) {
  const [managerName, setManagerName] = useState('')
  const [showNameModal, setShowNameModal] = useState(false)
  const [selectedTeamId, setSelectedTeamId] = useState('')

  function handleSelectTeam(teamId: string) {
    setSelectedTeamId(teamId)
    setShowNameModal(true)
  }

  function handleStart() {
    if (!managerName.trim()) return

    // יצירת כל הקבוצות עם שחקנים
    const allTeams: Team[] = TEAM_TEMPLATES.map(template => {
      const players = generateSquad(template.id, template.leagueRating)
      const currentWages = players.reduce((sum, p) => sum + p.salary, 0)
      const team: Team = { ...template, players, currentWages }
      return buildBestLineup(team)
    })

    // סמן קבוצת אנוש
    const humanTeamIdx = allTeams.findIndex(t => t.id === selectedTeamId)
    if (humanTeamIdx >= 0) allTeams[humanTeamIdx] = { ...allTeams[humanTeamIdx], isHuman: true }

    const season = createNewSeason(allTeams, 1, 'israeli-premier')

    const save: GameSave = {
      version: '1.0',
      managerName: managerName.trim(),
      humanTeamId: selectedTeamId,
      currentSeason: season,
      pastSeasons: [],
      allTeams,
      freeAgents: [],
      totalSeasons: 1,
      trophies: [],
      createdAt: new Date().toISOString(),
      lastPlayed: new Date().toISOString(),
    }

    saveGame(save)
    onStart(save)
  }

  function getRatingStars(rating: number): string {
    const stars = Math.round(rating / 18)
    return '★'.repeat(stars) + '☆'.repeat(5 - stars)
  }

  function formatBudget(budget: number): string {
    return `₪${(budget / 1_000_000).toFixed(1)}M`
  }

  return (
    <div className="fm-club-select">
      {existingSave && (
        <div style={{ padding: '16px', borderBottom: '1px solid var(--fm-border)' }}>
          <div style={{
            background: 'rgba(16,185,129,0.1)',
            border: '1px solid rgba(16,185,129,0.3)',
            borderRadius: '12px',
            padding: '14px',
          }}>
            <div style={{ fontSize: '13px', color: 'var(--fm-text-muted)', marginBottom: '4px' }}>משחק קיים</div>
            <div style={{ fontWeight: 700, color: 'var(--fm-text)' }}>
              {existingSave.managerName} — עונה {existingSave.totalSeasons}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--fm-text-muted)', marginTop: '2px' }}>
              {existingSave.allTeams.find(t => t.id === existingSave.humanTeamId)?.name}
            </div>
            <button
              onClick={onContinue}
              style={{
                marginTop: '10px',
                background: 'var(--fm-green)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 18px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              המשך משחק
            </button>
          </div>
        </div>
      )}

      <div className="fm-club-select-header">
        <div className="fm-club-select-title">⚽ מנהל על</div>
        <div className="fm-club-select-sub">בחר קבוצה להוביל לאליפות</div>
      </div>

      <div className="fm-clubs-grid">
        {TEAM_TEMPLATES.map(team => {
          const diff = getDifficultyLabel(team.leagueRating)
          const initials = team.shortName.slice(0, 3)
          return (
            <div
              key={team.id}
              className="fm-club-card"
              onClick={() => handleSelectTeam(team.id)}
            >
              <div
                className="fm-club-badge"
                style={{ background: team.primaryColor, color: team.secondaryColor }}
              >
                {initials}
              </div>
              <div className="fm-club-name">{team.name}</div>
              <div className="fm-club-city">{team.city}</div>
              <div className="fm-club-meta">
                <span
                  className="fm-difficulty-badge"
                  style={{ color: diff.color, border: `1px solid ${diff.color}30` }}
                >
                  {diff.label}
                </span>
                <span style={{ fontSize: '11px', color: '#9ca3af' }}>
                  {formatBudget(team.budget)}
                </span>
              </div>
              <div className="fm-rating-stars" style={{ marginTop: '6px', fontSize: '11px' }}>
                {getRatingStars(team.leagueRating)}
              </div>
            </div>
          )
        })}
      </div>

      {showNameModal && (
        <div className="fm-modal-overlay" onClick={() => setShowNameModal(false)}>
          <div className="fm-modal" onClick={e => e.stopPropagation()}>
            <div className="fm-modal-title">שם המנהל</div>
            <input
              className="fm-input"
              placeholder="הכנס את שמך..."
              value={managerName}
              onChange={e => setManagerName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleStart()}
              autoFocus
            />
            <button
              className="fm-btn-primary"
              onClick={handleStart}
              disabled={!managerName.trim()}
            >
              התחל לנהל!
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
