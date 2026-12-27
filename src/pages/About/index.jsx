import { useState } from 'react'
import {
  App,
  Avatar,
  Button,
  Card,
  Col,
  Descriptions,
  Form,
  Input,
  Modal,
  Row,
  Space,
  Tag,
  Typography,
} from 'antd'
import { EditOutlined, GithubOutlined, MailOutlined } from '@ant-design/icons'
import { defaultAboutInfoTemplate } from '../../api/mockData'
import AvatarUploader from '../../components/AvatarUploader'
import { useAuth } from '../../context/AuthContext'
import './index.css'

const { Title, Paragraph, Text } = Typography
const { TextArea } = Input

// 头像表单值既可以是图片 URL，也可以是上传后生成的 Data URL
function validateAvatar(_, value) {
  if (!value || value.startsWith('data:image/')) return Promise.resolve()
  try {
    new URL(value)
    return Promise.resolve()
  } catch {
    return Promise.reject(new Error('请输入有效的头像图片地址，或直接上传图片'))
  }
}

// “我的”页面：登录后展示并编辑当前用户资料，未登录访问由 ProtectedRoute 拦截
function About() {
  const { user, updateUser } = useAuth()
  const { message } = App.useApp()
  const [editing, setEditing] = useState(false)
  const [form] = Form.useForm()

  if (!user) return null

  const info = {
    ...defaultAboutInfoTemplate,
    ...user,
    name: user.name || user.nickname || user.username,
  }

  const openEdit = () => {
    form.setFieldsValue({
      name: info.name,
      email: info.email,
      avatar: info.avatar,
      intro: info.intro,
      details: info.details,
      techStack: info.techStack,
      interests: info.interests,
      github: info.github,
      linkedin: info.linkedin,
      personalHomepage: info.personalHomepage,
    })
    setEditing(true)
  }

  const handleSave = async () => {
    let values
    try {
      values = await form.validateFields()
    } catch {
      return
    }
    const textOr = (value, fallback) => value?.trim() || fallback
    const result = updateUser({
      name: values.name.trim(),
      nickname: values.name.trim(),
      email: values.email.trim(),
      avatar: textOr(values.avatar, defaultAboutInfoTemplate.avatar),
      intro: textOr(values.intro, defaultAboutInfoTemplate.intro),
      details: textOr(values.details, defaultAboutInfoTemplate.details),
      techStack: textOr(values.techStack, defaultAboutInfoTemplate.techStack),
      interests: textOr(values.interests, defaultAboutInfoTemplate.interests),
      github: textOr(values.github, defaultAboutInfoTemplate.github),
      linkedin: textOr(values.linkedin, defaultAboutInfoTemplate.linkedin),
      personalHomepage: textOr(
        values.personalHomepage,
        defaultAboutInfoTemplate.personalHomepage,
      ),
    })
    if (!result.success) {
      message.error(result.message)
      return
    }
    message.success('个人资料已保存')
    setEditing(false)
  }

  return (
    <div className="about-page">
      <Card className="about-card">
        <div className="about-toolbar">
          <Tag color={user.role === 'admin' ? 'gold' : 'blue'}>
            {user.role === 'admin' ? '管理员' : '普通用户'}
          </Tag>
          <Text type="secondary">@{user.username}</Text>
          <Button
            type="primary"
            icon={<EditOutlined />}
            className="about-edit-btn"
            onClick={openEdit}
          >
            编辑资料
          </Button>
        </div>

        <div className="about-header">
          <Avatar size={88} src={info.avatar} className="about-avatar">
            {info.name.slice(0, 1)}
          </Avatar>
          <div className="about-basic">
            <Title level={2} className="about-name">
              {info.name}
            </Title>
            <Paragraph type="secondary" className="about-intro">
              {info.intro}
            </Paragraph>
            <Space size={8} wrap>
              <Tag color="blue">前端学习者</Tag>
              <Tag color="purple">生活记录者</Tag>
            </Space>
          </div>
        </div>

        <Paragraph className="about-details">{info.details}</Paragraph>

        <Descriptions column={1} className="about-descriptions" bordered>
          <Descriptions.Item label="邮箱">
            <Space size={6}>
              <MailOutlined />
              {info.email}
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label="技术栈">{info.techStack}</Descriptions.Item>
          <Descriptions.Item label="兴趣爱好">{info.interests}</Descriptions.Item>
          <Descriptions.Item label="GitHub">
            <Space size={6}>
              <GithubOutlined />
              <Text type="secondary">{info.github}</Text>
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label="LinkedIn">
            <Text type="secondary">{info.linkedin}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="个人主页">
            <Text type="secondary">{info.personalHomepage}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="加入时间">
            <Text type="secondary">{user.createdAt || '暂无'}</Text>
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Modal
        title="编辑个人资料"
        open={editing}
        forceRender
        width={680}
        okText="保存资料"
        cancelText="取消"
        onOk={handleSave}
        onCancel={() => setEditing(false)}
      >
        <Form form={form} layout="vertical" autoComplete="off">
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="昵称"
                name="name"
                rules={[
                  { required: true, whitespace: true, message: '请输入昵称' },
                  { max: 20, message: '昵称不能超过 20 个字符' },
                ]}
              >
                <Input placeholder="展示在博客中的昵称" maxLength={20} showCount />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                label="邮箱"
                name="email"
                rules={[
                  { required: true, message: '请输入邮箱' },
                  { type: 'email', message: '邮箱格式不正确' },
                ]}
              >
                <Input placeholder="name@example.com" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="头像" name="avatar" rules={[{ validator: validateAvatar }]}>
            <AvatarUploader fallback={defaultAboutInfoTemplate.avatar} />
          </Form.Item>

          <Form.Item
            label="个人简介"
            name="intro"
            rules={[{ max: 100, message: '个人简介不能超过 100 个字符' }]}
          >
            <TextArea rows={2} maxLength={100} showCount placeholder="一句话介绍自己" />
          </Form.Item>

          <Form.Item
            label="详细介绍"
            name="details"
            rules={[{ max: 300, message: '详细介绍不能超过 300 个字符' }]}
          >
            <TextArea
              rows={3}
              maxLength={300}
              showCount
              placeholder="介绍一下你的学习和生活"
            />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item label="技术栈" name="techStack">
                <Input placeholder="如：React / JavaScript" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item label="兴趣爱好" name="interests">
                <Input placeholder="如：阅读、骑行、摄影" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item label="GitHub" name="github">
                <Input placeholder="GitHub 地址" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item label="LinkedIn" name="linkedin">
                <Input placeholder="LinkedIn 地址" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="个人主页" name="personalHomepage">
            <Input placeholder="个人主页地址" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default About
