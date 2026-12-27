import { Layout } from 'antd'
import { Link } from 'react-router-dom'
import './index.css'

function Footer({ embedded = false }) {
  const content = (
    <div className="footer-inner">
      <nav className="footer-nav" aria-label="页脚导航">
        <Link to="/">首页</Link>
        <Link to="/archive">归档</Link>
        <Link to="/write">写文章</Link>
        <Link to="/about">关于我</Link>
      </nav>
    </div>
  )

  if (embedded) {
    return <div className="blog-footer blog-footer-embedded">{content}</div>
  }

  return <Layout.Footer className="blog-footer">{content}</Layout.Footer>
}

export default Footer
