// Static files in dist are served by Workers Static Assets.
function json(data, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

async function save(request, db) {
  const mediaType = request.headers.get('content-type')?.split(';')[0].trim()
  if (mediaType !== 'application/json') return json({ error: '请使用 JSON 提交赠语' }, 415)
  let body = ''
  if (request.body) {
    for await (const chunk of request.body.pipeThrough(new TextDecoderStream())) {
      if (body.length + chunk.length > 4096) return json({ error: '赠语太长了' }, 413)
      body += chunk
    }
  }

  let gift
  try {
    gift = JSON.parse(body)
  } catch {
    return json({ error: '赠语格式有误' }, 400)
  }
  const { token, kind, message, name = '' } = gift ?? {}
  if (typeof token !== 'string' || !/^[a-f0-9]{32}$/.test(token) ||
      !Number.isInteger(kind) || kind < 0 || kind > 5 ||
      typeof message !== 'string' || !message.trim() || message.length > 120 ||
      typeof name !== 'string' || name.length > 16) {
    return json({ error: '请选择一件礼物，写下 1 到 120 个字的赠语，署名最多 16 个字' }, 400)
  }

  // A retry must return the same gift even if another visitor has posted since.
  const [, page] = await db.batch([
    db.prepare(`INSERT INTO wishes (token, kind, message, name)
      VALUES (?, ?, ?, ?) ON CONFLICT(token) DO NOTHING`)
      .bind(token, kind, message.trim(), name.trim()),
    db.prepare(`SELECT id, kind, message, name FROM wishes
      WHERE id <= (SELECT id FROM wishes WHERE token = ?)
      ORDER BY id DESC LIMIT 13`).bind(token),
  ])
  return result(page.results, page.results[0].id)
}

function result(rows, id) {
  return json({ gifts: rows.slice(0, 12), more: rows.length > 12, id })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname !== '/api/wishes') return new Response('Not found', { status: 404 })
    const before = Number(url.searchParams.get('before') ?? Number.MAX_SAFE_INTEGER)
    if (!Number.isSafeInteger(before) || before < 1) return json({ error: '无效的页码' }, 400)
    try {
      if (request.method === 'POST') return await save(request, env.DB)
      if (request.method !== 'GET') return json({ error: '不支持此操作' }, 405)
      const { results } = await env.DB.prepare(`SELECT id, kind, message, name FROM wishes
        WHERE id < ? ORDER BY id DESC LIMIT 13`).bind(before).all()
      return result(results)
    } catch (error) {
      console.error('Could not read or save a wish', error)
      return json({ error: '暂时无法连接圣诞树，请稍后重试' }, 500)
    }
  },
}
