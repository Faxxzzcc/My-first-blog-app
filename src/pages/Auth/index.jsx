import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  App,
  Button,
  Card,
  Checkbox,
  Divider,
  Form,
  Input,
  Result,
  Space,
  Tabs,
  Typography,
} from 'antd'
import {
  LockOutlined,
  MailOutlined,
  SmileOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useAuth } from '../../context/AuthContext'
import './index.css'

const { Title, Paragraph, Text } = Typography

// 登录 / 注册页面：Antd Form 校验 + Context 用户状态
function Auth() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, users, login, register, logout } = useAuth()
  const { message } = App.useApp()
  const [activeTab, setActiveTab] = useState('login')
  const [loginForm] = Form.useForm()
  const [registerForm] = Form.useForm()

  // 登录后回到来源页面；若来源是登录页则回首页
  const rawFrom = location.state?.from
  const redirectTo =
    typeof rawFrom === 'string' && !rawFrom.startsWith('/auth') ? rawFrom : '/'

  const handleLogin = (values) => {
    const result = login(values)
    if (!result.success) {
      message.error(result.message)
      return
    }
    message.success(result.message)
    navigate(redirectTo, { replace: true })
  }

  const handleRegister = (values) => {
    const result = register(values)
    if (!result.success) {
      message.error(result.message)
      return
    }
    message.success(result.message)
    navigate(redirectTo, { replace: true })
  }

  const handleLogout = () => {
    logout()
    message.success('已退出登录')
  }

  // 一键填入演示账号，方便课程演示
  const fillDemo = (username, password) => {
    setActiveTab('login')
    loginForm.setFieldsValue({ username, password, remember: true })
    message.info('已填入演示账号，点击登录即可体验')
  }

  if (user) {
    return (
      <div className="auth-page">
        <Card className="auth-card">
          <Result
            status="success"
            title={`欢迎，${user.nickname || user.username}`}
            subTitle="你已登录，可以前往首页继续浏览，或退出当前账号。"
            extra={
              <Space>
                <Button type="primary" onClick={() => navigate('/')}>
                  返回首页
                </Button>
                <Button onClick={handleLogout}>退出登录</Button>
              </Space>
            }
          />
        </Card>
      </div>
    )
  }

  const tabItems = [
    {
      key: 'login',
      label: '登录',
      forceRender: true,
      children: (
        <Form
          form={loginForm}
          name="login"
          layout="vertical"
          size="large"
          initialValues={{ remember: true }}
          onFinish={handleLogin}
          autoComplete="off"
        >
          <Form.Item
            label="用户名"
            name="username"
            rules={[
              { required: true, message: '请输入用户名' },
              { whitespace: true, message: '用户名不能为空' },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="请输入用户名" />
          </Form.Item>
          <Form.Item
            label="密码"
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" />
          </Form.Item>
          <Form.Item name="remember" valuePropName="checked" className="auth-remember">
            <Checkbox>记住我（保持登录状态）</Checkbox>
          </Form.Item>
          <Form.Item className="auth-submit-item">
            <Button type="primary" htmlType="submit" block>
              登录
            </Button>
          </Form.Item>
        </Form>
      ),
    },
    {
      key: 'register',
      label: '注册',
      children: (
        <Form
          form={registerForm}
          name="register"
          layout="vertical"
          size="large"
          onFinish={handleRegister}
          autoComplete="off"
        >
          <Form.Item
            label="用户名"
            name="username"
            rules={[
              { required: true, message: '请输入用户名' },
              {
                pattern: /^[a-zA-Z0-9_]{3,16}$/,
                message: '用户名为 3-16 位字母、数字或下划线',
              },
              {
                validator: (_, value) => {
                  if (value && users.some((item) => item.username === value.trim())) {
                    return Promise.reject(new Error('该用户名已被注册，请换一个'))
                  }
                  return Promise.resolve()
                },
              },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="3-16 位字母、数字或下划线" />
          </Form.Item>
          <Form.Item
            label="昵称"
            name="nickname"
            rules={[
              { required: true, message: '请输入昵称' },
              { whitespace: true, message: '昵称不能为空' },
              { max: 12, message: '昵称最多 12 个字符' },
            ]}
          >
            <Input prefix={<SmileOutlined />} placeholder="展示在博客中的昵称" />
          </Form.Item>
          <Form.Item
            label="邮箱"
            name="email"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '邮箱格式不正确' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="name@example.com" />
          </Form.Item>
          <Form.Item
            label="密码"
            name="password"
            rules={[
              { required: true, message: '请输入密码' },
              {
                pattern: /^(?=.*[A-Za-z])(?=.*\d)\S{6,20}$/,
                message: '密码为 6-20 位，且需同时包含字母和数字',
              },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="6-20 位，包含字母和数字" />
          </Form.Item>
          <Form.Item
            label="确认密码"
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: '请再次输入密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'))
                },
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="请再次输入密码" />
          </Form.Item>
          <Form.Item className="auth-submit-item">
            <Button type="primary" htmlType="submit" block>
              注册并登录
            </Button>
          </Form.Item>
        </Form>
      ),
    },
  ]

  return (
    <div className="auth-page">
      <Card className="auth-card">
        <Title level={3} className="auth-title">
          欢迎来到我的博客
        </Title>
        <Paragraph type="secondary" className="auth-subtitle">
          登录后可以发布文章、管理归档与个人资料
        </Paragraph>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          centered
          items={tabItems}
        />
        <div className="auth-demo">
          <Divider plain className="auth-demo-divider">
            演示账号
          </Divider>
          <div className="auth-demo-item">
            <Text>
              管理员：<Text code>admin</Text> / <Text code>admin123</Text>
            </Text>
            <Button type="link" size="small" onClick={() => fillDemo('admin', 'admin123')}>
              一键填入
            </Button>
          </div>
          <div className="auth-demo-item">
            <Text>
              普通用户：<Text code>pigStar</Text> / <Text code>123456</Text>
            </Text>
            <Button type="link" size="small" onClick={() => fillDemo('pigStar', '123456')}>
              一键填入
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default Auth
