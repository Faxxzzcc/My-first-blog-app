import { App as AntdApp, ConfigProvider, theme as antdTheme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { MusicProvider } from './context/MusicContext.jsx'
import { PostsProvider } from './context/PostsContext.jsx'
import { useTheme } from './context/ThemeContext.jsx'

function ThemedRoot() {
  const { isDark } = useTheme()

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: isDark ? '#60a5fa' : '#3b82f6',
          colorBgLayout: isDark ? '#0b1120' : '#f5f7fb',
          colorBgContainer: isDark ? '#111827' : '#ffffff',
          colorBgElevated: isDark ? '#172033' : '#ffffff',
          colorBorder: isDark ? '#334155' : '#d9d9d9',
          colorBorderSecondary: isDark ? '#263248' : '#eef0f4',
          colorText: isDark ? '#e5e7eb' : '#1f2937',
          colorTextSecondary: isDark ? '#9ca3af' : '#64748b',
          borderRadius: 8,
        },
      }}
    >
      <AntdApp>
        <AuthProvider>
          <PostsProvider>
            <MusicProvider>
              <BrowserRouter>
                <App />
              </BrowserRouter>
            </MusicProvider>
          </PostsProvider>
        </AuthProvider>
      </AntdApp>
    </ConfigProvider>
  )
}

export default ThemedRoot
