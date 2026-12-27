import { App, Button, Card, Result, Space, Spin, Typography } from 'antd'
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import PostEditorForm from '../../components/PostEditorForm'
import { useAuth } from '../../context/AuthContext'
import { usePosts } from '../../context/PostsContext'
import { canManagePost } from '../../utils/postPermissions'
import './index.css'

const { Title, Paragraph } = Typography

// 文章编辑页：仅文章作者或管理员可以进入，保存后自动在文末记录修改信息
function EditPost() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { message } = App.useApp()
  const { getPostById, updatePost, loading } = usePosts()
  const post = getPostById(id)

  if (loading && !post) {
    return <Spin size="large" style={{ display: 'block', margin: '120px auto' }} />
  }

  if (!post) {
    return (
      <Result
        status="404"
        title="文章不存在"
        subTitle="这篇文章可能已被撤回，或者链接有误。"
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            返回首页
          </Button>
        }
      />
    )
  }

  if (!user) {
    return (
      <Result
        status="403"
        title="请先登录"
        subTitle="登录后才可以编辑文章。"
        extra={
          <Space>
            <Button
              type="primary"
              onClick={() => navigate('/auth', { state: { from: `/posts/${id}/edit` } })}
            >
              去登录
            </Button>
            <Button onClick={() => navigate(`/posts/${id}`)}>返回文章</Button>
          </Space>
        }
      />
    )
  }

  if (!canManagePost(post, user)) {
    return (
      <Result
        status="403"
        title="无权修改"
        subTitle="只有文章作者或管理员可以修改这篇文章。"
        extra={
          <Space>
            <Button type="primary" onClick={() => navigate(`/posts/${id}`)}>
              返回文章
            </Button>
            <Button onClick={() => navigate('/')}>返回首页</Button>
          </Space>
        }
      />
    )
  }

  const initialValues = {
    title: post.title,
    category: post.category || '其他',
    tags: post.tags ?? [],
    summary: post.summary ?? '',
    content: post.content ?? '',
    images: post.images ?? [],
  }

  const handleFinish = async (values) => {
    const result = await updatePost(post.id, {
      title: values.title.trim(),
      category: values.category || '其他',
      tags: values.tags ?? [],
      summary: (values.summary ?? '').trim(),
      content: (values.content ?? '').trim(),
      images: values.images ?? [],
    })
    if (!result.success) {
      message.error(result.message)
      return
    }
    message.success('文章已保存，修改记录已添加到文末')
    navigate(`/posts/${post.id}`)
  }

  return (
    <div className="edit-post-page">
      <Button
        type="link"
        icon={<ArrowLeftOutlined />}
        className="edit-post-back"
        onClick={() => navigate(`/posts/${post.id}`)}
      >
        返回文章
      </Button>

      <Card className="edit-post-card">
        <Title level={3} className="edit-post-title">
          编辑文章
        </Title>
        <Paragraph type="secondary" className="edit-post-desc">
          修改保存后，文章末尾会自动记录修改人和修改时间；也可以继续添加或移除正文图片。
        </Paragraph>

        <PostEditorForm
          key={post.id}
          initialValues={initialValues}
          onSubmit={handleFinish}
          onCancel={() => navigate(`/posts/${post.id}`)}
          submitText="保存修改"
          submitIcon={<SaveOutlined />}
          contentRows={14}
        />
      </Card>
    </div>
  )
}

export default EditPost
