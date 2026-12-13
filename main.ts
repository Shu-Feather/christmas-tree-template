/// <reference types="vite/client" />
import { star } from './art'
import { album, settings } from './album'
import { firX, hooks, moonDuration, moonOffset, winter, worldHeight } from './scenery'
import { drawPresent, giftArc, wrapping } from './presents'
import { clearing } from './campfire'
import { chime, musicRunning, pauseMusic, setMusic } from './music'
import { setupWishes } from './wishes'

document.title = settings.title
const memories = album()
const storageKey = 'christmas-tree-template:' + settings.albumId

const stage = document.querySelector('main')!
const town = document.querySelector<HTMLCanvasElement>('#town')!
const snow = document.querySelector<HTMLCanvasElement>('#snow')!
const moon = document.querySelector<HTMLButtonElement>('#moon')!
const music = document.querySelector<HTMLButtonElement>('#music')!
const dialog = document.querySelector('dialog')!
const paper = document.querySelector<HTMLElement>('.paper')!
const snapshot = document.querySelector('#snapshot')!
const loading = document.querySelector<HTMLElement>('#loading')!
const failed = document.querySelector<HTMLElement>('#failed')!
const back = document.querySelector<HTMLButtonElement>('#back')!
const groundButton = document.querySelector<HTMLButtonElement>('#ground')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

let noticeTimer: number
function notify(message: string) {
  const notice = document.querySelector('#notice')!
  notice.textContent = message
  clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => { notice.textContent = '' }, 3800)
}

const seen = new Set<number>()
const hung = new Set<number>()
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
  const read = saved.seen
  const displayed = Array.isArray(saved.hung) ? saved.hung : []
  memories.slice(0, star).forEach(({id}, i) => {
    if (Array.isArray(read) && read.includes(id)) seen.add(i)
    if (seen.has(i) && displayed.includes(id)) hung.add(i)
  })
} catch (error) {
  console.warn('Could not restore the opened presents', error)
  notify('无法读取上次的进度，可以从头拆起')
}

const autoplay = new AbortController()
let wantsMusic = true
let request = 0
function showMusic(playing: boolean) {
  music.setAttribute('aria-pressed', String(playing))
  music.title = playing ? '关闭背景音乐' : '播放背景音乐'
}

async function changeMusic(next: boolean, manual = false) {
  const current = ++request
  wantsMusic = next
  if (!next) autoplay.abort()
  try {
    const pending = setMusic(next)
    // A second tap can cancel playback while the recording is decoding.
    showMusic(next && (manual || musicRunning()))
    const playing = await pending
    if (current !== request) return
    if (playing) autoplay.abort()
    showMusic(playing)
  } catch (error) {
    if (current !== request) return
    wantsMusic = false
    autoplay.abort()
    showMusic(false)
    console.warn('Background music was interrupted', error)
    notify('背景音乐暂时无法播放，请点音符重试')
  }
}

music.onclick = () => changeMusic(!musicRunning() && music.getAttribute('aria-pressed') !== 'true', true)
// Let the music button handle its own gesture so a first tap cannot toggle twice.
for (const event of ['pointerdown', 'touchend', 'click', 'keydown']) {
  document.addEventListener(event, e => {
    if (!music.contains(e.target as Node)) void changeMusic(true)
  }, { capture: true, passive: true, signal: autoplay.signal })
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseMusic()
  else if (wantsMusic) void changeMusic(true)
})
if (!document.hidden) void changeMusic(true)

const wishDialog = setupWishes(music, syncMotion)
const ornaments = memories.map((_, i) => {
  const button = document.createElement('button')
  const tile = document.createElement('canvas')
  tile.width = tile.height = 22
  tile.setAttribute('aria-hidden', 'true')
  button.className = i === star ? 'ornament star' : 'ornament'
  tile.style.setProperty('--delay', -(i*1.71%5) + 's')
  tile.style.setProperty('--period', 3.2 + (i*7%9)*.22 + 's')
  button.setAttribute('aria-haspopup', 'dialog')
  button.append(tile)
  button.onclick = () => openPrint(i)
  document.querySelector('#gifts')!.append(button)
  return {button, tile}
})

