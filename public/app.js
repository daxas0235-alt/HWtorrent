/* HWtorrent — лесной торрент-клиент */

const $ = s => document.querySelector(s)
const isDesktop = !!window.hwDesktop?.isDesktop
const { t } = window.HWI18n

/* ------------------------------------------------------------
   Иконки
   ------------------------------------------------------------ */

const I = {
  games: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10a5 5 0 0 1 4.8 6.4l-1.2 4A3 3 0 0 1 15.9 19l-1.3-1.7a2 2 0 0 0-1.6-.8h-2a2 2 0 0 0-1.6.8L8.1 19a3 3 0 0 1-4.7-1.6l-1.2-4A5 5 0 0 1 7 7Z"/><path d="M8 10v4M6 12h4"/><circle cx="16" cy="11" r=".8" fill="currentColor"/><circle cx="18" cy="13" r=".8" fill="currentColor"/></svg>',
  movies: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 5v14M17 5v14M3 10h4M3 15h4M17 10h4M17 15h4"/></svg>',
  software: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  other: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5" width="3.4" height="14" rx="1.1"/><rect x="13.6" y="5" width="3.4" height="14" rx="1.1"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.4v13.2L19 12z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9.5 7V5h5v2"/><path d="M6.5 7 7.5 20h9l1-13"/><path d="M10 11v5M14 11v5"/></svg>',
  folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4L11 8h8.5A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19c3-4 6-6 10-8"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 3 20h18L12 4Z"/><path d="M12 10v4"/><circle cx="12" cy="17" r=".9" fill="currentColor" stroke="none"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>',
  folderSmall: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4L11 8h8.5A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/></svg>',
  fileSmall: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5V8.5L14 3Z"/><path d="M14 3v5.5h5.5"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
}

const CATS = {
  games: { label: 'Игры', icon: I.games },
  movies: { label: 'Фильмы', icon: I.movies },
  software: { label: 'Софт', icon: I.software },
  other: { label: 'Другое', icon: I.other }
}

const FILTER_LABELS = {
  all: 'Все торренты',
  downloading: 'Загружаются',
  seeding: 'Раздаются',
  done: 'Завершённые'
}

/* ------------------------------------------------------------
   Состояние
   ------------------------------------------------------------ */

let state = { torrents: [], stats: {} }
const ui = { filter: 'all', category: 'all', selectedHash: null, tab: 'files' }
const cards = new Map()

const listEl = $('#list')
const detailEl = $('#detail')
const dismissEl = $('#sheetDismiss')
const dBody = $('#dBody')
const dialogAdd = $('#addDialog')
const dialogSettings = $('#settingsDialog')
const menuEl = $('#menu')
const toastsEl = $('#toasts')
const dropEl = $('#dropOverlay')

let detailCloseTimer = null

const tree = {
  hash: null,
  sig: null,
  fileRows: new Map(),
  folderRows: new Map(),
  folderFiles: new Map(),
  collapsed: new Set()
}

const detailCache = {
  peersSig: null,
  peerRows: [],
  trackersSig: null,
  infoKey: null,
  infoRefs: new Map()
}

/* ------------------------------------------------------------
   Оформление рабочего стола (Aero)
   ------------------------------------------------------------ */

const WP_KEY = 'hw.wallpaper'
const WP_BLUR_KEY = 'hw.wallBlur'
const WP_DIM_KEY = 'hw.wallDim'
const DEFAULT_WALLPAPER = '/pictures/background2.jpg'

const look = { wallpaper: DEFAULT_WALLPAPER, blur: 2, dim: 15 }

function applyLook () {
  const root = document.documentElement
  root.style.setProperty('--wallpaper', `url("${look.wallpaper}")`)
  root.style.setProperty('--wall-blur', `${look.blur}px`)
  root.style.setProperty('--wall-dim', String(look.dim / 100))

  const blurVal = $('#blurVal')
  const dimVal = $('#dimVal')
  if (blurVal) blurVal.textContent = `${look.blur} px`
  if (dimVal) dimVal.textContent = `${look.dim}%`

  const blurInput = $('#setBlur')
  const dimInput = $('#setDim')
  if (blurInput) blurInput.value = String(look.blur)
  if (dimInput) dimInput.value = String(look.dim)

  for (const thumb of document.querySelectorAll('.wallpaper-thumb')) {
    thumb.classList.toggle('active', thumb.dataset.url === look.wallpaper)
  }
}

function loadLook () {
  try {
    const wp = localStorage.getItem(WP_KEY)
    if (wp) look.wallpaper = wp
    const rawBlur = localStorage.getItem(WP_BLUR_KEY)
    if (rawBlur !== null) {
      const blur = Number(rawBlur)
      if (Number.isFinite(blur) && blur >= 0) look.blur = Math.min(18, blur)
    }
    const rawDim = localStorage.getItem(WP_DIM_KEY)
    if (rawDim !== null) {
      const dim = Number(rawDim)
      if (Number.isFinite(dim) && dim >= 0) look.dim = Math.min(70, dim)
    }
  } catch {}
  applyLook()
}

function saveLook () {
  try {
    localStorage.setItem(WP_KEY, look.wallpaper)
    localStorage.setItem(WP_BLUR_KEY, String(look.blur))
    localStorage.setItem(WP_DIM_KEY, String(look.dim))
  } catch {}
}

function buildWallpaperGrid () {
  const grid = $('#wallpaperGrid')
  if (!grid) return
  api('/api/wallpapers')
    .then(list => {
      const urls = Array.isArray(list) && list.length ? list : [DEFAULT_WALLPAPER]
      grid.innerHTML = ''
      for (const url of urls) {
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.className = 'wallpaper-thumb'
        btn.dataset.url = url
        btn.title = decodeURIComponent(url.split('/').pop() || url)

        const img = document.createElement('img')
        img.src = url
        img.alt = ''
        img.loading = 'lazy'
        btn.append(img)

        btn.addEventListener('click', () => {
          look.wallpaper = url
          saveLook()
          applyLook()
        })
        grid.append(btn)
      }
      applyLook()
    })
    .catch(() => {
      grid.innerHTML = '<div class="wallpaper-empty">Не удалось загрузить список обоев</div>'
    })
}

function initLookControls () {
  const blur = $('#setBlur')
  const dim = $('#setDim')
  if (blur) blur.addEventListener('input', () => {
    look.blur = Math.max(0, Math.min(18, Number(blur.value) || 0))
    saveLook()
    applyLook()
  })
  if (dim) dim.addEventListener('input', () => {
    look.dim = Math.max(0, Math.min(70, Number(dim.value) || 0))
    saveLook()
    applyLook()
  })
}

