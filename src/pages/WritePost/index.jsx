import { App, Card, Typography } from 'antd'
import { EditOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import PostEditorForm from '../../components/PostEditorForm'
import { useAuth } from '../../context/AuthContext'
import { usePosts } from '../../context/PostsContext'
import './index.css'

const { Title, Paragraph } = Typography

// 写文章页面：登录用户通过表单发布新文章，支持分类、多标签和插入图片
function WritePost() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { message } = App.useApp()
  const { createPost } = usePosts()

  const handleFinish = async (values) => {
    const result = await createPost(values)
    if (!result.success) {
      message.error(result.message)
      return
    }
    message.success(result.message)
    navigate(`/posts/${result.post.id}`)
  }

  return (
    <div className="write-post-page">
      <Card className="write-post-card">
        <Title level={3} className="write-post-title">
          <EditOutlined /> 写文章
        </Title>
        <Paragraph type="secondary" className="write-post-desc">
          以 {user?.nickname || user?.username} 的身份发布文章，支持选择分类、添加多个标签和插入图片。
        </Paragraph>

        <PostEditorForm
          onSubmit={handleFinish}
          onCancel={() => navigate('/')}
          submitText="发布文章"
        />
      </Card>
    </div>
  )
}

export default WritePost