let finale = seen.size === star ? -10000 : Infinity
let moonStart = -Infinity
moon.onclick = () => {
  if (reduced.matches) {
    moon.animate([
      {boxShadow:'0 0 24px 8px #ffe6a299, inset 0 0 24px #ffe6a288'},
      {boxShadow:'none'},
    ], {duration:700, easing:'ease-out'})
    return
  }
  const now = performance.now()
  if (now - moonStart >= moonDuration * 1000) moonStart = now
}
let effects: ReturnType<typeof winter>
let frame = 0
let lastFrame = -100
let look = 0
let pointer = 0
stage.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse') pointer = 2 * event.clientX / stage.clientWidth - 1
})
stage.addEventListener('pointerleave', () => { pointer = 0 })

function drawFrame(now: number) {
  const time = reduced.matches ? 0 : now / 1000
  const sinceFinal = reduced.matches ? (seen.size === star ? 2 : -1) : (now - finale) / 1000
  look = reduced.matches ? 0 : look + (pointer - look) * .12
  effects(time, sinceFinal, look, reduced.matches ? Infinity : Math.max(0, now - moonStart) / 1000)
}

function animate(now: number) {
  const fps = now - moonStart < moonDuration * 1000 ? 60 : 24
  if (now - lastFrame >= 1000 / fps - 1) {
    drawFrame(now)
    lastFrame = now
  }
  frame = requestAnimationFrame(animate)
}

function syncMotion() {
  cancelAnimationFrame(frame)
  if (!effects || document.hidden || dialog.open || wishDialog.open) return
  drawFrame(performance.now())
  if (!reduced.matches) frame = requestAnimationFrame(animate)
}

function updateGifts() {
  const ready = seen.size === star
  ornaments.forEach(({button, tile}, i) => {
    if (i === star) {
      button.disabled = !ready
      button.setAttribute('aria-label', '树顶的星星')
      button.classList.toggle('lit', ready)
      return
    }
    const onTree = hung.has(i)
    button.className = onTree ? 'ornament hung' : 'ornament parcel'
    button.setAttribute('aria-label', (onTree ? '树上，' : '树下，') +
      (seen.has(i) ? '重看' + memories[i].title : '拆开第' + (i+1) + '份礼物'))
    if (onTree) {
      tile.width = 120
      tile.height = 94
      tile.style.backgroundImage = 'url("' + memories[i].src + '")'
    } else {
      tile.style.backgroundImage = ''
      drawPresent(tile, i, seen.has(i))
    }
  })
}

function arrange(movingIndex?: number) {
  const w = stage.clientWidth, h = stage.clientHeight
  const scale = h / worldHeight
  const slots = giftArc(w,h,clearing(w,h).base)
  ornaments.forEach(({button},i) => {
    if (movingIndex !== undefined && i !== movingIndex) return
    const before = i === movingIndex && !reduced.matches ? button.getBoundingClientRect() : null
    let x, y, width, height
    if (i===star || hung.has(i)) {
      const [u,v] = hooks[i]
      x = w/2+(u-firX)*scale
      y = v*scale
      width = height = i===star ? Math.max(44, h*.061) : Math.min(70, h*.07)
      button.style.zIndex = '1'
    } else {
      const slot = slots[i]
      x = slot.x
      y = slot.y
      width = slot.width
      height = slot.height
      button.style.zIndex = String(Math.round(slot.depth))
    }
    Object.assign(button.style, {
      left:x+'px', top:y+'px', width:width+'px', height:height+'px',
    })
    if (before) {
      const dx = before.left+before.width/2-x, dy = before.top+before.height/2-y
      if (Math.hypot(dx,dy)>1) button.animate([
        {translate: dx+'px '+dy+'px'}, {translate:'0 0'},
      ], {duration:460,easing:'cubic-bezier(.23,.75,.29,1)'})
    }
  })
}

