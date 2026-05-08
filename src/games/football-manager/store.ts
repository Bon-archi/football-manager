import { GameSave } from './types'

const SAVE_KEY = 'fm_save_v1'

export function saveGame(save: GameSave): void {
  save.lastPlayed = new Date().toISOString()
  localStorage.setItem(SAVE_KEY, JSON.stringify(save))
}

export function loadGame(): GameSave | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as GameSave
  } catch {
    return null
  }
}

export function deleteSave(): void {
  localStorage.removeItem(SAVE_KEY)
}

export function hasSave(): boolean {
  return localStorage.getItem(SAVE_KEY) !== null
}
