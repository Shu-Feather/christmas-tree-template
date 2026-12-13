const tracks = import.meta.glob<string>('./custom/music.mp3', {
  eager: true, query: '?url', import: 'default',
})

let music: AudioContext | undefined
let player: AudioBufferSourceNode | undefined
let loading: Promise<void>

// Request media playback for both the music box and custom tracks on iOS.
// Browsers without Audio Session support keep their default routing.
function setSession(type: 'playback' | 'auto') {
  const { audioSession } = navigator as Navigator & { audioSession?: { type: string } }
  if (!audioSession || audioSession.type === type) return
  try {
    audioSession.type = type
  } catch (error) {
    console.warn('Could not change the audio session type', error)
  }
}

function tone(ctx: BaseAudioContext, hz: number, start: number, volume: number, decay: number) {
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.frequency.value = hz
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + 0.009)
  gain.gain.exponentialRampToValueAtTime(0.00001, start + decay)
  oscillator.connect(gain).connect(ctx.destination)
  oscillator.start(start)
  oscillator.stop(start + decay)
}

function frequency(note: number) {
  return 440 * 2 ** ((note - 69) / 12)
}

function bell(ctx: BaseAudioContext, note: number, start: number, volume: number) {
  // The slightly sharp upper partials fade first, leaving a soft sine tail.
  const hz = frequency(note)
  tone(ctx, hz, start, volume, 2.1)
  tone(ctx, hz * 2.01, start, volume * 0.24, 0.68)
  tone(ctx, hz * 4.17, start, volume * 0.09, 0.23)
}

// Original music-box waltz. Each bar starts with two accompaniment notes,
// followed by six eighth-note melody slots. Zero lets the previous note ring.
const waltz = [
  [57, 64, 76, 0, 81,  0, 83, 81],
  [54, 61, 85, 0,  0, 81, 76,  0],
  [50, 57, 78, 0, 74,  0, 81,  0],
  [52, 59, 76, 0,  0, 78, 80, 83],
  [49, 56, 88, 0, 85,  0, 83, 80],
  [50, 57, 81, 0,  0, 78, 76, 74],
  [52, 59, 71, 0, 76,  0, 80, 83],
  [57, 64, 81, 0,  0,  0,  0,  0],
]

async function loadTrack(ctx: AudioContext) {
  const url = tracks['./custom/music.mp3']
  let buffer: AudioBuffer
  let loopStart = 0
  if (url) {
    const response = await fetch(url)
    if (!response.ok) throw new Error('Could not load custom/music.mp3')
    buffer = await ctx.decodeAudioData(await response.arrayBuffer())
  } else {
    // Repeat bar one after the cadence so its tail overlaps the new phrase.
    // The 2.4-second bar outlasts every bell, making both loop edges match.
    const step = Math.round(ctx.sampleRate * 0.4)
    const bars = [...waltz, waltz[0]]
    const mix = new OfflineAudioContext(1, bars.length * 6 * step, ctx.sampleRate)
    bars.forEach(([bass, fifth, ...melody], i) => {
      const start = i * 6 * step / ctx.sampleRate
      tone(mix, frequency(bass), start, 0.019, 2.1)
      bell(mix, fifth, start + 2 * step / ctx.sampleRate, 0.009)
      melody.forEach((note, j) => {
        if (note) bell(mix, note, start + j * step / ctx.sampleRate, 0.024)
      })
    })
    buffer = await mix.startRendering()
    loopStart = 6 * step / ctx.sampleRate
  }
  if (music !== ctx) return
  const track = ctx.createBufferSource()
  const level = ctx.createGain()
  track.buffer = buffer
  track.loop = true
  track.loopStart = loopStart
  level.gain.value = url ? 0.4 : 1
  track.connect(level).connect(ctx.destination)
  track.start()
  player = track
}

export function musicState() {
  if (music?.state !== 'running') return 'paused'
  return player ? 'playing' : 'loading'
}

export async function setMusic(enabled: boolean, onStateChange: () => void) {
  if (!enabled) {
    const previous = music
    music = undefined
    if (previous) previous.onstatechange = null
    player?.stop()
    player = undefined
    setSession('auto')
    await previous?.close()
    return
  }
  // A blocked resume can stay pending until a gesture. Share the context and
  // source across attempts, but call resume synchronously in every gesture.
  setSession('playback')
  if (!music || music.state === 'closed') {
    music = new AudioContext()
    music.onstatechange = onStateChange
    player = undefined
    loading = loadTrack(music).then(onStateChange)
  }
  const resume = music.resume().catch(error => {
    if (error.name !== 'NotAllowedError') throw error
  })
  await Promise.all([resume, loading])
}

export function pauseMusic() {
  const ctx = music
  ctx?.suspend().catch(error => {
    if (ctx === music) console.warn('Could not pause audio playback', error)
  })
}

const giftMelody = [69, 73, 76, 78, 76, 73, 71, 73, 69]

export function chime(index: number | 'star'): void {
  const ctx = music
  if (!ctx || ctx.state !== 'running' || document.hidden) return
  const start = ctx.currentTime + 0.01
  if (index === 'star') {
    const finale = [69, 71, 73, 76, 78, 81]
    finale.forEach((note, i) => bell(ctx, note, start + i * 0.13, 0.031))
  } else {
    const note = giftMelody[index]
    if (note) bell(ctx, note, start, 0.038)
  }
}
