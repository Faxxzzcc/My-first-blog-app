import { useState, useSyncExternalStore } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { App, Avatar, Button, Divider, Drawer, Dropdown, Layout, Menu, Typography } from 'antd'
import {
  EditOutlined,
  LogoutOutlined,
  MenuOutlined,
  MoonOutlined,
  SunOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import './index.css'

const { Text } = Typography

// 导航菜单配置，路由地址与 App.jsx 中的路由保持一致
const navItems = [
  { key: '/', label: <Link to="/">首页</Link> },
  { key: '/archive', label: <Link to="/archive">归档</Link> },
  { key: '/write', label: <Link to="/write">写文章</Link> },
  { key: '/about', label: <Link to="/about">关于我</Link> },
]

const subscribeToScroll = (callback) => {
  window.addEventListener('scroll', callback, { passive: true })
  return () => window.removeEventListener('scroll', callback)
}

const getScrollSnapshot = () => window.scrollY

const userMenuItems = [
  { key: 'about', icon: <UserOutlined />, label: '个人中心' },
  { key: 'write', icon: <EditOutlined />, label: '写文章' },
  { type: 'divider' },
  { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
]

function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const { message } = App.useApp()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const isHome = location.pathname === '/'
  const scrollY = useSyncExternalStore(
    subscribeToScroll,
    getScrollSnapshot,
    () => 0,
  )
  const headerVisible = !isHome || scrollY > 40

  const displayName = user ? user.nickname || user.username : ''

  // 根据当前路径计算高亮的菜单项
  const getSelectedKey = () => {
    const { pathname } = location
    if (pathname.startsWith('/archive')) return '/archive'
    if (pathname.startsWith('/write')) return '/write'
    if (pathname.startsWith('/about')) return '/about'
    return '/'
  }

  const selectedKey = getSelectedKey()

  // 登录成功后回到当前页面
  const handleLogin = () => {
    navigate('/auth', { state: { from: location.pathname + location.search } })
  }

  const handleLogout = () => {
    logout()
    setDrawerOpen(false)
    message.success('已退出登录')
  }

  const handleUserMenuClick = ({ key }) => {
    if (key === 'about') navigate('/about')
    if (key === 'write') navigate('/write')
    if (key === 'logout') handleLogout()
  }

  return (
    <Layout.Header
      className={`blog-header${headerVisible ? ' header-visible' : ''}`}
    >
      <div className="header-inner">
        <Link to="/" className="blog-logo" aria-label="返回首页">
          <span className="logo-icon">
            <img src="/logo.png" alt="" className="logo-img" />
          </span>
          <span className="logo-text">我的博客</span>
        </Link>

        <Menu
          className="header-nav"
          mode="horizontal"
          selectedKeys={[selectedKey]}
          items={navItems}
          disabledOverflow
        />

        <div className="header-actions">
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => navigate('/write')}
          >
            写文章
          </Button>
          {user ? (
            <Dropdown
              menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
              trigger={['click']}
            >
              <button type="button" className="user-trigger" aria-label="打开用户菜单">
                <Avatar size={28} src={user.avatar}>
                  {displayName.slice(0, 1)}
                </Avatar>
                <span className="user-trigger-name">{displayName}</span>
              </button>
            </Dropdown>
          ) : (
            <Button onClick={handleLogin}>登录</Button>
          )}
          <Button
            className="theme-toggle-btn"
            type="text"
            shape="circle"
            icon={isDark ? <SunOutlined /> : <MoonOutlined />}
            aria-label={isDark ? '切换到亮色模式' : '切换到暗色模式'}
            title={isDark ? '切换到亮色模式' : '切换到暗色模式'}
            onClick={toggleTheme}
          />
          <Button
            className="mobile-menu-btn"
            type="text"
            icon={<MenuOutlined />}
            aria-label="打开导航菜单"
            onClick={() => setDrawerOpen(true)}
          />
        </div>
      </div>

      <Drawer
        title="导航"
        placement="right"
        size={240}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <Menu
          mode="vertical"
          selectedKeys={[selectedKey]}
          items={navItems}
          onClick={() => setDrawerOpen(false)}
        />
        <Divider className="drawer-divider" />
        {user ? (
          <div className="drawer-account">
            <div className="drawer-user">
              <Avatar size={44} src={user.avatar}>
                {displayName.slice(0, 1)}
              </Avatar>
              <div className="drawer-user-info">
                <Text strong>{displayName}</Text>
                <Text type="secondary">@{user.username}</Text>
              </div>
            </div>
            <Button
              block
              danger
              icon={<LogoutOutlined />}
              onClick={handleLogout}
            >
              退出登录
            </Button>
          </div>
        ) : (
          <Button
            block
            type="primary"
            onClick={() => {
              setDrawerOpen(false)
              handleLogin()
            }}
          >
            登录 / 注册
          </Button>
        )}
        <Button
          block
          className="drawer-theme-btn"
          icon={isDark ? <SunOutlined /> : <MoonOutlined />}
          onClick={toggleTheme}
        >
          {isDark ? '切换到亮色模式' : '切换到暗色模式'}
        </Button>
      </Drawer>
    </Layout.Header>
  )
}

export default Header
