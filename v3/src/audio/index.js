import { mixer } from './mixer.js'
export function createAudio(settings) {
  function unlock() {
    if (!audio && window.AudioContext)
      try {
        audio = new AudioContext()
        mix = mixer(audio, settings)
      } catch {}
    audio?.resume()
  }
  let audio, mix
  const play = (...args) => mix?.play(...args)
  function sound(freq = 370, duration = 0.08, gain = 0.11, type = 'sine', end = freq * 0.74) {
    if (!audio || !settings.volume) return
    const osc = audio.createOscillator(),
      vol = audio.createGain(),
      t = audio.currentTime
    osc.type = type
    osc.frequency.value = freq
    osc.frequency.exponentialRampToValueAtTime(end, t + duration)
    vol.gain.setValueAtTime(gain * settings.volume, t)
    vol.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(vol)
    vol.connect(audio.destination)
    osc.start()
    osc.stop(t + duration)
  }
  function chime() {
    sound(612, 0.15)
    setTimeout(() => sound(918, 0.26), 86)
  }
  return { unlock, play, sound, chime, stop: () => mix?.stop(), volume: () => mix?.volume() }
}
