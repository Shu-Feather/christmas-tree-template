import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

// Keep messages outside both Vite's project root and the published files.
export function createWishes() {
  const directory = process.env.TREE_TEMPLATE_DATA_DIR || join(homedir(), '.christmas-tree-template')
  mkdirSync(directory, { recursive: true })
  const db = new DatabaseSync(join(directory, 'wishes.sqlite'), { timeout: 3000 })
  db.exec(`CREATE TABLE IF NOT EXISTS wishes (
    id INTEGER PRIMARY KEY, token TEXT UNIQUE NOT NULL,
    kind INTEGER NOT NULL, message TEXT NOT NULL, name TEXT NOT NULL
  )`)
  const insert = db.prepare(`INSERT INTO wishes (token, kind, message, name)
    VALUES (?, ?, ?, ?) ON CONFLICT(token) DO NOTHING`)
  const saved = db.prepare('SELECT id FROM wishes WHERE token = ?')
  // A cursor keeps earlier pages stable when another friend adds a gift.
  const list = db.prepare(`SELECT id, kind, message, name FROM wishes
    WHERE id < ? ORDER BY id DESC LIMIT 13`)

  return async function wishes(req, res) {
    function send(status, data) {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(data))
    }
    try {
      const url = new URL(req.url, 'http://localhost')
      let before = Number(url.searchParams.get('before') ?? Number.MAX_SAFE_INTEGER)
      if (!Number.isSafeInteger(before) || before < 1) return send(400, { error: '无效的页码' })
      let id
      if (req.method === 'POST') {
        if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
          return send(415, { error: '请使用 JSON 提交赠语' })
        }
        req.setEncoding('utf8')
        let body = ''
        for await (const chunk of req) {
          body += chunk
          if (body.length > 4096) return send(413, { error: '赠语太长了' })
        }
        let gift
        try {
          gift = JSON.parse(body)
        } catch {
          return send(400, { error: '赠语格式有误' })
        }
        const { token, kind, message, name = '' } = gift ?? {}
        if (typeof token !== 'string' || !/^[a-f0-9]{32}$/.test(token) ||
            !Number.isInteger(kind) || kind < 0 || kind > 5 ||
            typeof message !== 'string' || !message.trim() || message.length > 120 ||
            typeof name !== 'string' || name.length > 16) {
          return send(400, { error: '请选择一件礼物，写下 1 到 120 个字的赠语，署名最多 16 个字' })
        }
        // Retrying a submission after a lost response must not hang a second copy.
        insert.run(token, kind, message.trim(), name.trim())
        id = saved.get(token).id
        before = id + 1
      } else if (req.method !== 'GET') {
        return send(405, { error: '不支持此操作' })
      }
      const gifts = list.all(before)
      send(200, { gifts: gifts.slice(0, 12), more: gifts.length > 12, id })
    } catch (error) {
      console.error('Could not read or save a Christmas wish', error)
      send(500, { error: '暂时无法连接圣诞树，请稍后重试' })
    }
  }
}
