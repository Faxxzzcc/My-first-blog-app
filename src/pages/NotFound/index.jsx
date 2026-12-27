import { Button, Result } from 'antd'
import { useNavigate } from 'react-router-dom'
import './index.css'

// 404 页面
function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="not-found-page">
      <Result
        status="404"
        title="404"
        subTitle="抱歉，你访问的页面不存在或已被移动。"
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            返回首页
          </Button>
        }
      />
    </div>
  )
}

export default NotFound
