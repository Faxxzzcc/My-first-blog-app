import {
  App,
  Button,
  Card,
  Divider,
  Image,
  Popconfirm,
  Result,
  Space,
  Spin,
  Tag,
  Typography,
} from 'antd'
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  DeleteOutlined,
  EditOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { usePosts } from '../../context/PostsContext'
import { canManagePost } from '../../utils/postPermissions'
import { splitContentByImages } from '../../utils/postImages'
import './index.css'

const { Title, Paragraph, Text } = Typography

// 文章详情页：根据路由参数 id 展示对应文章
function PostDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { message } = App.useApp()
  const { getPostById, withdrawPost, loading } = usePosts()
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

  const contentBlocks = splitContentByImages(post.content)
  const imageMap = new Map((post.images ?? []).map((image) => [image.id, image]))
  const canManage = canManagePost(post, user)

  const handleWithdraw = async () => {
    const result = await withdrawPost(post.id)
    if (!result.success) {
      message.error(result.message)
      return
    }
    message.success(result.message)
    navigate('/')
  }

  return (
    <div className="post-detail-page">
      <Button
        type="link"
        icon={<ArrowLeftOutlined />}
        className="post-detail-back"
        onClick={() => navigate(-1)}
      >
        返回
      </Button>

      <Card className="post-detail-card">
        <div className="post-detail-tags">
          {post.category && <Tag color="purple">{post.category}</Tag>}
          {post.tags?.map((tag) => (
            <Tag key={tag} color="blue">
              {tag}
            </Tag>
          ))}
        </div>

        <Title level={2} className="post-detail-title">
          {post.title}
        </Title>

        <Space size={8} className="post-detail-meta">
          <UserOutlined />
          <Text type="secondary">{post.author}</Text>
          <span className="meta-divider">·</span>
          <CalendarOutlined />
          <Text type="secondary">{post.date}</Text>
        </Space>

        {canManage && (
          <>
            <Divider className="post-detail-action-divider" />
            <Space wrap className="post-detail-actions">
              <Button
                type="primary"
                icon={<EditOutlined />}
                onClick={() => navigate(`/posts/${post.id}/edit`)}
              >
                编辑文章
              </Button>
              <Popconfirm
                title="确认撤回这篇文章？"
                description="撤回后文章将从首页、归档和详情页移除，且无法恢复。"
                okText="撤回"
                cancelText="取消"
                okButtonProps={{ danger: true }}
                onConfirm={handleWithdraw}
              >
                <Button danger icon={<DeleteOutlined />}>
                  撤回文章
                </Button>
              </Popconfirm>
            </Space>
          </>
        )}

        <Divider />

        <div className="post-detail-content">
          {contentBlocks.map((block, blockIndex) => {
            if (block.type === 'image') {
              const image = imageMap.get(block.id)
              if (!image) {
                return (
                  <Paragraph key={`missing-image-${blockIndex}`} type="secondary">
                    图片已失效或不存在
                  </Paragraph>
                )
              }
              return (
                <div className="post-detail-image-wrap" key={`image-${block.id}-${blockIndex}`}>
                  <Image
                    alt={image.name || '文章图片'}
                    className="post-detail-image"
                    src={image.src}
                    width="100%"
                  />
                </div>
              )
            }

            return block.value
              .split(/\n{2,}/)
              .map((paragraph) => paragraph.trim())
              .filter(Boolean)
              .map((paragraph, index) => (
                <Paragraph key={`text-${blockIndex}-${index}`}>{paragraph}</Paragraph>
              ))
          })}

          {post.modifyRecords?.length > 0 && (
            <>
              <Divider className="post-detail-modify-divider" />
              <div className="post-detail-modify-records">
                {post.modifyRecords.map((record, index) => (
                  <Text
                    key={`${record.time}-${index}`}
                    type="secondary"
                    className="post-detail-modify-record"
                  >
                    {record.user} 于 {record.time} 修改
                  </Text>
                ))}
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  )
}

export default PostDetail
