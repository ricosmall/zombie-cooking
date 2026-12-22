import * as T from 'three'
import { plates, ready, loadPlate } from '../slice/plates.js'
import mushroom from './art/item-0.webp'
import greens from './art/item-1.webp'
import heart from '../slice/art/heart.webp'
import carrot from './art/item-3.webp'
import eggplant from './art/item-4.webp'
import pumpkin from './art/item-5.webp'
import guests from './art/guests.webp'
import dishes from './art/dishes.webp'
import carrotHead from './art/carrot.webp'
import carrotRoar from './art/carrot-roar.webp'
import aubergine from './art/aubergine.webp'
import aubergineRoar from './art/aubergine-roar.webp'
import crown from './art/crown.webp'
import crownRoar from './art/crown-roar.webp'
import wall from './art/market-wall.webp'
import sky from './art/market-sky.webp'
import stone from './art/wet-paving.webp'
import stockpot from './art/stockpot.webp'

// Atlas rows follow the triangular recipe order in game/catalog.js.
const rowStart = [0, 6, 11, 15, 18, 20]
export const dishIndex = ({ i, j }) => rowStart[i] + j - i
export { dishes }
export const produce = [mushroom, greens, heart, carrot, eggplant, pumpkin]
const extra = {
  guests,
  dishes,
  carrotHead,
  carrotRoar,
  aubergine,
  aubergineRoar,
  crown,
  crownRoar,
  wall,
  sky,
  stone,
  stockpot,
  ...produce,
}
export const artReady = Promise.all([
  ready,
  ...Object.entries(extra).map(([id, url]) => loadPlate(id, url)),
])

const textures = new Map()
export function mapOf(name) {
  if (!textures.has(name)) {
    const map = new T.Texture(plates[name])
    map.colorSpace = T.SRGBColorSpace
    map.needsUpdate = true
    textures.set(name, map)
  }
  return textures.get(name)
}
