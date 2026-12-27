import { Layout } from 'antd'
import { Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header'
import FloatingMusicPlayer from './components/FloatingMusicPlayer'
import ProtectedRoute from './components/ProtectedRoute'
import Snowfall from './components/Snowfall'
import { useButtonGradient } from './hooks/useButtonGradient'
import Home from './pages/Home'
import Auth from './pages/Auth'
import PostDetail from './pages/PostDetail'
import EditPost from './pages/EditPost'
import WritePost from './pages/WritePost'
import Archive from './pages/Archive'
import About from './pages/About'
import NotFound from './pages/NotFound'
import './App.css'

function PageLayout() {
  return (
    <div className="page-container">
      <Outlet />
    </div>
  )
}

function App() {
  useButtonGradient()
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <>
      <div className="site-background" aria-hidden="true" />
      <Layout className="app-layout">
      <Header />
      <Layout.Content className={`app-content${isHome ? ' app-content-home' : ''}`}>
        <Routes>
          {/* 首页轮播铺满页面宽度，其余页面使用居中内容容器 */}
          <Route path="/" element={<Home />} />
          <Route element={<PageLayout />}>
            <Route path="/auth" element={<Auth />} />
            <Route
              path="/posts/:id/edit"
              element={
                <ProtectedRoute>
                  <EditPost />
                </ProtectedRoute>
              }
            />
            <Route path="/posts/:id" element={<PostDetail />} />
            <Route
              path="/write"
              element={
                <ProtectedRoute>
                  <WritePost />
                </ProtectedRoute>
              }
            />
            <Route path="/archive" element={<Archive />} />
            <Route
              path="/about"
              element={
                <ProtectedRoute>
                  <About />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Layout.Content>
      {!isHome && <FloatingMusicPlayer />}
      <Snowfall />
      </Layout>
    </>
  )
}

export default App
