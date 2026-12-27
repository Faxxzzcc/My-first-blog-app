import { createContext, useContext, useEffect, useState } from 'react'
import { mockPosts } from '../api/mockData'
import { canManagePost, getEditorDisplayName } from '../utils/postPermissions'
import { extractFirstSentence, normalizeTags } from '../utils/postEditor'
import { prunePostImages } from '../utils/postImages'
import { useAuth } from './AuthContext'

// 浏览器本地缓存键：接口不可用时仍可读写本机数据
const POSTS_STORAGE_KEY = 'my-blog:posts'
// 标记旧版纯本地文章是否已经迁移到共享接口
const POSTS_SHARED_KEY = 'my-blog:posts-shared'
const POSTS_API = '/api/posts'

const PostsContext = createContext(null)

// 读取本地缓存文章，首次访问或数据损坏时回退到内置 Mock 文章
function readLocalPosts() {
  try {
    const raw = localStorage.getItem(POSTS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (Array.isArray(parsed)) return parsed
  } catch {
    // 忽略损坏的本地数据，直接使用 Mock 数据
  }
  return mockPosts
}

function saveLocalPosts(nextPosts) {
  try {
    localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(nextPosts))
  } catch {
    // 本地缓存写入失败不影响已经保存到服务器的数据
  }
}

async function requestRemote(url, options = {}) {
  let response
  try {
    response = await fetch(url, options)
  } catch {
    throw new Error('无法连接文章服务器')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.message || `请求失败（${response.status}）`)
  }
  return data
}

async function readRemotePosts() {
  const data = await requestRemote(POSTS_API, {
    headers: { Accept: 'application/json' },
  })
  if (!Array.isArray(data)) throw new Error('文章接口返回格式不正确')
  return data
}

function writeRemotePost(url, method, post) {
  return requestRemote(url, {
    method,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(post),
  })
}

