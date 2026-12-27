import { createContext, useContext, useState } from 'react'
import { defaultAboutInfoTemplate, mockUsers } from '../api/mockData'

// 用户列表与当前登录用户分别持久化，便于阶段四修改资料后仍能同步到账号数据
const USERS_STORAGE_KEY = 'my-blog:users'
const CURRENT_USER_STORAGE_KEY = 'my-blog:current-user'

const AuthContext = createContext(null)

// 读取本地用户列表，首次访问或数据损坏时回退到内置 Mock 用户
function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
  } catch {
    // 忽略损坏的本地数据，直接使用 Mock 数据
  }
  return mockUsers
}

// 优先读取“记住我”的 localStorage，其次读取会话级 sessionStorage
function readCurrentUser() {
  const raw =
    localStorage.getItem(CURRENT_USER_STORAGE_KEY) ||
    sessionStorage.getItem(CURRENT_USER_STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY)
    sessionStorage.removeItem(CURRENT_USER_STORAGE_KEY)
    return null
  }
}

// 登录态中不保存密码
function sanitizeUser(user) {
  const safeUser = { ...user }
  delete safeUser.password
  return safeUser
}

function persistCurrentUser(user, remember) {
  localStorage.removeItem(CURRENT_USER_STORAGE_KEY)
  sessionStorage.removeItem(CURRENT_USER_STORAGE_KEY)
  if (!user) return
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user))
}

function createUser({ username, password, nickname, email }) {
  const safeUsername = username.trim()
  const safeNickname = nickname.trim() || safeUsername
  return {
    id: `u_${Date.now()}`,
    username: safeUsername,
    password,
    role: 'user',
    nickname: safeNickname,
    name: safeNickname,
    email: email.trim(),
    avatar: defaultAboutInfoTemplate.avatar,
    intro: defaultAboutInfoTemplate.intro,
    details: defaultAboutInfoTemplate.details,
    techStack: defaultAboutInfoTemplate.techStack,
    interests: defaultAboutInfoTemplate.interests,
    github: defaultAboutInfoTemplate.github,
    linkedin: defaultAboutInfoTemplate.linkedin,
    personalHomepage: defaultAboutInfoTemplate.personalHomepage,
    createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
  }
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(readUsers)
  const [user, setUser] = useState(readCurrentUser)

  // 登录：校验用户名与密码，默认记住登录状态
  const login = ({ username, password, remember = true }) => {
    const account = users.find((item) => item.username === username.trim())
    if (!account) {
      return { success: false, message: '用户名不存在，请先注册' }
    }
    if (account.password !== password) {
      return { success: false, message: '密码错误，请重新输入' }
    }
    const safeUser = sanitizeUser(account)
    persistCurrentUser(safeUser, remember)
    setUser(safeUser)
    return {
      success: true,
      message: `欢迎回来，${safeUser.nickname || safeUser.username}！`,
      user: safeUser,
    }
  }

  // 注册：校验用户名唯一后创建用户并自动登录
  const register = (values) => {
    const username = values.username.trim()
    if (users.some((item) => item.username === username)) {
      return { success: false, message: '该用户名已被注册，请换一个' }
    }
    const newUser = createUser(values)
    const nextUsers = [...users, newUser]
    setUsers(nextUsers)
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers))
    const safeUser = sanitizeUser(newUser)
    persistCurrentUser(safeUser, true)
    setUser(safeUser)
    return {
      success: true,
      message: `注册成功，欢迎你，${safeUser.nickname || safeUser.username}！`,
      user: safeUser,
    }
  }

  // 退出：同时清理“记住我”和会话级登录态
  const logout = () => {
    persistCurrentUser(null)
    setUser(null)
  }

  // 更新当前用户资料（为阶段四编辑个人信息预留）
  const updateUser = (patch) => {
    if (!user) {
      return { success: false, message: '请先登录' }
    }
    const mergedUser = { ...user, ...patch }
    const nextUsers = users.map((item) =>
      item.id === user.id ? { ...item, ...patch } : item,
    )
    setUsers(nextUsers)
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers))
    const remember = localStorage.getItem(CURRENT_USER_STORAGE_KEY) !== null
    persistCurrentUser(mergedUser, remember)
    setUser(mergedUser)
    return { success: true, message: '个人信息已更新', user: mergedUser }
  }

  const value = { user, users, login, register, logout, updateUser }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// 该 Hook 与 Provider 放在同一文件，便于课程项目集中查看用户状态逻辑
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth 必须在 AuthProvider 内使用')
  }
  return context
}
