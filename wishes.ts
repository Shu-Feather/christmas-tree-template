import { firX } from './scenery'
import { chime } from './music'
import { giftNames, trinket } from './trinkets'
import './wishes.css'

interface Gift { id: number, kind: number, message: string, name: string }
interface Page { gifts: Gift[], more: boolean, id?: number }

// Separate from the nine photo hooks. A gift keeps its branch as more arrive.
const branches = [
  [380,518], [425,800], [273,716], [512,816], [336,591], [349,865],
  [339,427], [202,774], [389,986], [346,768], [210,966], [297,954],
]

export function setupWishes(music: HTMLButtonElement, syncMotion: () => void) {
  const dialog = document.querySelector<HTMLDialogElement>('#wish-dialog')!
  const form = document.querySelector<HTMLFormElement>('#wish-form')!
  const title = document.querySelector('#wish-title')!
  const choices = document.querySelector('#choices')!
  const card = document.querySelector<HTMLElement>('#wish-card')!
  const message = form.querySelector('textarea')!
  const name = form.querySelector('input')!
  const status = document.querySelector<HTMLElement>('#wish-status')!
  const send = document.querySelector<HTMLButtonElement>('#hang')!
  const holder = document.querySelector('#wishes')!
  const pages = document.querySelector<HTMLElement>('#wish-pages')!
  const newer = document.querySelector<HTMLButtonElement>('#newer')!
  const older = document.querySelector<HTMLButtonElement>('#older')!
  let token = ''

  function show(wish?: Gift) {
    form.hidden = !!wish
    card.hidden = !wish
    title.textContent = wish ? '圣诞来信' : '挂一份礼物'
    if (wish) {
      document.querySelector('#keepsake')!.replaceChildren(trinket(wish.kind))
      document.querySelector('#message')!.textContent = wish.message
      document.querySelector('#sender')!.textContent = '— ' + (wish.name || '一位朋友')
    }
    dialog.append(music)
    dialog.showModal()
    dialog.scrollTop = 0
    syncMotion()
  }

  // The standalone album has no server. Only a hosted tree can share gifts.
  if (location.protocol === 'file:' || import.meta.env.MODE === 'static') return dialog
  document.querySelector<HTMLElement>('#wish-tools')!.hidden = false
  document.querySelector<HTMLButtonElement>('#compose')!.onclick = () => show()
  document.querySelector<HTMLButtonElement>('#dismiss')!.onclick = () => dialog.close()
  document.querySelector<HTMLButtonElement>('#return-tree')!.onclick = () => dialog.close()
  dialog.onclick = e => { if (e.target === dialog) dialog.close() }
  dialog.onclose = () => {
    document.querySelector('main')!.insertBefore(music, document.querySelector('#wish-tools'))
    syncMotion()
  }

  giftNames.forEach((text, i) => {
    const label = document.createElement('label')
    const radio = document.createElement('input')
    radio.type = 'radio'
    radio.name = 'kind'
    radio.value = String(i)
    radio.defaultChecked = i === 0
    label.append(radio, trinket(i), text)
    choices.append(label)
  })

  function draftChanged() {
    token = ''
    message.setCustomValidity('')
    document.querySelector('#count')!.textContent = message.value.length + ' / 120'
    status.textContent = ''
  }
  form.oninput = draftChanged

  function paint(page: Page) {
    holder.replaceChildren()
    for (const gift of page.gifts) {
      const index = (gift.id - 1) % branches.length
      const [x,y] = branches[index]
      const button = document.createElement('button')
      button.className = 'trinket'
      button.setAttribute('aria-label', (gift.name || '一位朋友') + '的' + giftNames[gift.kind] + '，读赠语')
      button.setAttribute('aria-haspopup', 'dialog')
      button.style.left = 'calc(50% + ' + (x-firX) + ' * var(--unit))'
      button.style.top = 'calc(' + y + ' * var(--unit))'
      button.style.setProperty('--delay', -index*.71 + 's')
      button.onclick = () => show(gift)
      button.append(trinket(gift.kind))
      holder.append(button)
      if (gift.id === page.id) {
        button.focus({preventScroll:true})
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const rect = button.getBoundingClientRect()
          const dx = innerWidth/2 - rect.x - rect.width/2
          const dy = innerHeight/2 - rect.y - rect.height/2
          button.animate([
            {translate:dx+'px '+dy+'px', scale:2, opacity:0},
            {translate:dx*.4+'px '+(dy*.5-54)+'px', scale:1.6, opacity:1},
            {translate:'0 0', scale:1},
          ], {duration:700,easing:'cubic-bezier(.2,.65,.27,1)'})
        }
        chime(gift.kind)
      }
    }
    pages.hidden = !page.more && !cursors.length
    newer.disabled = !cursors.length
    older.disabled = !page.more
  }

  // Keep the last complete tree visible during requests, including on reconnect.
  let cursors: number[] = []
  let current: Gift[] = []
  let revision = 0
  let loading = false
  const tools = document.querySelector<HTMLElement>('#wish-tools')!
  async function load(next: number[]) {
    if (loading || send.disabled) return
    loading = true
    const request = ++revision
    const before = next.at(-1)
    try {
      const response = await fetch('/api/wishes' + (before ? '?before=' + before : ''), {
        signal: AbortSignal.timeout(8000),
      })
      if (!response.ok) throw new Error('Loading gifts failed')
      const data: Page = await response.json()
      if (request !== revision) return
      tools.classList.remove('disconnected')
      cursors = next
      if (data.gifts[0]?.id !== current[0]?.id) {
        current = data.gifts
        paint(data)
      }
    } catch (error) {
      if (request === revision) {
        tools.classList.add('disconnected')
        console.warn('Could not refresh gifts', error)
      }
    } finally {
      loading = false
    }
  }
  older.onclick = () => load([...cursors, current.at(-1)!.id])
  newer.onclick = () => load(cursors.slice(0,-1))
  function refresh() {
    if (!document.hidden && !dialog.open && !cursors.length) void load([])
  }
  refresh()
  document.addEventListener('visibilitychange', refresh)
  window.setInterval(refresh, 6000)

  form.onsubmit = async event => {
    event.preventDefault()
    if (send.disabled) return
    if (!message.value.trim()) {
      message.setCustomValidity('写一句赠语再挂上去吧')
      message.reportValidity()
      return
    }
    const kind = Number(new FormData(form).get('kind'))
    if (!token) token = Array.from(crypto.getRandomValues(new Uint8Array(16)),
      byte => byte.toString(16).padStart(2,'0')).join('')
    const draft = token
    ++revision
    send.disabled = true
    send.textContent = '正在挂上…'
    try {
      const response = await fetch('/api/wishes', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, message: message.value.trim(), name: name.value.trim(), token }),
        signal: AbortSignal.timeout(10000),
      })
      if (!response.ok) throw new Error('Could not save this gift')
      const data: Page = await response.json()
      if (draft === token) {
        form.reset()
        draftChanged()
        if (dialog.open && !form.hidden) dialog.close()
      }
      tools.classList.remove('disconnected')
      cursors = []
      current = data.gifts
      paint(data)
    } catch (error) {
      status.textContent = '没能确认挂好，赠语已保留，请重试'
      console.warn('Could not hang gift', error)
    } finally {
      send.disabled = false
      send.textContent = '挂到树上'
    }
  }
  return dialog
}
