import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { readFile, readdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, relative, sep } from 'node:path'

const paragraphs = {
  a: '分析首屏性能时， 先记录导航起点， 再对照资源瀑布图， 找出阻塞渲染的请求。 将次要脚本延后， 为关键图片预留空间， 最后在低速网络下 复测首屏展示时间。',
  b: '设计离线同步时， 先将变更写入本地， 再按顺序加入队列。 网络恢复以后， 逐条核对服务端版本， 合并没有冲突的字段， 遇到分歧则保留副本， 交给用户确认。',
  c: '检查移动端布局时， 先收窄可用宽度， 观察长标题如何换行。 当软键盘弹出时， 保持输入框可见， 让消息列表独立滚动， 收起键盘后再检查 阅读位置是否稳定。',
}

const chunks = new Map(
  Object.entries(paragraphs).map(([room, text]) => [room, (text + '\n\n').split(' ')]),
)

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

export async function serve(root, port = 0) {
  const dist = join(root, 'dist')
  const files = new Map()
  for (const file of await readdir(dist, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue
    const path = join(file.parentPath, file.name)
    const name = '/' + relative(dist, path).split(sep).join('/')
    if (name === '/index.html' || name === '/favicon.svg' || name.startsWith('/assets/')) {
      files.set(name, await readFile(path))
    }
  }
  const diagram = await readFile(new URL('./diagram.svg', import.meta.url))
  const active = new Map()
  const failures = new Set()
  const timers = new Set()

  const server = createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    const [pathname, query] = req.url.split('?')
    const get = req.method === 'GET'
    const control = req.method === 'POST' && pathname === '/api/control'
    const document = pathname === '/' || pathname === '/stress'
    const name = document ? '/index.html' : pathname
    if (get && pathname !== '/index.html' && files.has(name)) {
      if (document) {
        res.setHeader('Set-Cookie', `stress=${randomUUID()}; Path=/; HttpOnly; SameSite=Strict`)
      }
      res.setHeader('Content-Type', types[extname(name)] ?? 'application/octet-stream')
      return res.end(files.get(name))
    }

    function track(timer) {
      timers.add(timer)
      res.once('close', () => {
        clearTimeout(timer)
        timers.delete(timer)
      })
    }

    if (get && pathname === '/api/diagram.svg') {
      res.setHeader('Content-Type', types['.svg'])
      return track(setTimeout(() => res.end(diagram), 350))
    }
    if (!control && !(get && pathname === '/api/stream')) return res.writeHead(404).end()

    const searchParams = new URLSearchParams(query)
    const session = req.headers.cookie?.match(/(?:^|;\s*)stress=([a-f0-9-]+)(?:;|$)/)?.[1]
    const room = searchParams.get('room')
    const parts = chunks.get(room)
    if (!session || !parts) return res.writeHead(400).end()
    const key = `${session}:${room}`
    if (control) {
      const action = searchParams.get('action')
      if (action === 'fail') failures.add(key)
      else if (action === 'normal') failures.delete(key)
      else if (action === 'cut') active.get(key)?.end()
      else return res.writeHead(400).end()
      return res.writeHead(204).end()
    }

    let seq = Number(searchParams.get('after'))
    if (!Number.isInteger(seq) || seq < 0 || seq > 800) return res.writeHead(400).end()
    if (failures.delete(key)) return res.writeHead(503).end()
    active.get(key)?.end()
    active.set(key, res)
    res.once('close', () => {
      if (active.get(key) === res) active.delete(key)
    })
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8')
    track(
      setInterval(() => {
        if (res.writableEnded || res.destroyed) return
        if (seq === 800) return res.end('{"done":true}\n')
        const text = parts[seq % parts.length]
        res.write(JSON.stringify({ seq: ++seq, text }) + '\n')
      }, 8),
    )
  })

  server.listen(port, '127.0.0.1')
  await once(server, 'listening')
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    async close() {
      for (const timer of timers) clearTimeout(timer)
      const closed = once(server, 'close')
      server.close()
      server.closeAllConnections()
      await closed
    },
  }
}
