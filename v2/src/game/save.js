import { tools } from './catalog.js'

// V1 and V2 use the same keys. Never save an in-progress hunt over its checkpoint.
export const SAVE_KEY = 'moonlitKitchenSave3'
export const PREFS_KEY = 'moonlitKitchenPrefs3'

export function fresh() {
  return {
    day: 1,
    coins: 0,
    bag: [],
    levels: [1, 1, 1, 1, 0, 0, 0],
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
  const stored = read(SAVE_KEY)
  const valid =
    Array.isArray(stored?.bag) && stored?.levels?.length === tools.length && stored.hands?.length === 2
  return {
    settings,
    state: valid ? stored : fresh(),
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
      write(SAVE_KEY, null)
    },
  }
}
