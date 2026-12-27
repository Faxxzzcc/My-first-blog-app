import { Tag, Typography } from 'antd'
import { Link } from 'react-router-dom'
import './index.css'

const { Text } = Typography

// 归档项：展示一篇文章的日期、标题和标签
function ArchiveItem({ post }) {
  const { id, title, date, category, tags = [] } = post
  // 归档页面按年月分组，这里只截取“月-日”用于右侧日期展示
  const shortDate = date?.slice(5, 10) ?? ''

  return (
    <div className="archive-item">
      <Text type="secondary" className="archive-item-date">
        {shortDate}
      </Text>
      <div className="archive-item-body">
        <Link to={`/posts/${id}`} className="archive-item-title">
          {title}
        </Link>
        <div className="archive-item-tags">
          {category && <Tag color="purple">{category}</Tag>}
          {tags.map((tag) => (
            <Tag key={tag} variant="filled">
              {tag}
            </Tag>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ArchiveItem