/* ------------------------------------------------------------
   Окно, панель задач, часы
   ------------------------------------------------------------ */

const appWindow = $('#appWindow')
const taskApp = $('#taskApp')

function setMaximized (on) {
  appWindow.classList.toggle('maximized', on)
  const btn = $('#winMax')
  if (btn) {
    btn.title = on ? 'Восстановить' : 'Развернуть'
    btn.setAttribute('aria-label', btn.title)
  }
}

function restoreWindow () {
  appWindow.classList.remove('minimized', 'closed')
  taskApp?.classList.add('active')
}

function minimizeWindow () {
  appWindow.classList.add('minimized')
  taskApp?.classList.remove('active')
}

function initWindowChrome () {
  const desktop = window.hwDesktop

  if (desktop) {
    $('#winMin')?.addEventListener('click', () => desktop.minimize())
    $('#winMax')?.addEventListener('click', () => desktop.toggleMaximize())
    $('#winClose')?.addEventListener('click', () => desktop.close())
    $('#titlebar')?.addEventListener('dblclick', e => {
      if (e.target.closest('.tb-btn')) return
      desktop.toggleMaximize()
    })
    if (typeof desktop.onWindowState === 'function') {
      desktop.onWindowState(state => setMaximized(!!state?.maximized))
    }
    if (typeof desktop.isMaximized === 'function') {
      desktop.isMaximized().then(v => setMaximized(!!v)).catch(() => {})
    }
    return
  }

  $('#winMin')?.addEventListener('click', minimizeWindow)
  $('#winMax')?.addEventListener('click', () => setMaximized(!appWindow.classList.contains('maximized')))
  $('#winClose')?.addEventListener('click', () => {
    appWindow.classList.add('closed')
    taskApp?.classList.remove('active')
  })
  $('#titlebar')?.addEventListener('dblclick', e => {
    if (e.target.closest('.tb-btn')) return
    setMaximized(!appWindow.classList.contains('maximized'))
  })
  taskApp?.addEventListener('click', () => {
    if (appWindow.classList.contains('closed') || appWindow.classList.contains('minimized')) restoreWindow()
    else minimizeWindow()
  })
  $('#showDesktop')?.addEventListener('click', minimizeWindow)
}

function tickClock () {
  const now = new Date()
  const time = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  const date = now.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const t = $('#taskTime')
  const d = $('#taskDate')
  if (t) t.textContent = time
  if (d) d.textContent = date
}

function initTaskbar () {
  if (isDesktop) return

  tickClock()
  setInterval(tickClock, 15000)

  const orb = $('#startOrb')
  const menu = $('#startMenu')
  if (!orb || !menu) return

  const closeStart = () => {
    menu.hidden = true
    orb.classList.remove('open')
  }

  orb.addEventListener('click', e => {
    e.stopPropagation()
    menu.hidden = !menu.hidden
    orb.classList.toggle('open', !menu.hidden)
  })

  document.addEventListener('click', e => {
    if (menu.hidden) return
    if (e.target.closest('#startMenu') || e.target.closest('#startOrb')) return
    closeStart()
  })

  menu.addEventListener('click', e => {
    const btn = e.target.closest('[data-start]')
    if (!btn) return
    closeStart()
    const action = btn.dataset.start
    if (action === 'open') {
      restoreWindow()
    } else if (action === 'add') {
      restoreWindow()
      openAddDialog()
    } else if (action === 'wall') {
      restoreWindow()
      fillSettings()
      if (!dialogSettings.open) dialogSettings.showModal()
      setTimeout(() => $('#wallpaperGrid')?.scrollIntoView({ block: 'nearest' }), 60)
    }
  })
}

/* ------------------------------------------------------------
   Форматирование
   ------------------------------------------------------------ */

function formatBytes (n) {
  n = Number(n) || 0
  const units = window.HWI18n.units()
  if (n < 1024) return `${Math.round(n)} ${units[0]}`
  let i = 0
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++ }
  const digits = n >= 100 ? 0 : n >= 10 ? 1 : 2
  return `${n.toLocaleString(window.HWI18n.locale(), { maximumFractionDigits: digits })} ${units[i]}`
}

function formatSpeed (n) {
  return `${formatBytes(n)}${window.HWI18n.speedSuffix()}`
}

function formatPercent (p) {
  p = Math.max(0, Math.min(1, Number(p) || 0)) * 100
  return `${p.toLocaleString(window.HWI18n.locale(), { maximumFractionDigits: 1 })}%`
}

function formatEta (ms) {
  if (ms == null || !Number.isFinite(ms)) return null
  const total = Math.max(1, Math.round(ms / 1000))
  if (total < 60) return `${total} ${t('с')}`
  const m = Math.floor(total / 60)
  if (m < 60) return `${m} ${t('мин')}`
  const h = Math.floor(m / 60)
  if (h < 48) return `${h} ${t('ч')} ${m % 60} ${t('мин')}`
  return `${Math.floor(h / 24)} ${t('дн')} ${h % 24} ${t('ч')}`
}

function plural (n, one, few, many) {
  return window.HWI18n.plural(n, one, few, many)
}

function shortHash (hash) {
  return hash ? `${hash.slice(0, 14)}…` : ''
}

function formatDate (value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat(window.HWI18n.locale(), {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
  }).format(d)
}

/* ------------------------------------------------------------
   API, тосты, буфер обмена
   ------------------------------------------------------------ */

async function api (url, { method = 'GET', body } = {}) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  })
  let data = null
  try { data = await res.json() } catch {}
  if (!res.ok) throw new Error(data?.error || t('Ошибка {status}', { status: res.status }))
  return data
}

function toast (type, text) {
  const el = document.createElement('div')
  el.className = `toast ${type}`
  el.textContent = text
  toastsEl.append(el)
  setTimeout(() => {
    el.classList.add('hide')
    setTimeout(() => el.remove(), 250)
  }, type === 'err' ? 6000 : 3200)
}

async function copyText (text) {
  try {
    await navigator.clipboard.writeText(text)
    toast('ok', t('Скопировано в буфер обмена'))
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.append(ta)
    ta.select()
    try {
      document.execCommand('copy')
      toast('ok', t('Скопировано'))
    } catch {
      toast('err', t('Не удалось скопировать'))
    }
    ta.remove()
  }
}

