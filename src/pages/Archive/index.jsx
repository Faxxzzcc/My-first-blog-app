import { useMemo } from 'react'
import { Card, Col, Empty, Row, Statistic, Timeline, Typography } from 'antd'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ArchiveItem from '../../components/ArchiveItem'
import { usePosts } from '../../context/PostsContext'
import { stripImageTokens } from '../../utils/postImages'
import './index.css'

const { Title, Paragraph, Text } = Typography

// 文章归档页：按“年 / 月”时间线展示，并提供归档统计与月度发文图表
function Archive() {
  const { posts } = usePosts()

  // 按年份归档，每个年份下再按月份倒序分组
  const yearGroups = useMemo(() => {
    const sorted = [...posts].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    )
    const yearMap = new Map()
    sorted.forEach((post) => {
      const year = post.date.slice(0, 4)
      const monthKey = post.date.slice(0, 7)
      if (!yearMap.has(year)) yearMap.set(year, new Map())
      const monthMap = yearMap.get(year)
      if (!monthMap.has(monthKey)) monthMap.set(monthKey, [])
      monthMap.get(monthKey).push(post)
    })
    return Array.from(yearMap, ([year, monthMap]) => ({
      year,
      count: Array.from(monthMap.values()).reduce((sum, list) => sum + list.length, 0),
      months: Array.from(monthMap, ([key, monthPosts]) => ({
        key,
        label: `${Number(key.slice(5, 7))} 月`,
        posts: monthPosts,
      })),
    }))
  }, [posts])

  // 归档统计：总数 / 覆盖月份 / 标签数 / 总字数
  const stats = useMemo(() => {
    const months = new Set()
    const tags = new Set()
    let words = 0
    posts.forEach((post) => {
      months.add(post.date.slice(0, 7))
      post.tags?.forEach((tag) => tags.add(tag))
      words += stripImageTokens(post.content || '').replace(/\s/g, '').length
    })
    return { total: posts.length, months: months.size, tags: tags.size, words }
  }, [posts])

  // 月度发文数量（按时间升序，便于图表展示趋势）
  const chartData = useMemo(() => {
    const monthMap = new Map()
    posts.forEach((post) => {
      const key = post.date.slice(0, 7)
      monthMap.set(key, (monthMap.get(key) || 0) + 1)
    })
    return Array.from(monthMap, ([key, count]) => ({
      month: key,
      label: `${key.slice(2, 4)}/${key.slice(5, 7)}`,
      count,
    })).sort((a, b) => a.month.localeCompare(b.month))
  }, [posts])

  return (
    <div className="archive-page">
      <div className="archive-header">
        <Title level={2} className="archive-title">
          文章归档
        </Title>
        <Paragraph type="secondary" className="archive-desc">
          目前共收录 <Text strong>{posts.length}</Text> 篇文章，按发布时间倒序排列。
        </Paragraph>
      </div>

      <Row gutter={[16, 16]} className="archive-stats">
        <Col xs={12} md={6}>
          <Card className="archive-stat-card">
            <Statistic title="文章总数" value={stats.total} suffix="篇" />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="archive-stat-card">
            <Statistic title="归档月份" value={stats.months} suffix="个" />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="archive-stat-card">
            <Statistic title="标签数量" value={stats.tags} suffix="个" />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className="archive-stat-card">
            <Statistic title="内容总字数" value={stats.words} suffix="字" />
          </Card>
        </Col>
      </Row>

      {chartData.length > 0 && (
        <Card title="月度发文统计" className="archive-chart-card">
          <div className="archive-chart">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={chartData}
                margin={{ top: 12, right: 16, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef0f4" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(59, 130, 246, 0.06)' }}
                  formatter={(value) => [`${value} 篇`, '文章数']}
                />
                <Bar
                  dataKey="count"
                  name="文章数"
                  fill="#3b82f6"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {yearGroups.length > 0 ? (
        <div className="archive-years">
          {yearGroups.map((group) => (
            <Card
              key={group.year}
              className="archive-year-card"
              title={`${group.year} 年`}
              extra={<Text type="secondary">{group.count} 篇</Text>}
            >
              <Timeline
                items={group.months.map((month) => ({
                  key: month.key,
                  color: 'blue',
                  content: (
                    <div className="archive-month">
                      <div className="archive-month-header">
                        <Text strong className="archive-month-label">
                          {month.label}
                        </Text>
                        <Text type="secondary" className="archive-month-count">
                          {month.posts.length} 篇
                        </Text>
                      </div>
                      <div className="archive-month-list">
                        {month.posts.map((post) => (
                          <ArchiveItem key={post.id} post={post} />
                        ))}
                      </div>
                    </div>
                  ),
                }))}
              />
            </Card>
          ))}
        </div>
      ) : (
        <Empty description="暂无归档文章" />
      )}
    </div>
  )
}

export default Archive
