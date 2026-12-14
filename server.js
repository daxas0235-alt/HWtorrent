/**
 * HWtorrent — локальный торрент-клиент.
 * Движок: WebTorrent (TCP / uTP / DHT / trackers).
 * Интерфейс: браузер, общается с сервером по REST + SSE.
 */
import express from 'express'
import path from 'node:path'
import os from 'node:os'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { execFile } from 'node:child_process'
import WebTorrent from 'webtorrent'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = __dirname
const DATA_DIR = process.env.HWTORRENT_DATA_DIR
  ? path.resolve(process.env.HWTORRENT_DATA_DIR)
  : path.join(ROOT, 'data')
const TORRENTS_DIR = path.join(DATA_DIR, 'torrents')
const STATE_FILE = path.join(DATA_DIR, 'state.json')
const DEFAULT_DOWNLOAD_PATH = path.join(os.homedir(), 'Downloads', 'HWtorrent')

const PORT = Number(process.env.PORT) || 4170
const HOST = '127.0.0.1'
const OPEN_BROWSER = process.argv.includes('--open')

fs.mkdirSync(DATA_DIR, { recursive: true })
fs.mkdirSync(TORRENTS_DIR, { recursive: true })
fs.mkdirSync(DEFAULT_DOWNLOAD_PATH, { recursive: true })

/* ------------------------------------------------------------------ */
/* Состояние                                                           */
/* ------------------------------------------------------------------ */

function loadState () {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
  } catch {
    return {}
  }
}

const saved = loadState()

const settings = {
  downloadPath: typeof saved.settings?.downloadPath === 'string' && saved.settings.downloadPath
    ? saved.settings.downloadPath
    : DEFAULT_DOWNLOAD_PATH,
  // байт/сек, -1 = без ограничения
  downloadLimit: Number.isFinite(saved.settings?.downloadLimit) ? saved.settings.downloadLimit : -1,
  uploadLimit: Number.isFinite(saved.settings?.uploadLimit) ? saved.settings.uploadLimit : -1
}

/** @type {Array<{infoHash?:string, magnetURI?:string, file?:string, path:string, paused:boolean, deselected:string[], addedAt:number}>} */
const savedTorrents = Array.isArray(saved.torrents) ? saved.torrents : []

/** @type {Map<string, {addedAt:number, paused:boolean, deselected:Set<string>, error:string|null}>} */
const meta = new Map()

let saveTimer = null
function persist () {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    const torrents = []
    for (const t of client.torrents) {
      if (!t.infoHash) continue
      const m = meta.get(t.infoHash)
      const entry = {
        infoHash: t.infoHash,
        path: t.path,
        paused: !!(m?.paused ?? t.paused),
        deselected: m ? [...m.deselected] : [],
        addedAt: m?.addedAt ?? Date.now()
      }
      if (t.magnetURI && !t.torrentFile) entry.magnetURI = t.magnetURI
      const file = path.join(TORRENTS_DIR, `${t.infoHash}.torrent`)
      if (fs.existsSync(file)) entry.file = file
      torrents.push(entry)
    }
    try {
      fs.writeFileSync(STATE_FILE, JSON.stringify({ settings, torrents }, null, 2))
    } catch (err) {
      console.error('[state] не удалось сохранить:', err.message)
    }
  }, 250)
}

/* ------------------------------------------------------------------ */
/* Движок                                                              */
/* ------------------------------------------------------------------ */

const client = new WebTorrent({
  maxConns: 150,
  downloadLimit: settings.downloadLimit,
  uploadLimit: settings.uploadLimit
})

client.on('error', err => console.error('[client]', err.message))

function ensureMeta (torrent, seed = {}) {
  if (!torrent.infoHash) return null
  let m = meta.get(torrent.infoHash)
  if (!m) {
    m = {
      addedAt: seed.addedAt ?? Date.now(),
      paused: seed.paused ?? false,
      deselected: new Set(seed.deselected ?? []),
      error: null
    }
    meta.set(torrent.infoHash, m)

    torrent.on('error', err => {
      const entry = meta.get(torrent.infoHash)
      if (entry) entry.error = err.message
      console.error(`[torrent ${torrent.infoHash?.slice(0, 8)}]`, err.message)
      persist()
    })

    torrent.on('ready', () => {
      // применяем сохранённое состояние после получения метаданных
      const entry = meta.get(torrent.infoHash)
      if (entry?.paused) torrent.pause()
      if (entry?.deselected?.size) {
        for (const f of torrent.files) {
          if (entry.deselected.has(f.path)) f.deselect()
        }
      }
      persist()
    })
  }
  return m
}

