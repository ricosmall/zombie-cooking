// Esbuild embeds these as data URLs. Decode before starting the first interactive frame.
import alley from './art/alley.jpg'
import counter from './art/counter.jpg'
import bowl from './art/bowl.webp'
import pot from './art/pot.webp'
import chili from './art/chili.webp'
import heart from './art/heart.webp'
import egg from './art/egg.webp'
import spoon from './art/spoon.webp'
import grin from './art/grin.webp'
import roar from './art/roar.webp'
import eager from './art/eager.webp'
import sip from './art/sip.webp'
import happy from './art/happy.webp'
import claw from './art/claw.webp'
import apron from './art/apron.webp'
import boot from './art/boot.webp'
import step from './art/step.webp'

export const plates = {}
export const ready = Promise.all(
  Object.entries({
    alley,
    counter,
    bowl,
    pot,
    chili,
    heart,
    egg,
    spoon,
    grin,
    roar,
    eager,
    sip,
    happy,
    claw,
    apron,
    boot,
    step,
  }).map(([id, url]) => loadPlate(id, url)),
)

// The load event also participates in document readiness for offline file://
// launches. A separate decode promise can finish after the first input.
export function loadPlate(id, url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      plates[id] = img
      resolve()
    }
    img.onerror = reject
    img.src = url
  })
}
