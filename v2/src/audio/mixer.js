import { Foley } from './bank.js'

// Keep the approved samples intact. Play only the motion for a miss, and place
// the second half of projectile sounds at actual collision time, not a fake timer.
const ranges = {
  2: { swing: [0, 0.14] },
  3: { swing: [0, 0.062] },
  4: { swing: [0, 0.177] },
  5: { launch: [0, 0.447], bounce: [0.448, 0.658], explode: [0.972] },
  6: { launch: [0, 0.279], explode: [0.279] },
}
export function mixer(context, settings) {
  const buffers = new Map(),
    voices = new Set(),
    recent = new Map()
  const master = context.createGain(),
    limiter = context.createDynamicsCompressor()
  master.gain.value = settings.volume * 0.87
  limiter.threshold.value = -7
  limiter.knee.value = 7
  limiter.ratio.value = 12
  limiter.attack.value = 0.002
  limiter.release.value = 0.112
  master.connect(limiter).connect(context.destination)
  function play(id, event = 'all', strength = 1, rate = 1) {
    if (!settings.volume) return
    let now = context.currentTime
    if (id < 2 && now - (recent.get(id) ?? -1) < (id === 0 ? 0.08 : 0.75)) return
    if (!buffers.has(id)) {
      const data = Foley.render(
        Foley.items.findIndex((item) => item[0] === id),
        id === 6 ? 2 : 1,
      )
      const buffer = context.createBuffer(1, data.length, Foley.rate)
      buffer.copyToChannel(data, 0)
      buffers.set(id, buffer)
    }
    const buffer = buffers.get(id),
      [from, to = buffer.duration] = ranges[id]?.[event] || [0]
    const source = context.createBufferSource(),
      envelope = context.createGain()
    const duration = (to - from) / rate
    now = context.currentTime
    const gain = envelope.gain
    gain.setValueAtTime(0, now)
    gain.linearRampToValueAtTime(strength, now + 0.001)
    gain.setValueAtTime(strength, now + duration - 0.012)
    gain.linearRampToValueAtTime(0, now + duration)
    source.buffer = buffer
    source.playbackRate.value = rate
    source.connect(envelope).connect(master)
    const voice = { source, gain }
    source.onended = () => {
      voices.delete(voice)
      source.disconnect()
      envelope.disconnect()
    }
    source.start(now, from, to - from)
    voices.add(voice)
    recent.set(id, now)
  }
  function stop() {
    const now = context.currentTime
    for (let { source, gain } of voices) {
      gain.cancelScheduledValues(now)
      gain.setTargetAtTime(0, now, 0.004)
      source.stop(now + 0.023)
    }
    voices.clear()
    recent.clear()
  }
  return {
    play,
    stop,
    volume: () => master.gain.setTargetAtTime(settings.volume * 0.87, context.currentTime, 0.015),
  }
}