function toBase64 (buffer) {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

/* ------------------------------------------------------------
   Статусы
   ------------------------------------------------------------ */

function isActive (t) {
  return t.status === 'downloading' || t.status === 'metadata'
}

function isComplete (t) {
  return t.progress >= 1 || t.status === 'seeding'
}

function statusLabel (item) {
  switch (item.status) {
    case 'metadata': return t('Метаданные')
    case 'downloading': return t('Загружается')
    case 'seeding': return t('Раздаётся')
    case 'paused': return item.progress >= 1 ? t('Завершён') : t('Пауза')
    case 'error': return t('Ошибка')
    default: return t('Ожидание')
  }
}

function statusIcon (t) {
  switch (t.status) {
    case 'metadata': return I.search
    case 'downloading': return I.bolt
    case 'seeding': return I.leaf
    case 'paused': return I.pause
    case 'error': return I.alert
    default: return I.bolt
  }
}

function etaText (item) {
  if (item.status === 'downloading') {
    if (!item.timeRemaining) return t('ожидание')
    return `${t('осталось')} ${formatEta(item.timeRemaining)}`
  }
  if (item.status === 'seeding') return `${t('сид')} ${Number(item.ratio || 0).toFixed(2)}`
  if (item.status === 'paused') return item.progress >= 1 ? t('завершён') : t('на паузе')
  if (item.status === 'metadata') return t('поиск пиров')
  if (item.status === 'error') return t('остановлен')
  return ''
}

/* ------------------------------------------------------------
   Список
   ------------------------------------------------------------ */

function visibleTorrents () {
  const torrents = state.torrents || []
  return torrents.filter(t => {
    if (ui.category !== 'all' && t.category !== ui.category) return false
    if (ui.filter === 'downloading') return isActive(t)
    if (ui.filter === 'seeding') return t.status === 'seeding'
    if (ui.filter === 'done') return isComplete(t)
    return true
  })
}

function createCard (t) {
  const el = document.createElement('article')
  el.className = 'torrent'
  el.dataset.hash = t.infoHash
  el.innerHTML = `
    <div class="cat-tile" data-ref="cat"></div>
    <div class="t-main">
      <div class="t-line">
        <div class="t-name" data-ref="name"></div>
        <div class="t-pct mono" data-ref="pct">…</div>
      </div>
      <div class="t-bar"><div class="t-fill" data-ref="fill"></div></div>
      <div class="t-sub">
        <span class="mono" data-ref="size"></span>
        <span class="sep">·</span>
        <span class="t-state" data-ref="state"></span>
        <span class="sep">·</span>
        <span data-ref="peers"></span>
      </div>
    </div>
    <div class="t-metrics mono">
      <span class="down" data-ref="down"></span>
      <span class="up" data-ref="up"></span>
      <span class="eta" data-ref="eta"></span>
    </div>
    <div class="t-actions">
      <button class="round-btn" type="button" data-act="pause" data-ref="pause" title="Пауза"></button>
      <button class="round-btn danger" type="button" data-act="remove" title="Удалить">${I.trash}</button>
    </div>
  `
  const refs = {}
  for (const node of el.querySelectorAll('[data-ref]')) refs[node.dataset.ref] = node
  listEl.append(el)
  return { el, refs, category: null }
}

function updateCard (card, t) {
  const { el, refs } = card
  el.dataset.status = t.status

  if (card.category !== t.category) {
    refs.cat.className = `cat-tile cat-${t.category}`
    refs.cat.innerHTML = CATS[t.category]?.icon || CATS.other.icon
    card.category = t.category
  }

  refs.name.textContent = t.name
  refs.name.title = t.name
  refs.pct.textContent = t.status === 'metadata' ? '…' : formatPercent(t.progress)
  refs.fill.style.width = `${Math.max(0, Math.min(1, t.progress || 0)) * 100}%`
  refs.size.textContent = t.length ? `${formatBytes(t.downloaded)} из ${formatBytes(t.length)}` : formatBytes(t.downloaded)
  refs.state.innerHTML = `${statusIcon(t)}<span>${statusLabel(t)}</span>`
  refs.peers.textContent = plural(t.numPeers || 0, 'пир', 'пира', 'пиров')
  refs.down.textContent = `↓ ${formatSpeed(t.downloadSpeed)}`
  refs.up.textContent = `↑ ${formatSpeed(t.uploadSpeed)}`
  refs.eta.textContent = etaText(t)

  refs.pause.innerHTML = t.paused ? I.play : I.pause
  refs.pause.dataset.act = t.paused ? 'resume' : 'pause'
  refs.pause.title = t.paused ? 'Продолжить' : 'Пауза'
  refs.pause.setAttribute('aria-label', refs.pause.title)

  el.classList.toggle('selected', ui.selectedHash === t.infoHash)
}

function renderList () {
  const torrents = state.torrents || []
  const shown = visibleTorrents()
  const shownSet = new Set(shown.map(t => t.infoHash))
  const alive = new Set()

  for (const t of torrents) {
    alive.add(t.infoHash)
    let card = cards.get(t.infoHash)
    if (!card) {
      card = createCard(t)
      cards.set(t.infoHash, card)
    }
    updateCard(card, t)
    card.el.style.display = shownSet.has(t.infoHash) ? '' : 'none'
  }

  for (const [hash, card] of cards) {
    if (!alive.has(hash)) {
      card.el.remove()
      cards.delete(hash)
    }
  }

  $('#empty').classList.toggle('show', torrents.length === 0)
  $('#noMatch').hidden = !(torrents.length > 0 && shown.length === 0)
}

/* ------------------------------------------------------------
   Счётчики, заголовок, общие скорости
   ------------------------------------------------------------ */

function updateCounts () {
  const torrents = state.torrents || []
  const counts = {
    all: torrents.length,
    downloading: 0,
    seeding: 0,
    done: 0,
    games: 0,
    movies: 0,
    software: 0,
    other: 0
  }
  for (const t of torrents) {
    if (isActive(t)) counts.downloading++
    if (t.status === 'seeding') counts.seeding++
    if (isComplete(t)) counts.done++
    if (counts[t.category] !== undefined) counts[t.category]++
  }
  for (const el of document.querySelectorAll('[data-count]')) {
    el.textContent = counts[el.dataset.count] ?? 0
  }
  for (const item of document.querySelectorAll('.nav-item')) {
    if (item.dataset.filter) item.classList.toggle('active', item.dataset.filter === ui.filter)
    if (item.dataset.category) item.classList.toggle('active', item.dataset.category === ui.category)
  }
}

function updateHeader () {
  const shown = visibleTorrents()
  let title = ui.category !== 'all' ? CATS[ui.category].label : FILTER_LABELS[ui.filter]
  if (ui.category !== 'all' && ui.filter !== 'all') {
    title = `${CATS[ui.category].label} · ${FILTER_LABELS[ui.filter].toLowerCase()}`
  }

  const bytes = shown.reduce((sum, t) => sum + (t.length || 0), 0)
  const parts = [plural(shown.length, 'торрент', 'торрента', 'торрентов')]
  if (bytes > 0) parts.push(formatBytes(bytes))

  $('#viewTitle').textContent = title
  $('#viewSub').textContent = parts.join(' · ')
}

function updateGlobalStats () {
  const s = state.stats || {}
  const down = formatSpeed(s.downloadSpeed)
  const up = formatSpeed(s.uploadSpeed)
  $('#topDown').textContent = down
  $('#topUp').textContent = up
  $('#sbDown').textContent = down
  $('#sbUp').textContent = up
  $('#dhtLed').classList.toggle('on', !!s.dht)
  $('#dhtText').textContent = s.dht ? 'DHT' : 'DHT off'
  $('#portText').textContent = s.port || '—'
}

/* ------------------------------------------------------------
   График скорости
   ------------------------------------------------------------ */

const chartEl = $('#speedChart')
const chartCtx = chartEl.getContext('2d')
const chartData = { down: [], up: [] }
let lastSample = 0

function sizeChart () {
  const rect = chartEl.getBoundingClientRect()
  if (!rect.width) return false
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = Math.round(rect.width * dpr)
  const h = Math.round(rect.height * dpr)
  if (chartEl.width !== w || chartEl.height !== h) {
    chartEl.width = w
    chartEl.height = h
  }
  chartCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  return true
}

function drawChart () {
  if (!sizeChart()) return
  const w = chartEl.clientWidth
  const h = chartEl.clientHeight
  if (!w || !h) return

  chartCtx.clearRect(0, 0, w, h)

  chartCtx.strokeStyle = 'rgba(40, 80, 120, .12)'
  chartCtx.lineWidth = 1
  for (let i = 1; i <= 2; i++) {
    const y = (h / 3) * i + .5
    chartCtx.beginPath()
    chartCtx.moveTo(0, y)
    chartCtx.lineTo(w, y)
    chartCtx.stroke()
  }

  const n = chartData.down.length
  if (!n) return

  const max = Math.max(...chartData.down, ...chartData.up, 64 * 1024) * 1.15
  const slots = 60
  const step = w / (slots - 1)
  const xFor = i => w - (n - 1 - i) * step
  const yFor = v => h - 2 - Math.min(1, v / max) * (h - 5)

  const drawSeries = (data, color, fill) => {
    chartCtx.beginPath()
    data.forEach((v, i) => {
      const x = xFor(i)
      const y = yFor(v)
      if (i === 0) chartCtx.moveTo(x, y)
      else chartCtx.lineTo(x, y)
    })
    chartCtx.lineWidth = 1.5
    chartCtx.strokeStyle = color
    chartCtx.lineJoin = 'round'
    chartCtx.lineCap = 'round'
    chartCtx.shadowColor = color
    chartCtx.shadowBlur = 6
    chartCtx.stroke()
    chartCtx.shadowBlur = 0

    if (data.length === 1) return

    chartCtx.beginPath()
    data.forEach((v, i) => {
      const x = xFor(i)
      const y = yFor(v)
      if (i === 0) chartCtx.moveTo(x, y)
      else chartCtx.lineTo(x, y)
    })
    chartCtx.lineTo(xFor(data.length - 1), h)
    chartCtx.lineTo(xFor(0), h)
    chartCtx.closePath()
    const grad = chartCtx.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, fill)
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    chartCtx.fillStyle = grad
    chartCtx.fill()
  }

  drawSeries(chartData.up, '#1d8a2c', 'rgba(29, 138, 44, .15)')
  drawSeries(chartData.down, '#1677bf', 'rgba(22, 119, 191, .17)')

  const lastX = xFor(n - 1)
  const lastY = yFor(chartData.down[n - 1])
  chartCtx.beginPath()
  chartCtx.arc(lastX, lastY, 2.2, 0, Math.PI * 2)
  chartCtx.fillStyle = '#3aa7ee'
  chartCtx.fill()
}