function waitForHash (torrent) {
  if (torrent.infoHash) return Promise.resolve(torrent)
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Не удалось разобрать торрент-файл')), 30000)
    torrent.once('infoHash', () => {
      clearTimeout(timer)
      resolve(torrent)
    })
    torrent.once('error', err => {
      clearTimeout(timer)
      reject(err)
    })
  })
}

async function addTorrent (input, opts = {}) {
  const existing = await client.get(input).catch(() => null)
  if (existing) {
    const err = new Error('Этот торрент уже добавлен')
    err.status = 409
    err.infoHash = existing.infoHash
    throw err
  }

  const torrent = client.add(input, {
    path: opts.path || settings.downloadPath,
    ...opts
  })

  torrent.on('infoHash', () => ensureMeta(torrent, opts.seed))
  ensureMeta(torrent, opts.seed)

  await waitForHash(torrent)

  if (Buffer.isBuffer(input)) {
    try {
      fs.writeFileSync(path.join(TORRENTS_DIR, `${torrent.infoHash}.torrent`), input)
    } catch (err) {
      console.error('[torrents] не удалось сохранить .torrent:', err.message)
    }
  }

  persist()
  broadcast()
  return torrent
}

/* ------------------------------------------------------------------ */
/* Снимок состояния                                                    */
/* ------------------------------------------------------------------ */

function torrentStatus (t, m) {
  if (m?.error) return 'error'
  if (!t.ready && !t.done) return 'metadata'
  if (t.paused) return 'paused'
  if (t.done) return 'seeding'
  return 'downloading'
}

/* --- категории, пиры, трекеры, инфо --- */

const CATEGORY_PATTERNS = [
  ['games', /(fitgirl|dodi|repack|codex|plaza|skidrow|gog\.com|steam|game|games|игр[аыу]?|геймплей)/i],
  ['movies', /(2160p|1080p|720p|480p|x264|x265|h264|h265|hevc|web[-_. ]?dl|webrip|bdrip|brrip|bluray|dvdrip|hdtv|remux|movie|фильм|сериал|season|сезон)/i],
  ['software', /(windows|office|photoshop|adobe|portable|software|софт|программ|keygen|patch|crack|linux|macos|mac os)/i]
]

const EXT_CATEGORIES = {
  movies: ['mkv', 'mp4', 'avi', 'mov', 'wmv', 'webm', 'm4v', 'mpg', 'mpeg', 'ts'],
  software: ['exe', 'msi', 'dmg', 'pkg', 'apk', 'deb', 'rpm', 'iso', 'img'],
  games: ['nes', 'sfc', 'gba', 'nsp', 'xci', 'cia', 'wad', 'pk3']
}

function categorize (t) {
  const files = t.files || []
  const hay = `${t.name || ''} ${files.slice(0, 30).map(f => f.name).join(' ')}`
  for (const [category, re] of CATEGORY_PATTERNS) {
    if (re.test(hay)) return category
  }
  const exts = files.slice(0, 30).map(f => (f.name.split('.').pop() || '').toLowerCase())
  for (const [category, list] of Object.entries(EXT_CATEGORIES)) {
    if (exts.some(e => list.includes(e))) return category
  }
  return 'other'
}

function peerType (type) {
  if (!type) return '—'
  if (type.startsWith('tcp')) return 'TCP'
  if (type.startsWith('utp')) return 'µTP'
  if (type === 'webrtc') return 'WebRTC'
  if (type === 'webSeed') return 'WebSeed'
  return type
}

function collectPeers (t) {
  const wires = Array.isArray(t.wires) ? t.wires.slice(0, 150) : []
  return wires.map(w => ({
    id: typeof w.peerId === 'string' && w.peerId ? w.peerId.slice(0, 12) : '—',
    address: w.remoteAddress ? `${w.remoteAddress}:${w.remotePort || ''}` : (w.type === 'webSeed' ? 'веб-сид' : '—'),
    type: peerType(w.type),
    down: Math.round(typeof w.downloadSpeed === 'function' ? w.downloadSpeed() : 0),
    up: Math.round(typeof w.uploadSpeed === 'function' ? w.uploadSpeed() : 0)
  }))
}

