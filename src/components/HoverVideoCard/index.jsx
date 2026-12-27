import { useEffect, useRef } from 'react'
import { Card } from 'antd'
import hoverVideo from '../../assets/video/video.mp4'
import hoverAudio from '../../assets/video/audio.mp3'
import './index.css'

// 首页左侧视频卡片：鼠标移入时直接播放画面和配乐，移出时暂停并回到开头
function HoverVideoCard() {
  const videoRef = useRef(null)
  const audioRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    const audio = audioRef.current

    return () => {
      video?.pause()
      audio?.pause()
    }
  }, [])

  const handlePlay = () => {
    const video = videoRef.current
    const audio = audioRef.current

    if (video) {
      video.play().catch(() => {})
    }
    if (audio) {
      audio.play().catch(() => {})
    }
  }

  const handleStop = () => {
    const video = videoRef.current
    const audio = audioRef.current

    if (video) {
      video.pause()
      try {
        video.currentTime = 0
      } catch {
        // 元数据尚未加载时允许忽略
      }
    }
    if (audio) {
      audio.pause()
      try {
        audio.currentTime = 0
      } catch {
        // 元数据尚未加载时允许忽略
      }
    }
  }

  return (
    <Card
      className="home-empty-card home-video-card"
      onPointerEnter={handlePlay}
      onPointerDown={handlePlay}
      onPointerLeave={handleStop}
    >
      <video
        ref={videoRef}
        className="home-video"
        src={hoverVideo}
        muted
        loop
        playsInline
        preload="auto"
        aria-label="悬停播放的视频"
        tabIndex={-1}
      />
      <audio ref={audioRef} className="home-video-audio" src={hoverAudio} loop preload="auto" />
    </Card>
  )
}

export default HoverVideoCard