function sampleChart (force = false) {
  const now = Date.now()
  if (!force && now - lastSample < 700) return
  lastSample = now
  const s = state.stats || {}
  chartData.down.push(Math.max(0, Number(s.downloadSpeed) || 0))
  chartData.up.push(Math.max(0, Number(s.uploadSpeed) || 0))
  if (chartData.down.length > 60) chartData.down.shift()
  if (chartData.up.length > 60) chartData.up.shift()
  drawChart()
}

window.addEventListener('resize', () => {
  sizeChart()
  drawChart()
})

/* ------------------------------------------------------------
   Общий рендер
   ------------------------------------------------------------ */

function render (next) {
  state = next || state
  updateCounts()
  updateHeader()
  updateGlobalStats()
  renderList()
  sampleChart()

  if (ui.selectedHash) {
    const t = (state.torrents || []).find(x => x.infoHash === ui.selectedHash)
    if (!t) {
      closeDetail()
    } else {
      updateDetail(t)
    }
  }
}

/* ------------------------------------------------------------
   Нижняя панель деталей
   ------------------------------------------------------------ */

function currentTorrent () {
  return (state.torrents || []).find(t => t.infoHash === ui.selectedHash) || null
}

function resetTabCaches () {
  tree.sig = null
  tree.fileRows.clear()
  tree.folderRows.clear()
  tree.folderFiles.clear()
  tree.collapsed.clear()
  detailCache.peersSig = null
  detailCache.peerRows = []
  detailCache.trackersSig = null
  detailCache.infoKey = null
  detailCache.infoRefs.clear()
}

function openDetail (hash) {
  const t = (state.torrents || []).find(x => x.infoHash === hash)
  if (!t) return

  clearTimeout(detailCloseTimer)
  const same = ui.selectedHash === hash
  ui.selectedHash = hash
  if (!same) {
    ui.tab = 'files'
    resetTabCaches()
  }

  detailEl.hidden = false
  dismissEl.hidden = false
  detailEl.classList.remove('open')
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (ui.selectedHash) detailEl.classList.add('open')
  }))

  for (const b of document.querySelectorAll('#dTabs button')) {
    b.classList.toggle('active', b.dataset.tab === ui.tab)
  }

  for (const card of cards.values()) card.el.classList.remove('selected')
  cards.get(hash)?.el.classList.add('selected')

  updateDetail(t)
  dBody.scrollTop = 0
}

