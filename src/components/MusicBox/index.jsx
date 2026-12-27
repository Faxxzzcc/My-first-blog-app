import { useEffect, useRef } from 'react'
import { Button, Card, Typography } from 'antd'
import {
  CaretRightOutlined,
  PauseOutlined,
  SoundOutlined,
  StepForwardOutlined,
} from '@ant-design/icons'
import { useMusic } from '../../context/MusicContext'
import './index.css'

const { Text } = Typography

// 音乐盒：自动读取 src/assets/music 目录下的音频和同名歌词文件
function MusicBox() {
  const { track, tracks, isPlaying, activeLineIndex, toggle, next } = useMusic()
  const lyricsBodyRef = useRef(null)

  useEffect(() => {
    const container = lyricsBodyRef.current
    if (!container) return

    if (activeLineIndex < 0) {
      container.scrollTop = 0
      return
    }

    const activeLine = container.querySelector('.music-box-lyric-line.is-active')
    if (!activeLine) return

    const containerRect = container.getBoundingClientRect()
    const lineRect = activeLine.getBoundingClientRect()
    const lineTop = lineRect.top - containerRect.top + container.scrollTop
    const target = lineTop - container.clientHeight / 2 + lineRect.height / 2
    container.scrollTo({ top: Math.max(0, target), behavior: 'smooth' })
  }, [activeLineIndex, track])

  return (
    <Card className="home-empty-card home-music-card">
      <div className={`music-box${isPlaying ? ' is-playing' : ''}`}>
        <div className="music-box-header">
          <div className="music-box-disc">
            <SoundOutlined />
          </div>

          <div className="music-box-info">
            <Text className="music-box-title">音乐盒</Text>
            <div className="music-box-name" title={track?.name}>
              {track?.name ?? '暂无音乐'}
            </div>
            <div className="music-box-artist">
              {track ? `演唱：${track.artist}` : '演唱：—'}
            </div>
          </div>

          <div className="music-box-actions">
            <Button
              type="text"
              size="small"
              className="music-box-next"
              icon={<StepForwardOutlined />}
              aria-label="下一首"
              title="下一首"
              disabled={tracks.length < 2}
              onClick={next}
            />
            <Button
              type="primary"
              size="small"
              shape="circle"
              className="music-box-toggle"
              icon={isPlaying ? <PauseOutlined /> : <CaretRightOutlined />}
              aria-label={isPlaying ? '暂停音乐' : '播放音乐'}
              title={isPlaying ? '暂停音乐' : '播放音乐'}
              disabled={!track}
              onClick={toggle}
            />
          </div>
        </div>

        <div className="music-box-lyrics">
          <Text className="music-box-lyrics-title">歌词</Text>
          {track?.lyrics.length ? (
            <div ref={lyricsBodyRef} className="music-box-lyrics-body" aria-label="歌词" tabIndex={0}>
              {track.lyrics.map((line, index) => {
                const active = index === activeLineIndex
                return (
                  <p
                    className={`music-box-lyric-line${active ? ' is-active' : ''}`}
                    key={`${index}-${line.text}`}
                    aria-current={active ? 'true' : undefined}
                  >
                    {line.text}
                  </p>
                )
              })}
            </div>
          ) : (
            <div className="music-box-lyrics-empty">暂无歌词</div>
          )}
        </div>
      </div>
    </Card>
  )
}

export default MusicBox