function trackerInterval (tracker) {
  const iv = tracker?.interval
  if (typeof iv === 'number') return Math.round(iv / 1000)
  if (iv && typeof iv._idleTimeout === 'number') return Math.round(iv._idleTimeout / 1000)
  return null
}

function collectTrackers (t) {
  const protocolOf = url => {
    const m = /^([a-z0-9]+):/i.exec(url || '')
    return m ? m[1].toUpperCase() : '?'
  }
  try {
    const list = t.discovery?.tracker?._trackers
    if (Array.isArray(list) && list.length) {
      return list.slice(0, 50).map(tr => ({
        url: tr.announceUrl,
        protocol: protocolOf(tr.announceUrl),
        interval: trackerInterval(tr)
      }))
    }
  } catch {}
  return (t.announce || []).slice(0, 50).map(url => ({
    url,
    protocol: protocolOf(url),
    interval: null
  }))
}

function snapshot () {
  const torrents = client.torrents
    .filter(t => t.infoHash)
    .map(t => {
      const m = ensureMeta(t)
      const deselected = m?.deselected ?? new Set()
      const filesCount = t.files?.length ?? 0
      const files = filesCount > 0 && filesCount <= 500
        ? t.files.slice(0, 300).map(f => ({
            name: f.name,
            path: f.path,
            length: f.length,
            progress: f.progress,
            selected: !deselected.has(f.path)
          }))
        : []
      return {
        infoHash: t.infoHash,
        name: t.name || t.infoHash,
        category: categorize(t),
        length: t.length || 0,
        downloaded: t.downloaded || 0,
        uploaded: t.uploaded || 0,
        progress: t.progress || 0,
        downloadSpeed: Math.round(t.downloadSpeed || 0),
        uploadSpeed: Math.round(t.uploadSpeed || 0),
        numPeers: t.numPeers || 0,
        ratio: Number.isFinite(t.ratio) ? t.ratio : 0,
        timeRemaining: Number.isFinite(t.timeRemaining) && t.timeRemaining > 0 ? t.timeRemaining : null,
        done: !!t.done,
        paused: !!t.paused,
        path: t.path,
        filesCount,
        files,
        filesTruncated: filesCount > 300,
        peers: collectPeers(t),
        trackers: collectTrackers(t),
        info: {
          magnetURI: t.magnetURI || null,
          comment: t.comment || '',
          createdBy: t.createdBy || '',
          creationDate: t.creationDate ? new Date(t.creationDate).toISOString() : null,
          private: !!t.private,
          pieceLength: t.pieceLength || 0,
          pieces: t.pieces?.length || 0,
          path: t.path,
          uploaded: t.uploaded || 0,
          downloaded: t.downloaded || 0,
          ratio: Number.isFinite(t.ratio) ? t.ratio : 0,
          addedAt: m?.addedAt ?? Date.now(),
          announceCount: t.announce?.length || 0
        },
        status: torrentStatus(t, m),
        error: m?.error ?? null,
        addedAt: m?.addedAt ?? Date.now()
      }
    })
    .sort((a, b) => b.addedAt - a.addedAt)

  return {
    torrents,
    stats: {
      downloadSpeed: Math.round(client.downloadSpeed || 0),
      uploadSpeed: Math.round(client.uploadSpeed || 0),
      progress: client.progress || 0,
      ratio: Number.isFinite(client.ratio) ? client.ratio : 0,
      count: torrents.length,
      dht: !!client.dht,
      port: client.torrentPort || 0,
      downloadPath: settings.downloadPath,
      downloadLimit: settings.downloadLimit,
      uploadLimit: settings.uploadLimit
    }
  }
}

/* ------------------------------------------------------------------ */
/* HTTP                                                                */
/* ------------------------------------------------------------------ */

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '64mb' }))
app.use(express.static(path.join(ROOT, 'public'), { index: 'index.html' }))
app.use('/pictures', express.static(path.join(ROOT, 'pictures')))

const sseClients = new Set()