function closeDetail () {
  if (!ui.selectedHash && detailEl.hidden) return
  ui.selectedHash = null
  detailEl.classList.remove('open')
  dismissEl.hidden = true
  for (const card of cards.values()) card.el.classList.remove('selected')

  clearTimeout(detailCloseTimer)
  detailCloseTimer = setTimeout(() => {
    if (!ui.selectedHash) detailEl.hidden = true
  }, 300)
}

function updateDetail (t) {
  detailEl.dataset.status = t.status

  const cat = $('#dCat')
  cat.className = `cat-tile cat-${t.category}`
  cat.innerHTML = CATS[t.category]?.icon || CATS.other.icon

  $('#dName').textContent = t.name
  $('#dName').title = t.name
  $('#dHash').textContent = shortHash(t.infoHash)
  $('#dHash').title = `${t.infoHash} — нажмите, чтобы скопировать`

  const pauseBtn = $('#dPause')
  pauseBtn.dataset.act = t.paused ? 'resume' : 'pause'
  pauseBtn.innerHTML = `${t.paused ? I.play : I.pause}<span>${t.paused ? 'Продолжить' : 'Пауза'}</span>`

  $('#dFill').style.width = `${Math.max(0, Math.min(1, t.progress || 0)) * 100}%`
  $('#dSize').textContent = t.length ? `${formatBytes(t.downloaded)} из ${formatBytes(t.length)}` : '—'
  $('#dSpeed').innerHTML = `<span class="green">↓ ${formatSpeed(t.downloadSpeed)}</span> · <span class="orange">↑ ${formatSpeed(t.uploadSpeed)}</span>`
  $('#dPeers').textContent = plural(t.numPeers || 0, 'пир', 'пира', 'пиров')
  $('#dEta').textContent = etaText(t)
  $('#tabPeers').textContent = t.numPeers || 0
  $('#tabTrackers').textContent = t.trackers?.length || 0

  renderTab(t)
}

function ensureTree (t) {
  const sig = `${t.infoHash}|${t.files.length}|${t.length}`
  if (tree.hash !== t.infoHash) {
    tree.hash = t.infoHash
    tree.sig = null
    tree.fileRows.clear()
    tree.folderRows.clear()
    tree.folderFiles.clear()
    tree.collapsed.clear()
    detailCache.peersSig = null
    detailCache.trackersSig = null
    detailCache.infoKey = null
    detailCache.infoRefs.clear()
  }
  if (tree.sig !== sig) {
    buildTree(t)
    tree.sig = sig
  }
  updateTreeStates(t)
}

function buildTree (t) {
  dBody.innerHTML = ''
  const root = { children: new Map(), files: [] }

  for (const file of t.files) {
    const parts = file.path.split('/')
    let node = root
    for (let i = 0; i < parts.length - 1; i++) {
      const key = parts[i]
      if (!node.children.has(key)) {
        node.children.set(key, {
          name: key,
          path: parts.slice(0, i + 1).join('/'),
          children: new Map(),
          files: []
        })
      }
      node = node.children.get(key)
    }
    node.files.push(file)
  }

  const wrap = document.createElement('div')
  wrap.className = 'ftree'
  tree.fileRows.clear()
  tree.folderRows.clear()
  tree.folderFiles.clear()
  mountTree(root, 0, wrap)

  if (!t.files.length) {
    wrap.innerHTML = '<div class="empty-inline">' +
      (t.status === 'metadata' ? I.search + '<span>Метаданные ещё не получены — файлы появятся после соединения с пирами</span>' : '<span>В торренте нет файлов</span>') +
      '</div>'
  }

  dBody.append(wrap)

  if (t.filesTruncated) {
    const note = document.createElement('div')
    note.className = 'tree-note'
    note.textContent = `Показано ${t.files.length} из ${t.filesCount} файлов — выберите файлы через торрент-клиент или уменьшите размер раздачи.`
    dBody.append(note)
  }
}

function mountTree (node, depth, parent) {
  for (const child of node.children.values()) {
    const row = document.createElement('div')
    row.className = 'frow folder'
    row.style.setProperty('--d', depth)
    row.innerHTML = '<input type="checkbox" class="fcheck"><button type="button" class="fchev">' + I.chevron + '</button><span class="ficon">' + I.folderSmall + '</span><span class="fname"></span><span class="fmeta mono"><span class="fcount"></span></span>'

    const files = []
    collectFiles(child, files)
    const paths = files.map(f => f.path)
    tree.folderFiles.set(child.path, paths)

    row.querySelector('.fname').textContent = child.name
    row.querySelector('.fname').title = child.path
    row.querySelector('.fcount').textContent = plural(files.length, 'файл', 'файла', 'файлов')

    const input = row.querySelector('.fcheck')
    input.dataset.folderPath = child.path
    input.title = 'Выбрать всю папку'

    const chev = row.querySelector('.fchev')
    const box = document.createElement('div')
    box.className = 'fchildren'

    const toggle = () => {
      if (tree.collapsed.has(child.path)) tree.collapsed.delete(child.path)
      else tree.collapsed.add(child.path)
      const collapsed = tree.collapsed.has(child.path)
      box.hidden = collapsed
      chev.classList.toggle('collapsed', collapsed)
    }

    row.addEventListener('click', e => {
      if (e.target === input) return
      toggle()
    })

    box.hidden = tree.collapsed.has(child.path)
    chev.classList.toggle('collapsed', tree.collapsed.has(child.path))

    tree.folderRows.set(child.path, { input, chev, box, paths, row })
    parent.append(row, box)

    mountTree(child, depth + 1, box)
  }

  for (const file of node.files) {
    const row = document.createElement('div')
    row.className = 'frow file'
    row.style.setProperty('--d', depth)
    row.innerHTML = '<input type="checkbox" class="fcheck"><span></span><span class="ficon">' + I.fileSmall + '</span><span class="fname"></span><span class="fmeta mono"><span class="fsize"></span><span class="fprogress"></span></span>'

    const input = row.querySelector('.fcheck')
    input.dataset.filePath = file.path
    input.title = 'Скачивать этот файл'

    row.querySelector('.fname').textContent = file.path.split('/').pop()
    row.querySelector('.fname').title = file.path
    row.querySelector('.fsize').textContent = formatBytes(file.length)
    const pct = row.querySelector('.fprogress')

    tree.fileRows.set(file.path, { input, pct, row })
    parent.append(row)
  }
}