function layout() {
  const w = stage.clientWidth, h = stage.clientHeight
  const scale = h/worldHeight
  const native = Math.min(3,devicePixelRatio)
  town.width = snow.width = Math.round(w*native)
  town.height = snow.height = Math.round(h*native)
  // Both the original image and all interactive points use source coordinates.
  stage.style.setProperty('--unit',scale+'px')
  const offset = moonOffset(w,h)
  moon.style.left = w/2 + offset.x + 'px'
  moon.style.top = offset.y + 'px'
  effects = winter(snow,town)
  arrange()
  if (dialog.open || wishDialog.open) drawFrame(performance.now())
  else syncMotion()
}
let active = -1
let viewed = false
function displayPrint() {
  const memory = memories[active]
  const path = memory.src
  snapshot.querySelector('img')?.remove()
  snapshot.classList.remove('photo')
  loading.hidden = false
  failed.hidden = true
  viewed = false
  function showActions() {
    groundButton.hidden = !viewed || active === star
    back.textContent = groundButton.hidden ? '回到树下' : hung.has(active) ? '留在树上' : '挂到树上'
  }
  showActions()
  // Remove the previous image on close or retry so late events cannot grant credit.
  const image = new Image()
  image.alt = memory.alt
  image.hidden = true
  image.onload = () => {
    if (!image.isConnected || !dialog.open) return
    loading.hidden = true
    snapshot.classList.add('photo')
    snapshot.classList.toggle('illustration', memory.illustration)
    image.hidden = false
    viewed = true
    showActions()
  }
  image.onerror = () => {
    if (!image.isConnected || !dialog.open) return
    loading.hidden = true
    failed.hidden = false
  }
  snapshot.append(image)
  image.src = path
}

function openPrint(i: number) {
  // A native dialog closes before its queued close event returns the previous print.
  if (active !== -1) return
  active = i
  dialog.setAttribute('aria-label', memories[i].title)
  document.querySelector('#caption')!.textContent = memories[i].line
  const rect = ornaments[i].button.getBoundingClientRect()
  paper.style.setProperty('--dx', rect.x + rect.width / 2 - innerWidth / 2 + 'px')
  paper.style.setProperty('--dy', rect.y + rect.height / 2 - innerHeight / 2 + 40 + 'px')
  displayPrint()
  dialog.returnValue = ''
  // Native modal dialogs make the rest of the page inert. Keep the same
  // music button available inside the dialog, including for keyboard users.
  dialog.append(music)
  dialog.showModal()
  syncMotion()
  if (i === star) chime('star')
}

document.querySelector<HTMLButtonElement>('#retry')!.onclick = () => {
  displayPrint()
  back.focus({preventScroll: true})
}
back.onclick = () => dialog.close('hang')
groundButton.onclick = () => dialog.close('ground')
dialog.onclick = event => {
  if (event.target === dialog) dialog.close()
}
dialog.onclose = () => {
  stage.insertBefore(music, document.querySelector('#gifts'))
  const i = active
  active = -1
  snapshot.querySelector('img')?.remove()
  if (viewed && i !== star) {
    const first = !seen.has(i)
    const wasHung = hung.has(i)
    if (dialog.returnValue === 'hang') hung.add(i)
    if (dialog.returnValue === 'ground') hung.delete(i)
    seen.add(i)
    if (first) {
      chime(seen.size - 1)
      if (seen.size === star) finale = performance.now()
    }
    if (first || wasHung !== hung.has(i)) {
      try {
        localStorage.setItem(storageKey, JSON.stringify({
          seen: [...seen].map(n => memories[n].id),
          hung: [...hung].map(n => memories[n].id),
        }))
      } catch (error) {
        console.warn('Could not save the opened presents', error)
        notify('进度只在本次打开时保留')
      }
      updateGifts()
      if (wasHung !== hung.has(i)) arrange(i)
    }
  }
  ornaments[i].button.focus({preventScroll: true})
  syncMotion()
}

updateGifts()
wrapping.addEventListener('load',updateGifts,{once:true})
for (const sprite of town.querySelectorAll('img')) sprite.addEventListener('load',layout,{once:true})
new ResizeObserver(layout).observe(stage)
reduced.addEventListener('change', syncMotion)
document.addEventListener('visibilitychange', syncMotion)