// 生成“YYYY-MM-DD HH:mm:ss”格式的时间，用于文章修改记录
function formatDateTime(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0')
  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`,
  ].join(' ')
}

export function PostsProvider({ children }) {
  const { user } = useAuth()
  const [posts, setPosts] = useState(readLocalPosts)
  const [loading, setLoading] = useState(true)
  // true 表示当前读写的是服务器共享数据；false 表示接口不可用时的本地回退模式
  const [shared, setShared] = useState(false)

  useEffect(() => {
    let cancelled = false

    const syncPosts = async () => {
      try {
        let remotePosts = await readRemotePosts()

        // 第一次连接共享接口时，把此浏览器里旧版产生的文章补传到服务器
        if (!localStorage.getItem(POSTS_SHARED_KEY)) {
          const localPosts = readLocalPosts()
          const remoteIds = new Set(remotePosts.map((post) => String(post.id)))
          const missingPosts = localPosts.filter(
            (post) => post?.id && !remoteIds.has(String(post.id)),
          )
          let migrated = true
          for (const post of missingPosts) {
            try {
              await writeRemotePost(POSTS_API, 'POST', post)
            } catch (error) {
              migrated = false
              console.error('本地文章迁移失败', post.id, error)
            }
          }
          if (migrated) {
            localStorage.setItem(POSTS_SHARED_KEY, '1')
          }
          remotePosts = await readRemotePosts()
        }

        if (cancelled) return
        saveLocalPosts(remotePosts)
        setPosts(remotePosts)
        setShared(true)
      } catch (error) {
        if (cancelled) return
        console.warn('共享文章接口不可用，当前使用本地文章数据', error)
        setShared(false)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    syncPosts()
    return () => {
      cancelled = true
    }
  }, [])

  const persistLocalPosts = (nextPosts) => {
    saveLocalPosts(nextPosts)
    setPosts(nextPosts)
  }

  const getPostById = (id) =>
    posts.find((post) => String(post.id) === String(id))

  // 发布文章：仅登录用户可以发布，新文章会写入共享服务器（不可用时回退本地）
  const createPost = async (values) => {
    if (!user) {
      return { success: false, message: '请先登录后再发布文章' }
    }
    const content = (values.content ?? '').trim()
    const newPost = {
      id: String(Date.now()),
      title: (values.title ?? '').trim(),
      author: getEditorDisplayName(user),
      authorId: user.id,
      date: formatDateTime(),
      category: values.category || '其他',
      tags: normalizeTags(values.tags),
      // 未填写摘要时，自动摘取正文第一句话
      summary: (values.summary ?? '').trim() || extractFirstSentence(content),
      content,
      images: prunePostImages(values.images, content),
    }

    if (shared) {
      try {
        const savedPost = await writeRemotePost(POSTS_API, 'POST', newPost)
        const nextPosts = [
          savedPost,
          ...posts.filter((item) => String(item.id) !== String(savedPost.id)),
        ]
        persistLocalPosts(nextPosts)
        return {
          success: true,
          message: '文章发布成功',
          post: savedPost,
        }
      } catch (error) {
        return { success: false, message: `发布失败：${error.message}` }
      }
    }

    persistLocalPosts([newPost, ...posts])
    return {
      success: true,
      message: '文章发布成功（本地模式）',
      post: newPost,
    }
  }

  // 修改文章：校验权限后更新正文，并在文章末尾追加一条修改记录
  const updatePost = async (id, patch) => {
    const post = posts.find((item) => String(item.id) === String(id))
    if (!post) {
      return { success: false, message: '文章不存在或已被撤回' }
    }
    if (!canManagePost(post, user)) {
      return { success: false, message: '没有权限修改这篇文章' }
    }

    const nextPatch = { ...patch }
    if (nextPatch.title !== undefined) {
      nextPatch.title = nextPatch.title.trim()
    }
    if (nextPatch.tags !== undefined) {
      nextPatch.tags = normalizeTags(nextPatch.tags)
    }
    if (nextPatch.content !== undefined) {
      nextPatch.content = nextPatch.content.trim()
    }
    // 正文或图片发生变化时，只保留正文仍引用的图片
    if (nextPatch.images !== undefined || nextPatch.content !== undefined) {
      const nextContent = nextPatch.content ?? post.content
      const nextImages = nextPatch.images ?? post.images ?? []
      nextPatch.images = prunePostImages(nextImages, nextContent)
    }
    // 编辑时清空摘要，会根据最新的正文重新摘取第一句话
    if (nextPatch.summary !== undefined) {
      nextPatch.summary =
        nextPatch.summary?.trim() ||
        extractFirstSentence(nextPatch.content ?? post.content)
    }

    const record = {
      user: getEditorDisplayName(user),
      time: formatDateTime(),
    }
    const updatedPost = {
      ...post,
      ...nextPatch,
      modifyRecords: [...(post.modifyRecords ?? []), record],
    }

    if (shared) {
      try {
        const savedPost = await writeRemotePost(
          `${POSTS_API}/${encodeURIComponent(post.id)}`,
          'PUT',
          updatedPost,
        )
        const nextPosts = posts.map((item) =>
          String(item.id) === String(post.id) ? savedPost : item,
        )
        persistLocalPosts(nextPosts)
        return {
          success: true,
          message: '文章修改成功',
          post: savedPost,
        }
      } catch (error) {
        return { success: false, message: `保存失败：${error.message}` }
      }
    }

    const nextPosts = posts.map((item) =>
      String(item.id) === String(id) ? updatedPost : item,
    )
    persistLocalPosts(nextPosts)
    return {
      success: true,
      message: '文章修改成功',
      post: updatedPost,
    }
  }

  // 撤回文章：校验权限后从共享文章列表中移除
  const withdrawPost = async (id) => {
    const post = posts.find((item) => String(item.id) === String(id))
    if (!post) {
      return { success: false, message: '文章不存在或已被撤回' }
    }
    if (!canManagePost(post, user)) {
      return { success: false, message: '没有权限撤回这篇文章' }
    }

    if (shared) {
      try {
        await requestRemote(`${POSTS_API}/${encodeURIComponent(post.id)}`, {
          method: 'DELETE',
          headers: { Accept: 'application/json' },
        })
      } catch (error) {
        return { success: false, message: `撤回失败：${error.message}` }
      }
    }

    persistLocalPosts(posts.filter((item) => String(item.id) !== String(id)))
    return { success: true, message: '文章已撤回' }
  }

  const value = {
    posts,
    loading,
    shared,
    getPostById,
    createPost,
    updatePost,
    withdrawPost,
  }

  return <PostsContext.Provider value={value}>{children}</PostsContext.Provider>
}

// 该 Hook 与 Provider 放在同一文件，便于集中查看文章状态逻辑
export function usePosts() {
  const context = useContext(PostsContext)
  if (!context) {
    throw new Error('usePosts 必须在 PostsProvider 内使用')
  }
  return context
}
