import { createServer } from 'node:http'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SERVER_DIR = dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT || 4000)
const HOST = process.env.HOST || '127.0.0.1'
const DATA_FILE = process.env.POSTS_FILE || join(SERVER_DIR, 'data', 'posts.json')
const SEED_FILE = join(SERVER_DIR, 'seed-posts.json')
const MAX_BODY_SIZE = 50 * 1024 * 1024

let posts = []
let writeQueue = Promise.resolve()

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function sendJson(response, status, payload) {
  const body = JSON.stringify(payload)
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  })
  response.end(body)
}

async function readJsonFile(filePath) {
  const raw = await readFile(filePath, 'utf8')
  return JSON.parse(raw)
}

function savePosts() {
  const snapshot = JSON.stringify(posts, null, 2)
  writeQueue = writeQueue
    .catch(() => {})
    .then(async () => {
      await mkdir(dirname(DATA_FILE), { recursive: true })
      const tempFile = `${DATA_FILE}.tmp`
      await writeFile(tempFile, snapshot, 'utf8')
      await rename(tempFile, DATA_FILE)
    })
  return writeQueue
}

async function loadPosts() {
  try {
    const stored = await readJsonFile(DATA_FILE)
    if (Array.isArray(stored)) {
      posts = stored
      return
    }
    console.error('文章数据文件格式不正确，改用种子数据')
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('读取文章数据文件失败，改用种子数据', error)
    }
  }

  try {
    const seed = await readJsonFile(SEED_FILE)
    posts = Array.isArray(seed) ? seed : []
  } catch (error) {
    console.error('读取种子文章失败，以空列表启动', error)
    posts = []
  }
  await savePosts()
}

function normalizePost(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, '文章数据格式不正确')
  }
  const id = String(input.id ?? '').trim()
  if (!id) throw new HttpError(400, '文章缺少 id')
  if (typeof input.title !== 'string' || !input.title.trim()) {
    throw new HttpError(400, '文章标题不能为空')
  }
  if (typeof input.content !== 'string') {
    throw new HttpError(400, '文章正文格式不正确')
  }
  return {
    ...input,
    id,
    title: input.title.trim(),
    tags: Array.isArray(input.tags) ? input.tags : [],
    images: Array.isArray(input.images) ? input.images : [],
  }
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    request.on('data', (chunk) => {
      total += chunk.length
      if (total > MAX_BODY_SIZE) {
        reject(new HttpError(413, '文章数据过大'))
        request.destroy()
        return
      }
      chunks.push(chunk)
    })
    request.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8')
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        reject(new HttpError(400, '请求内容不是有效的 JSON'))
      }
    })
    request.on('error', reject)
  })
}

async function handleRequest(request, response) {
  const { pathname } = new URL(request.url, 'http://localhost')
  const method = request.method || 'GET'

  if (method === 'OPTIONS') {
    sendJson(response, 204, {})
    return
  }

  if (pathname === '/api/health' && method === 'GET') {
    sendJson(response, 200, { ok: true, count: posts.length })
    return
  }

  if (pathname === '/api/posts' && method === 'GET') {
    sendJson(response, 200, posts)
    return
  }

  if (pathname === '/api/posts' && method === 'POST') {
    const post = normalizePost(await readJsonBody(request))
    const existing = posts.find((item) => item.id === post.id)
    if (existing) {
      sendJson(response, 200, existing)
      return
    }
    posts = [post, ...posts]
    await savePosts()
    sendJson(response, 201, post)
    return
  }

  const postIdMatch = pathname.match(/^\/api\/posts\/([^/]+)$/)
  if (postIdMatch) {
    const id = decodeURIComponent(postIdMatch[1])
    const index = posts.findIndex((item) => item.id === id)

    if (method === 'PUT') {
      if (index === -1) throw new HttpError(404, '文章不存在或已被撤回')
      const post = normalizePost({ ...(await readJsonBody(request)), id })
      posts = posts.map((item) => (item.id === id ? post : item))
      await savePosts()
      sendJson(response, 200, post)
      return
    }

    if (method === 'DELETE') {
      if (index === -1) throw new HttpError(404, '文章不存在或已被撤回')
      posts = posts.filter((item) => item.id !== id)
      await savePosts()
      sendJson(response, 200, { success: true })
      return
    }
  }

  throw new HttpError(404, '接口不存在')
}

const server = createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    if (!response.headersSent) {
      sendJson(response, error.status || 500, {
        message: error.status ? error.message : '服务器内部错误',
      })
    } else {
      response.end()
    }
    if (!error.status) console.error(error)
  })
})

await loadPosts()
server.listen(PORT, HOST, () => {
  console.log(`Blog API listening on http://${HOST}:${PORT}`)
  console.log(`Posts file: ${DATA_FILE}`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      writeQueue.finally(() => process.exit(0))
    })
  })
}
