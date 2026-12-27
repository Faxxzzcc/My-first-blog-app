import { Card, Space, Tag, Typography } from 'antd'
import { CalendarOutlined, FileImageOutlined, UserOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'
import './index.css'

const { Title, Paragraph, Text } = Typography

// 文章卡片：展示文章图片、标题、摘要、作者、日期和标签，点击整张卡片进入文章详情
function PostCard({ post }) {
  const { id, title, author, date, category, tags = [], summary } = post
  const coverSrc = post.images?.[0]?.src || post.cover

  const cover = coverSrc ? (
    <div className="post-card-cover">
      <img alt={title} loading="lazy" src={coverSrc} />
    </div>
  ) : (
    <div className="post-card-cover post-card-cover-placeholder" aria-hidden="true">
      <FileImageOutlined />
    </div>
  )

  return (
    <Link to={`/posts/${id}`} className="post-card-link" aria-label={`阅读文章：${title}`}>
      <Card className="post-card" cover={cover} hoverable>
        <Space size={4} className="post-card-meta">
          <UserOutlined />
          <Text type="secondary">{author}</Text>
          <span className="meta-divider">·</span>
          <CalendarOutlined />
          <Text type="secondary">{date}</Text>
        </Space>

        <Title level={4} className="post-card-title">
          {title}
        </Title>

        <Paragraph
          type="secondary"
          className="post-card-summary"
          ellipsis={{ rows: 3, expandable: false }}
        >
          {summary}
        </Paragraph>

        <div className="post-card-tags">
          {category && <Tag color="purple">{category}</Tag>}
          {tags.map((tag) => (
            <Tag key={tag} color="blue">
              {tag}
            </Tag>
          ))}
        </div>
      </Card>
    </Link>
  )
}

export default PostCard