function broadcast () {
  if (!sseClients.size) return
  const payload = `data: ${JSON.stringify(snapshot())}\n\n`
  for (const res of sseClients) res.write(payload)
}

setInterval(broadcast, 1000).unref()

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  res.flushHeaders()
  res.write(`data: ${JSON.stringify(snapshot())}\n\n`)
  sseClients.add(res)
  req.on('close', () => {
    sseClients.delete(res)
  })
})

app.get('/api/state', (req, res) => {
  res.json(snapshot())
})

app.post('/api/torrents', async (req, res) => {
  const { magnet, torrent } = req.body || {}
  let input
  try {
    if (typeof magnet === 'string' && magnet.trim()) {
      const value = magnet.trim()
      if (!/^(magnet:\?|https?:\/\/)/i.test(value)) {
        return res.status(400).json({ error: 'Некорректная magnet-ссылка' })
      }
      input = value
    } else if (typeof torrent === 'string' && torrent) {
      input = Buffer.from(torrent, 'base64')
      if (input.length < 32) return res.status(400).json({ error: 'Пустой .torrent-файл' })
    } else {
      return res.status(400).json({ error: 'Укажите magnet-ссылку или .torrent-файл' })
    }

    const t = await addTorrent(input)
    res.json({ ok: true, infoHash: t.infoHash })
  } catch (err) {
    const status = err.status || (err.message?.includes('duplicate') ? 409 : 500)
    console.error('[add]', err.message)
    res.status(status).json({ error: err.status === 409 ? err.message : `Не удалось добавить торрент: ${err.message}` })
  }
})

function findTorrent (hash) {
  return client.torrents.find(t => t.infoHash === hash)
}

app.post('/api/torrents/:hash/pause', (req, res) => {
  const t = findTorrent(req.params.hash)
  if (!t) return res.status(404).json({ error: 'Торрент не найден' })
  const m = ensureMeta(t)
  if (m) m.paused = true
  t.pause()
  persist()
  broadcast()
  res.json({ ok: true })
})

app.post('/api/torrents/:hash/resume', (req, res) => {
  const t = findTorrent(req.params.hash)
  if (!t) return res.status(404).json({ error: 'Торрент не найден' })
  const m = ensureMeta(t)
  if (m) {
    m.paused = false
    m.error = null
  }
  t.resume()
  persist()
  broadcast()
  res.json({ ok: true })
})

app.post('/api/torrents/:hash/remove', async (req, res) => {
  const t = findTorrent(req.params.hash)
  if (!t) return res.status(404).json({ error: 'Торрент не найден' })
  const deleteData = !!req.body?.deleteData
  try {
    await client.remove(t, { destroyStore: deleteData })
  } catch (err) {
    console.error('[remove]', err.message)
  }
  meta.delete(req.params.hash)
  try {
    fs.rmSync(path.join(TORRENTS_DIR, `${req.params.hash}.torrent`), { force: true })
  } catch {}
  persist()
  broadcast()
  res.json({ ok: true })
})

app.post('/api/torrents/:hash/files', (req, res) => {
  const t = findTorrent(req.params.hash)
  if (!t) return res.status(404).json({ error: 'Торрент не найден' })
  const { filePath, filePaths, selected } = req.body || {}
  const paths = Array.isArray(filePaths) ? filePaths : (typeof filePath === 'string' ? [filePath] : [])
  if (!paths.length) return res.status(400).json({ error: 'filePath обязателен' })
  const m = ensureMeta(t)
  if (!m) return res.status(500).json({ error: 'Нет метаданных' })
  const want = !!selected
  let changed = 0
  for (const p of paths) {
    const file = t.files?.find(f => f.path === p)
    if (!file) continue
    changed++
    if (want) {
      m.deselected.delete(p)
      file.select()
    } else {
      m.deselected.add(p)
      file.deselect()
    }
  }
  persist()
  broadcast()
  res.json({ ok: true, changed })
})

