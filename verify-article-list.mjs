import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const base = (process.env.BASE_URL ?? 'http://127.0.0.1:5173').replace(/\/$/, '')
const port = 9382
const profile = resolve('.edge-article-list-check')
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'

rmSync(profile, { recursive: true, force: true })
mkdirSync(profile, { recursive: true })

const proc = spawn(
  edge,
  [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--disable-extensions',
    '--remote-allow-origins=*',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    '--window-size=1440,1000',
    'about:blank',
  ],
  { stdio: 'ignore' },
)

const pending = new Map()
let nextId = 1
let ws

function send(method, params = {}) {
  return new Promise((resolvePromise, reject) => {
    const id = nextId++
    pending.set(id, { resolvePromise, reject })
    ws.send(JSON.stringify({ id, method, params }))
  })
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  })
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text)
  return result.result?.value
}

async function waitFor(expression, timeout = 15000) {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    try {
      if (await evaluate(expression)) return true
    } catch {
      // navigation in progress
    }
    await sleep(150)
  }
  throw new Error(`timeout: ${expression}`)
}

async function goto(path) {
  await send('Page.navigate', { url: `${base}${path}` })
  await waitFor(`location.pathname === ${JSON.stringify(path)}`)
  await waitFor(`Boolean(document.querySelector('.home-page'))`)
  await sleep(600)
}

function assert(condition, label) {
  if (!condition) throw new Error(`FAIL ${label}`)
  console.log(`PASS ${label}`)
}

async function titles() {
  return evaluate(
    `[...document.querySelectorAll('.post-card-title')].map((el) => el.textContent.trim())`,
  )
}

try {
  const deadline = Date.now() + 15000
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`)
      if (response.ok) break
    } catch {
      // browser is still starting
    }
    await sleep(200)
  }
  const pageTarget = await fetch(
    `http://127.0.0.1:${port}/json/new?${encodeURIComponent(`${base}/`)}`,
    { method: 'PUT' },
  ).then((response) => response.json())
  ws = new WebSocket(pageTarget.webSocketDebuggerUrl)
  await new Promise((resolvePromise, reject) => {
    ws.addEventListener('open', resolvePromise, { once: true })
    ws.addEventListener('error', reject, { once: true })
  })
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data)
    if (!message.id) return
    const entry = pending.get(message.id)
    if (!entry) return
    pending.delete(message.id)
    if (message.error) entry.reject(new Error(message.error.message))
    else entry.resolvePromise(message.result)
  })

  await send('Page.enable')
  await send('Runtime.enable')

  await goto('/')
  const page1 = await titles()
  assert(page1.length === 4, 'first page shows 4 article cards')
  const totalText = await evaluate(
    `document.querySelector('.home-article-pagination .ant-pagination-total-text')?.textContent ?? ''`,
  )
  assert(/共\s*\d+\s*篇/.test(totalText), `pagination total is shown (${totalText})`)
  const pageItems = await evaluate(
    `document.querySelectorAll('.home-article-pagination .ant-pagination-item').length`,
  )
  assert(pageItems >= 2, 'pagination has at least two pages')

  await evaluate(`document.querySelector('.home-article-pagination .ant-pagination-item-2 a').click()`)
  await waitFor(`document.querySelectorAll('.post-card').length > 0`)
  await sleep(400)
  const page2 = await titles()
  assert(page2.length > 0, 'second page shows article cards')
  assert(page2.every((title) => !page1.includes(title)), 'second page has different articles')
  await evaluate(`document.querySelector('.home-article-pagination .ant-pagination-item-1 a').click()`)
  await sleep(400)

  await evaluate(`document.querySelector('.home-article-toolbar input').focus()`)
  await send('Input.insertText', { text: '武汉' })
  await waitFor(`document.querySelectorAll('.post-card').length < 4`)
  await sleep(400)
  const searchTitles = await titles()
  assert(searchTitles.length > 0, 'search returns matching articles')
  assert(searchTitles.some((title) => title.includes('武汉')), 'search matches article content')
  console.log('SEARCH', searchTitles)

  const shot = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(resolve('shot-search-pagination.png'), Buffer.from(shot.data, 'base64'))

  await goto('/')
  await evaluate(`document.querySelector('.home-article-toolbar input').focus()`)
  await send('Input.insertText', { text: 'zzzz-no-such-article' })
  await waitFor(`document.body.innerText.includes('没有找到匹配的文章')`)
  await sleep(300)
  assert(
    await evaluate(`document.body.innerText.includes('没有找到匹配的文章')`),
    'search shows empty state when nothing matches',
  )

  console.log('ALL CHECKS PASSED')
} finally {
  try {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ id: nextId++, method: 'Browser.close' }))
      await sleep(500)
    }
  } catch {
    // ignore close errors
  }
  try {
    ws?.close()
  } catch {
    // ignore
  }
  spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore' })
  await sleep(300)
  rmSync(profile, { recursive: true, force: true })
}
