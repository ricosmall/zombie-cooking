import { tools } from './catalog.js'

// Keep the existing keys stable across releases. The legacy slot is read-only.
export const LEGACY_KEY = 'moonlitKitchenSave3'
export const SAVE_KEY = 'moonlitKitchenV3'
export const PREFS_KEY = 'moonlitKitchenPrefs3'

export function fresh() {
  return {
    day: 1,
    coins: 0,
    bag: [],
    levels: tools.map((_, i) => (i < 4 ? 1 : 0)),
    parts: 0,
    seals: 0,
    contract: 0,
    stars: 0,
    tickets: [false, false],
    meal: 0,
    route: 0,
    completed: 0,
    favorites: 0,
    record: 0,
    hands: [0, 2],
    known: {},
    buffs: [0, 0, 0, 0],
    guest: 0,
    pot: null,
    plays: 0,
    slain: 0,
    sales: 0,
    boss: 0,
  }
}

// Resolve storage lazily: even accessing localStorage can throw in a sandbox.
export function createSaveStore(storage = () => window.localStorage) {
  let available = true
  const settings = { volume: 0.48, mouse: 1, quality: 1, jolt: true }
  function read(key) {
    try {
      return JSON.parse(storage().getItem(key))
    } catch (error) {
      if (!(error instanceof SyntaxError)) available = false
      return null
    }
  }
  function write(key, value) {
    try {
      if (value === null) storage().removeItem(key)
      else storage().setItem(key, JSON.stringify(value))
      available = true
    } catch {
      available = false
    }
  }
  Object.assign(settings, read(PREFS_KEY))
  let stored = read(SAVE_KEY)
  if (stored === null) {
    const old = read(LEGACY_KEY)
    if (old?.levels?.length === 7 && Array.isArray(old.bag) && old.hands?.length === 2) {
      stored = { ...fresh(), ...old, levels: tools.map((_, i) => old.levels[i] ?? 0) }
      write(SAVE_KEY, stored)
    }
  }
  const valid =
    Array.isArray(stored?.bag) && stored?.levels?.length === tools.length && stored.hands?.length === 2
  return {
    settings,
    state: valid ? { ...fresh(), ...stored } : fresh(),
    saved: valid,
    get available() {
      return available
    },
    save() {
      this.saved = true
      write(SAVE_KEY, this.state)
    },
    saveSettings() {
      write(PREFS_KEY, settings)
    },
    reset() {
      this.state = fresh()
      this.saved = false
      // A deliberate reset must not re-import the legacy slot on next launch.
      write(SAVE_KEY, { reset: true })
    },
  }
}