app.post('/api/settings', (req, res) => {
  const body = req.body || {}
  if (typeof body.downloadPath === 'string' && body.downloadPath.trim()) {
    const dir = path.resolve(body.downloadPath.trim())
    try {
      fs.mkdirSync(dir, { recursive: true })
      settings.downloadPath = dir
    } catch (err) {
      return res.status(400).json({ error: `Не удалось создать папку: ${err.message}` })
    }
  }
  if (Number.isFinite(body.downloadLimit)) {
    const v = Number(body.downloadLimit)
    settings.downloadLimit = v > 0 ? Math.round(v) : -1
    client.throttleDownload(settings.downloadLimit)
  }
  if (Number.isFinite(body.uploadLimit)) {
    const v = Number(body.uploadLimit)
    settings.uploadLimit = v > 0 ? Math.round(v) : -1
    client.throttleUpload(settings.uploadLimit)
  }
  persist()
  broadcast()
  res.json({ ok: true, settings })
})

app.get('/api/wallpapers', (req, res) => {
  const dirs = [
    { dir: path.join(ROOT, 'pictures'), prefix: '/pictures/' },
    { dir: path.join(ROOT, 'pictures', 'WALLPAPERS'), prefix: '/pictures/WALLPAPERS/' }
  ]
  const list = []
  for (const { dir, prefix } of dirs) {
    try {
      for (const f of fs.readdirSync(dir)) {
        if (/\.(jpe?g|png|webp|gif)$/i.test(f)) list.push(prefix + encodeURIComponent(f))
      }
    } catch {}
  }
  res.json(list)
})

app.get('/api/open-folder/:hash', (req, res) => {
  const t = findTorrent(req.params.hash)
  if (!t) return res.status(404).json({ error: 'Торрент не найден' })
  let target = t.path
  if (t.files?.length === 1) {
    target = path.join(t.path, t.files[0].path)
    execFile('explorer.exe', [`/select,${target}`], () => {})
  } else {
    execFile('explorer.exe', [t.path], () => {})
  }
  res.json({ ok: true })
})

app.use((err, req, res, next) => {
  console.error('[http]', err)
  res.status(500).json({ error: 'Внутренняя ошибка сервера' })
})

/* ------------------------------------------------------------------ */
/* Восстановление сессии                                               */
/* ------------------------------------------------------------------ */

async function restoreTorrents () {
  for (const entry of savedTorrents) {
    try {
      let input = null
      if (entry.magnetURI) input = entry.magnetURI
      else if (entry.file && fs.existsSync(entry.file)) input = fs.readFileSync(entry.file)
      if (!input) continue

      const seed = {
        addedAt: entry.addedAt,
        paused: !!entry.paused,
        deselected: entry.deselected || []
      }
      const t = client.add(input, {
        path: entry.path && fs.existsSync(entry.path) ? entry.path : settings.downloadPath
      })
      ensureMeta(t, seed)
      if (seed.paused) {
        t.once('ready', () => t.pause())
      }
    } catch (err) {
      console.error('[restore]', err.message)
    }
  }
  console.log(`[state] восстановлено торрентов: ${savedTorrents.length}`)
}

/* ------------------------------------------------------------------ */
/* Запуск                                                              */
/* ------------------------------------------------------------------ */

await restoreTorrents()

const server = app.listen(PORT, HOST, () => {
  const url = `http://${HOST}:${PORT}`
  console.log('')
  console.log('  HWtorrent запущен')
  console.log(`  Интерфейс:      ${url}`)
  console.log(`  Папка загрузок: ${settings.downloadPath}`)
  console.log('')
  if (OPEN_BROWSER) {
    execFile('cmd.exe', ['/c', 'start', '', url], () => {})
  }
})

function shutdown () {
  clearTimeout(saveTimer)
  try {
    const torrents = []
    for (const t of client.torrents) {
      if (!t.infoHash) continue
      const m = meta.get(t.infoHash)
      const entry = {
        infoHash: t.infoHash,
        path: t.path,
        paused: !!(m?.paused ?? t.paused),
        deselected: m ? [...m.deselected] : [],
        addedAt: m?.addedAt ?? Date.now()
      }
      if (t.magnetURI && !t.torrentFile) entry.magnetURI = t.magnetURI
      const file = path.join(TORRENTS_DIR, `${t.infoHash}.torrent`)
      if (fs.existsSync(file)) entry.file = file
      torrents.push(entry)
    }
    fs.writeFileSync(STATE_FILE, JSON.stringify({ settings, torrents }, null, 2))
  } catch {}
  server.close()
  try { client.destroy() } catch {}
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
