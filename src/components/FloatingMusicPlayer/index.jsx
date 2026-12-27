import { Button } from 'antd'
import {
  CaretRightOutlined,
  CloseOutlined,
  PauseOutlined,
  SoundOutlined,
  StepForwardOutlined,
} from '@ant-design/icons'
import { useMusic } from '../../context/MusicContext'
import './index.css'

function FloatingMusicPlayer() {
  const { track, tracks, isPlaying, hasStarted, activeLineIndex, toggle, next, dismiss } =
    useMusic()

  if (!track || !hasStarted) return null

  const activeLyric = activeLineIndex >= 0 ? track.lyrics[activeLineIndex]?.text : ''

  return (
    <aside className="floating-music" aria-label="悬浮音乐盒">
      <Button
        type="text"
        size="small"
        shape="circle"
        className="floating-music-close"
        icon={<CloseOutlined />}
        aria-label="关闭悬浮音乐盒"
        title="关闭悬浮音乐盒"
        onClick={dismiss}
      />

      <div className={`floating-music-disc${isPlaying ? ' is-playing' : ''}`}>
        <SoundOutlined />
      </div>

      <div className="floating-music-info">
        <div className="floating-music-title" title={track.name}>
          {track.name}
        </div>
        <div className="floating-music-artist" title={track.artist}>
          {track.artist}
        </div>
        {activeLyric && (
          <div className="floating-music-lyric" title={activeLyric}>
            {activeLyric}
          </div>
        )}
      </div>

      <div className="floating-music-actions">
        <Button
          type="text"
          size="small"
          shape="circle"
          className="floating-music-next"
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
          className="floating-music-toggle"
          icon={isPlaying ? <PauseOutlined /> : <CaretRightOutlined />}
          aria-label={isPlaying ? '暂停音乐' : '播放音乐'}
          title={isPlaying ? '暂停音乐' : '播放音乐'}
          onClick={toggle}
        />
      </div>
    </aside>
  )
}

export default FloatingMusicPlayer