function collectFiles (node, out) {
  for (const f of node.files) out.push(f)
  for (const child of node.children.values()) collectFiles(child, out)
}

function updateTreeStates (t) {
  const map = new Map(t.files.map(f => [f.path, f]))

  for (const [path, fr] of tree.fileRows) {
    const f = map.get(path)
    if (!f) continue
    fr.input.checked = !!f.selected
    fr.input.disabled = t.status === 'metadata'
    fr.pct.textContent = `${Math.round((f.progress || 0) * 100)}%`
    fr.row.classList.toggle('off', !f.selected)
  }

  for (const [, folder] of tree.folderRows) {
    let total = 0
    let selected = 0
    for (const path of folder.paths) {
      const f = map.get(path)
      if (!f) continue
      total++
      if (f.selected) selected++
    }
    folder.input.disabled = total === 0
    folder.input.checked = total > 0 && selected === total
    folder.input.indeterminate = selected > 0 && selected < total
  }
}

/* --- вкладки --- */

function renderTab (t) {
  if (!t) return
  if (ui.tab === 'files') return ensureTree(t)
  if (ui.tab === 'peers') return renderPeers(t)
  if (ui.tab === 'trackers') return renderTrackers(t)
  if (ui.tab === 'info') return renderInfo(t)
}

function renderPeers (t) {
  const peers = t.peers || []
  if (!peers.length) {
    detailCache.peersSig = null
    detailCache.peerRows = []
    dBody.innerHTML = `<div class="empty-inline">${I.bolt}<span>Пока нет подключённых пиров. Клиент ищет их через DHT и трекеры.</span></div>`
    return
  }

  const sig = peers.map(p => `${p.address}|${p.type}`).join('~')
  if (detailCache.peersSig !== sig) {
    detailCache.peersSig = sig
    const table = document.createElement('div')
    table.className = 'dtable'
    table.innerHTML = '<div class="dthead"><span>Адрес</span><span>Тип</span><span>↓</span><span>↑</span></div>'

    detailCache.peerRows = peers.map(p => {
      const row = document.createElement('div')
      row.className = 'drow'
      row.innerHTML = '<span class="addr"></span><span class="ptype"></span><span class="down"></span><span class="up"></span>'
      row.querySelector('.addr').textContent = p.address
      row.querySelector('.addr').title = p.id && p.id !== '—' ? `peer id: ${p.id}` : p.address
      row.querySelector('.ptype').textContent = p.type
      table.append(row)
      return {
        row,
        down: row.querySelector('.down'),
        up: row.querySelector('.up')
      }
    })

    dBody.innerHTML = ''
    dBody.append(table)
  }

  peers.forEach((p, i) => {
    const r = detailCache.peerRows[i]
    if (!r) return
    r.down.textContent = `↓ ${formatSpeed(p.down)}`
    r.up.textContent = `↑ ${formatSpeed(p.up)}`
  })
}

function renderTrackers (t) {
  const trackers = t.trackers || []
  if (!trackers.length) {
    detailCache.trackersSig = null
    dBody.innerHTML = `<div class="empty-inline">${I.search}<span>Трекеры не указаны. Поиск пиров идёт через DHT.</span></div>`
    return
  }

  const sig = trackers.map(x => x.url).join('~')
  if (detailCache.trackersSig === sig) return
  detailCache.trackersSig = sig

  const wrap = document.createElement('div')
  for (const tr of trackers) {
    const row = document.createElement('div')
    row.className = 'tracker-row'
    row.innerHTML = '<span class="proto"></span><span class="tracker-url"></span><span class="tracker-int mono"></span>'
    row.querySelector('.proto').textContent = tr.protocol
    row.querySelector('.tracker-url').textContent = tr.url
    row.querySelector('.tracker-url').title = tr.url
    row.querySelector('.tracker-int').textContent = tr.interval ? `раз в ${tr.interval} с` : '—'
    wrap.append(row)
  }

  dBody.innerHTML = ''
  dBody.append(wrap)
}

function infoRow (label, valueNode, mono = false) {
  const row = document.createElement('div')
  row.className = 'info-row'
  const l = document.createElement('div')
  l.className = 'info-label'
  l.textContent = label
  const v = document.createElement('div')
  v.className = `info-value${mono ? ' mono' : ''}`
  v.append(valueNode)
  row.append(l, v)
  return row
}

function valueWithCopy (text, copy = text) {
  const span = document.createElement('span')
  span.textContent = text
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'copy-btn'
  btn.dataset.copy = copy
  btn.title = 'Скопировать'
  btn.innerHTML = I.copy
  span.append(btn)
  return span
}

function dyn (key) {
  const span = document.createElement('span')
  span.dataset.info = key
  return span
}

function renderInfo (t) {
  if (detailCache.infoKey !== t.infoHash) {
    detailCache.infoKey = t.infoHash
    detailCache.infoRefs.clear()
    dBody.innerHTML = ''

    const grid = document.createElement('div')
    grid.className = 'info-grid'
    const info = t.info || {}

    grid.append(infoRow('Инфохеш', valueWithCopy(t.infoHash), true))
    if (info.magnetURI) {
      const display = info.magnetURI.length > 72 ? `${info.magnetURI.slice(0, 72)}…` : info.magnetURI
      grid.append(infoRow('Magnet-ссылка', valueWithCopy(display, info.magnetURI), true))
    }
    grid.append(infoRow('Папка', document.createTextNode(t.path || '—'), true))
    grid.append(infoRow('Размер', document.createTextNode(formatBytes(t.length))))
    grid.append(infoRow('Скачано', dyn('downloaded')))
    grid.append(infoRow('Отдано', dyn('uploaded')))
    grid.append(infoRow('Рейтинг', dyn('ratio')))
    grid.append(infoRow('Файлов', document.createTextNode(String(t.filesCount || 0))))
    grid.append(infoRow('Частиц', document.createTextNode(`${info.pieces || 0} × ${formatBytes(info.pieceLength || 0)}`)))
    grid.append(infoRow('Добавлен', document.createTextNode(formatDate(info.addedAt || t.addedAt))))
    grid.append(infoRow('Создан', document.createTextNode(formatDate(info.creationDate))))
    if (info.createdBy) grid.append(infoRow('Автор', document.createTextNode(info.createdBy)))
    if (info.comment) grid.append(infoRow('Комментарий', document.createTextNode(info.comment)))
    grid.append(infoRow('Приватный', document.createTextNode(info.private ? 'да' : 'нет')))

    for (const el of grid.querySelectorAll('[data-info]')) detailCache.infoRefs.set(el.dataset.info, el)
    dBody.append(grid)
  }

  const refs = detailCache.infoRefs
  refs.get('downloaded') && (refs.get('downloaded').textContent = formatBytes(t.downloaded))
  refs.get('uploaded') && (refs.get('uploaded').textContent = formatBytes(t.uploaded))
  refs.get('ratio') && (refs.get('ratio').textContent = Number(t.ratio || 0).toFixed(2))
}

