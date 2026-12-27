import { useState } from 'react'
import {
  Avatar,
  Carousel,
  Card,
  Col,
  Empty,
  Input,
  Pagination,
  Row,
  Typography,
} from 'antd'
import { ArrowRightOutlined, SearchOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'
import Footer from '../../components/Footer'
import HoverVideoCard from '../../components/HoverVideoCard'
import MusicBox from '../../components/MusicBox'
import PostCard from '../../components/PostCard'
import { usePosts } from '../../context/PostsContext'
import './index.css'

const { Title, Paragraph } = Typography
const PAGE_SIZE = 4

const carouselImages = import.meta.glob(
  '../../assets/carousel/*.{png,jpg,jpeg,webp,gif,svg,PNG,JPG,JPEG,WEBP,GIF,SVG}',
  { eager: true, import: 'default' },
)

const bannerSlides = Object.entries(carouselImages)
  .sort(([a], [b]) => a.localeCompare(b, 'zh-CN', { numeric: true }))
  .map(([path, src]) => {
    const filename = path.split('/').pop() ?? ''
    const alt = filename.replace(/\.[^.]+$/, '')
    return { src, alt }
  })

function Home() {
  const { posts } = usePosts()
  const [searchKeyword, setSearchKeyword] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const keyword = searchKeyword.trim().toLowerCase()
  const filteredPosts = keyword
    ? posts.filter((post) =>
        [
          post.title,
          post.author,
          post.summary,
          post.content,
          post.category,
          ...(Array.isArray(post.tags) ? post.tags : []),
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(keyword)),
      )
    : posts
  const pageCount = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE))
  const activePage = Math.min(currentPage, pageCount)
  const pagePosts = filteredPosts.slice(
    (activePage - 1) * PAGE_SIZE,
    activePage * PAGE_SIZE,
  )

  const handleSearchChange = (event) => {
    setSearchKeyword(event.target.value)
    setCurrentPage(1)
  }

  return (
    <div className="home-page">
      <div className="home-layout">
        <section className="home-banner">
          <div className="hero-carousel-bg">
            <Carousel
              autoplay
              autoplaySpeed={4000}
              speed={900}
              effect="fade"
              arrows
            >
              {bannerSlides.map((slide) => (
                <div key={slide.src} className="hero-bg-slide">
                  <img
                    src={slide.src}
                    alt={slide.alt}
                    className="hero-bg-img"
                  />
                </div>
              ))}
            </Carousel>
          </div>

          <Title level={1} className="home-banner-title">
            114514，1919810
          </Title>
        </section>

        <aside className="home-sidebar">
          <Footer embedded />
          <Card className="home-empty-card home-intro-card">
            <div className="home-intro">
              <Avatar
                size={56}
                src="/logo.png"
                alt="Faxx"
                className="home-intro-avatar"
              />
              <div className="home-intro-copy">
                <span className="home-intro-title">个人介绍</span>
                <p className="home-intro-text">欢迎来到Faxx的博客</p>
              </div>
            </div>
          </Card>
          <div className="home-sidebar-sticky">
            <MusicBox />
            <HoverVideoCard />
          </div>
        </aside>

        <div className="home-articles">
          <div className="section-header">
            <div>
              <Title level={3} className="section-title">
                最新文章
              </Title>
              <Paragraph type="secondary" className="section-desc">
                最近写下的内容，点击卡片即可阅读全文
              </Paragraph>
            </div>
            <Link to="/archive" className="section-more">
              查看归档 <ArrowRightOutlined />
            </Link>
          </div>

          <div className="home-article-toolbar">
            <Input
              allowClear
              size="large"
              prefix={<SearchOutlined />}
              placeholder="搜索文章标题、作者、标签或正文"
              aria-label="搜索文章"
              value={searchKeyword}
              onChange={handleSearchChange}
              className="home-article-search"
            />
          </div>

          {pagePosts.length > 0 ? (
            <>
              <Row gutter={[20, 20]}>
                {pagePosts.map((post) => (
                  <Col key={post.id} xs={24} md={12}>
                    <PostCard post={post} />
                  </Col>
                ))}
              </Row>
              {filteredPosts.length > PAGE_SIZE && (
                <div className="home-article-pagination">
                  <Pagination
                    current={activePage}
                    pageSize={PAGE_SIZE}
                    total={filteredPosts.length}
                    showSizeChanger={false}
                    hideOnSinglePage
                    showTotal={(total) => `共 ${total} 篇`}
                    onChange={setCurrentPage}
                  />
                </div>
              )}
            </>
          ) : (
            <Empty
              description={
                keyword
                  ? '没有找到匹配的文章，试试其他关键词'
                  : '还没有文章，去写下第一篇吧'
              }
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default Home