/* ------------------------------------------------------------
   Действия со списком
   ------------------------------------------------------------ */

listEl.addEventListener('click', async e => {
  const row = e.target.closest('.torrent')
  if (!row) return
  const hash = row.dataset.hash
  const t = (state.torrents || []).find(x => x.infoHash === hash)
  if (!t) return

  const btn = e.target.closest('button[data-act]')

  if (btn && btn.dataset.act === 'remove') {
    openMenu(btn, hash)
    return
  }

  if (btn && (btn.dataset.act === 'pause' || btn.dataset.act === 'resume')) {
    const act = btn.dataset.act
    btn.disabled = true
    try {
      await api(`/api/torrents/${hash}/${act}`, { method: 'POST' })
    } catch (err) {
      toast('err', err.message)
    } finally {
      btn.disabled = false
    }
    return
  }

  openDetail(hash)
})

/* --- файлы --- */

dBody.addEventListener('change', async e => {
  const input = e.target
  if (!(input instanceof HTMLInputElement) || !input.classList.contains('fcheck')) return
  const hash = ui.selectedHash
  if (!hash) return

  let paths = []
  if (input.dataset.filePath) paths = [input.dataset.filePath]
  else if (input.dataset.folderPath) {
    paths = tree.folderFiles.get(input.dataset.folderPath) || []
  }
  if (!paths.length) return

  const selected = input.checked
  input.disabled = true
  try {
    await api(`/api/torrents/${hash}/files`, {
      method: 'POST',
      body: { filePaths: paths, selected }
    })
  } catch (err) {
    input.checked = !selected
    toast('err', err.message)
  } finally {
    input.disabled = false
  }
})

dBody.addEventListener('click', e => {
  const copy = e.target.closest('[data-copy]')
  if (copy) {
    e.preventDefault()
    copyText(copy.dataset.copy)
  }
})

/* --- вкладки --- */

$('#dTabs').addEventListener('click', e => {
  const btn = e.target.closest('button[data-tab]')
  if (!btn) return
  ui.tab = btn.dataset.tab
  for (const b of document.querySelectorAll('#dTabs button')) {
    b.classList.toggle('active', b === btn)
  }
  tree.sig = null
  detailCache.peersSig = null
  detailCache.trackersSig = null
  detailCache.infoKey = null
  dBody.innerHTML = ''
  dBody.scrollTop = 0
  const t = currentTorrent()
  if (t) renderTab(t)
})

/* --- шапка панели --- */

$('#dPause').addEventListener('click', async () => {
  const t = currentTorrent()
  if (!t) return
  const act = t.paused ? 'resume' : 'pause'
  const btn = $('#dPause')
  btn.disabled = true
  try {
    await api(`/api/torrents/${t.infoHash}/${act}`, { method: 'POST' })
  } catch (err) {
    toast('err', err.message)
  } finally {
    btn.disabled = false
  }
})

$('#dFolder').addEventListener('click', async () => {
  const t = currentTorrent()
  if (!t) return
  try {
    await api(`/api/open-folder/${t.infoHash}`)
  } catch (err) {
    toast('err', err.message)
  }
})

$('#dHash').addEventListener('click', () => {
  const t = currentTorrent()
  if (t) copyText(t.infoHash)
})

$('#dClose').addEventListener('click', closeDetail)
dismissEl.addEventListener('click', closeDetail)

/* ------------------------------------------------------------
   Фильтры и категории
   ------------------------------------------------------------ */

for (const item of document.querySelectorAll('.nav-item')) {
  item.addEventListener('click', () => {
    if (item.dataset.filter) ui.filter = item.dataset.filter
    if (item.dataset.category) {
      ui.category = ui.category === item.dataset.category ? 'all' : item.dataset.category
    }
    updateCounts()
    updateHeader()
    renderList()
    if (ui.selectedHash) {
      const t = currentTorrent()
      if (t) updateDetail(t)
    }
  })
}

/* ------------------------------------------------------------
   Добавление торрентов
   ------------------------------------------------------------ */

const magnetInput = $('#magnetInput')
const addSubmit = $('#addSubmit')

function openAddDialog () {
  if (!dialogAdd.open) dialogAdd.showModal()
  requestAnimationFrame(() => magnetInput.focus())
}

$('#addBtn').addEventListener('click', openAddDialog)
$('#addBtnTop').addEventListener('click', openAddDialog)
$('#emptyAdd').addEventListener('click', openAddDialog)
$('#addClose').addEventListener('click', () => dialogAdd.close())

dialogAdd.addEventListener('click', e => {
  if (e.target === dialogAdd) dialogAdd.close()
})

$('#dropzone').addEventListener('click', () => $('#fileInput').click())

$('#fileInput').addEventListener('change', async e => {
  const files = [...e.target.files]
  e.target.value = ''
  if (!files.length) return
  let ok = 0
  for (const file of files) {
    if (await addTorrentFile(file)) ok++
  }
  if (ok && dialogAdd.open) dialogAdd.close()
})

async function addMagnet (value) {
  const magnet = (value || '').trim()
  if (!magnet) {
    toast('err', 'Вставьте magnet-ссылку или ссылку на .torrent')
    return false
  }
  addSubmit.disabled = true
  const label = addSubmit.textContent
  addSubmit.textContent = 'Добавляю…'
  try {
    await api('/api/torrents', { method: 'POST', body: { magnet } })
    toast('ok', 'Торрент добавлен')
    magnetInput.value = ''
    return true
  } catch (err) {
    toast('err', err.message)
    return false
  } finally {
    addSubmit.disabled = false
    addSubmit.textContent = label
  }
}

async function addTorrentFile (file) {
  try {
    const buffer = await file.arrayBuffer()
    await api('/api/torrents', { method: 'POST', body: { torrent: toBase64(buffer) } })
    toast('ok', `Добавлен «${file.name}»`)
    return true
  } catch (err) {
    toast('err', `${file.name}: ${err.message}`)
    return false
  }
}

$('#addForm').addEventListener('submit', async e => {
  e.preventDefault()
  const ok = await addMagnet(magnetInput.value)
  if (ok && dialogAdd.open) dialogAdd.close()
})

/* ------------------------------------------------------------
   Меню удаления
   ------------------------------------------------------------ */

let menuHash = null

function openMenu (btn, hash) {
  menuHash = hash
  menuEl.hidden = false
  const r = btn.getBoundingClientRect()
  const w = menuEl.offsetWidth
  const h = menuEl.offsetHeight
  const left = Math.max(10, Math.min(window.innerWidth - w - 10, r.right - w))
  let top = r.bottom + 6
  if (top + h > window.innerHeight - 10) top = r.top - h - 6
  menuEl.style.left = `${left}px`
  menuEl.style.top = `${top}px`
}

function closeMenu () {
  menuEl.hidden = true
  menuHash = null
}

menuEl.addEventListener('click', async e => {
  const btn = e.target.closest('button[data-act]')
  if (!btn || !menuHash) return
  const hash = menuHash
  closeMenu()
  const hard = btn.dataset.act === 'remove-hard'
  if (hard && !confirm('Удалить торрент вместе со скачанными файлами? Это действие нельзя отменить.')) return

  try {
    await api(`/api/torrents/${hash}/remove`, { method: 'POST', body: { deleteData: hard } })
    toast('ok', hard ? 'Торрент и файлы удалены' : 'Торрент убран из списка')
    if (ui.selectedHash === hash) closeDetail()
  } catch (err) {
    toast('err', err.message)
  }
})

document.addEventListener('click', e => {
  if (menuEl.hidden) return
  if (e.target.closest('#menu') || e.target.closest('button[data-act="remove"]')) return
  closeMenu()
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeMenu()
    if (ui.selectedHash) closeDetail()
  }
})
window.addEventListener('resize', closeMenu)
window.addEventListener('scroll', closeMenu, true)

/* ------------------------------------------------------------
   Настройки
   ------------------------------------------------------------ */

function fillSettings () {
  const s = state.stats || {}
  $('#setPath').value = s.downloadPath || ''
  $('#setDown').value = s.downloadLimit > 0 ? Math.round(s.downloadLimit / 1024) : ''
  $('#setUp').value = s.uploadLimit > 0 ? Math.round(s.uploadLimit / 1024) : ''
}

$('#settingsBtn').addEventListener('click', () => {
  fillSettings()
  dialogSettings.showModal()
})
$('#settingsClose').addEventListener('click', () => dialogSettings.close())
$('#settingsCancel').addEventListener('click', () => dialogSettings.close())
dialogSettings.addEventListener('click', e => {
  if (e.target === dialogSettings) dialogSettings.close()
})

$('#settingsForm').addEventListener('submit', async e => {
  e.preventDefault()
  const save = $('#settingsSave')
  const kb = id => {
    const v = Number($(id).value)
    return Number.isFinite(v) && v > 0 ? Math.round(v * 1024) : 0
  }
  save.disabled = true
  try {
    await api('/api/settings', {
      method: 'POST',
      body: {
        downloadPath: $('#setPath').value.trim(),
        downloadLimit: kb('#setDown'),
        uploadLimit: kb('#setUp')
      }
    })
    toast('ok', 'Настройки сохранены')
    dialogSettings.close()
  } catch (err) {
    toast('err', err.message)
  } finally {
    save.disabled = false
  }
})

/* ------------------------------------------------------------
   Drag & drop
   ------------------------------------------------------------ */

let dragDepth = 0

function hasDrop (e) {
  const types = [...(e.dataTransfer?.types || [])]
  return types.includes('Files') || types.includes('text/uri-list') || types.includes('text/plain')
}

window.addEventListener('dragenter', e => {
  if (!hasDrop(e)) return
  e.preventDefault()
  dragDepth++
  dropEl.classList.add('show')
})

window.addEventListener('dragover', e => {
  e.preventDefault()
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'
})

window.addEventListener('dragleave', e => {
  if (!hasDrop(e)) return
  dragDepth = Math.max(0, dragDepth - 1)
  if (dragDepth === 0) dropEl.classList.remove('show')
})

window.addEventListener('drop', async e => {
  e.preventDefault()
  dragDepth = 0
  dropEl.classList.remove('show')

  const files = [...(e.dataTransfer?.files || [])].filter(f => /\.torrent$/i.test(f.name))
  if (files.length) {
    let ok = 0
    for (const file of files) {
      if (await addTorrentFile(file)) ok++
    }
    if (ok && dialogAdd.open) dialogAdd.close()
    return
  }

  const text = (e.dataTransfer?.getData('text/uri-list') || e.dataTransfer?.getData('text/plain') || '').trim()
  if (/^(magnet:\?|https?:\/\/)/i.test(text)) {
    const ok = await addMagnet(text)
    if (ok && dialogAdd.open) dialogAdd.close()
  } else {
    toast('err', 'Нужен .torrent-файл или magnet-ссылка')
  }
})

/* ------------------------------------------------------------
   Live-обновления
   ------------------------------------------------------------ */

function connect () {
  if (!('EventSource' in window)) {
    setInterval(async () => {
      try { render(await api('/api/state')) } catch {}
    }, 1200)
    return
  }

  const es = new EventSource('/api/events')
  es.onmessage = e => {
    try { render(JSON.parse(e.data)) } catch {}
  }
  es.onerror = () => {
    api('/api/state').then(render).catch(() => {})
  }
}

/* ------------------------------------------------------------
   Запуск
   ------------------------------------------------------------ */

function boot () {
  if (isDesktop) document.documentElement.classList.add('is-desktop')
  $('#versionText').textContent = 'HWtorrent v1.0 · WebTorrent 3'
  initLookControls()
  loadLook()
  buildWallpaperGrid()
  initWindowChrome()
  initTaskbar()
  sizeChart()
  drawChart()

  api('/api/state')
    .then(render)
    .catch(() => toast('err', 'Нет связи с сервером HWtorrent'))

  connect()
  sampleChart(true)

  setTimeout(() => {
    if (!ui.selectedHash) magnetInput.focus({ preventScroll: true })
  }, 150)
}

boot()
