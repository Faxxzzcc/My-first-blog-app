import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { App } from 'antd'

const AUDIO_MODULES = import.meta.glob(
  '../assets/music/*.{mp3,wav,ogg,m4a,aac,flac,opus,MP3,WAV,OGG,M4A,AAC,FLAC,OPUS}',
  { eager: true, import: 'default' },
)

const LYRICS_MODULES = import.meta.glob(
  '../assets/music/*.{lrc,txt,LRC,TXT}',
  { eager: true, query: '?raw', import: 'default' },
)

const getFileStem = (path) => {
  const file = path.split('/').pop() ?? path
  return file.replace(/\.[^.]+$/, '')
}

const normalizeStem = (path) => getFileStem(path).replace(/^\d+[-_.\s]+/, '')

const parseFileName = (path) => {
  const name = normalizeStem(path)
  const match = name.match(/^(.+?)\s+[-–—]\s+(.+)$/)
  if (match) {
    return { artist: match[1].trim(), name: match[2].trim() }
  }
  return { name, artist: '未知演唱者' }
}

const LYRIC_TIMESTAMP = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g

const isCreditLine = (text) =>
  /^(?:作词|作詞|作曲|编曲|編曲|作[/／]编曲|作[/／]編曲)\s*[:：]/.test(text)

const parseTimestamp = (minutes, seconds, fraction) =>
  Number(minutes) * 60 + Number(seconds) + (fraction ? Number(`0.${fraction}`) : 0)

const parseLyrics = (raw) => {
  const meta = {}
  const lines = []

  String(raw)
    .split(/\r?\n/)
    .forEach((rawLine) => {
      const line = rawLine.trim()
      if (!line) return

      const metaMatch = line.match(/^\[(ti|ar|al):(.+)\]$/i)
      if (metaMatch) {
        meta[metaMatch[1].toLowerCase()] = metaMatch[2].trim()
        return
      }

      if (/^\[[a-z]+:.*\]$/i.test(line)) return

      const times = []
      const text = line
        .replace(LYRIC_TIMESTAMP, (match, minutes, seconds, fraction) => {
          times.push(parseTimestamp(minutes, seconds, fraction))
          return ''
        })
        .replace(/^(?:YK|RN|Y&R)\s*[:：]\s*/i, '')
        .trim()

      if (!text || text === '...' || text === '……' || isCreditLine(text)) return

      lines.push({
        time: times.length > 0 ? Math.min(...times) : null,
        text,
      })
    })

  return {
    title: meta.ti,
    artist: meta.ar,
    lines,
    synced: lines.some((line) => line.time !== null),
  }
}

const LYRICS_BY_KEY = new Map(
  Object.entries(LYRICS_MODULES).map(([path, raw]) => [normalizeStem(path), parseLyrics(raw)]),
)

const TRACKS = Object.entries(AUDIO_MODULES)
  .map(([path, src]) => {
    const parsed = parseFileName(path)
    const lyrics = LYRICS_BY_KEY.get(normalizeStem(path))
    return {
      file: path.split('/').pop() ?? path,
      name: lyrics?.title?.trim() || parsed.name,
      artist: lyrics?.artist?.trim() || parsed.artist,
      lyrics: lyrics?.lines ?? [],
      synced: lyrics?.synced ?? false,
      src,
    }
  })
  .sort((a, b) => a.file.localeCompare(b.file, 'zh-CN', { numeric: true }))

const MusicContext = createContext(null)

export function MusicProvider({ children }) {
  const { message } = App.useApp()
  const audioRef = useRef(null)
  const shouldPlayOnTrackChangeRef = useRef(false)
  const [trackIndex, setTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)

  const currentIndex = TRACKS.length > 0 ? trackIndex % TRACKS.length : 0
  const track = TRACKS[currentIndex] ?? null
  const activeLineIndex =
    track?.lyrics.reduce(
      (active, line, index) =>
        line.time !== null && line.time <= currentTime + 0.05 ? index : active,
      -1,
    ) ?? -1

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !track) return

    audio.src = track.src
    audio.load()

    if (!shouldPlayOnTrackChangeRef.current) return
    shouldPlayOnTrackChangeRef.current = false
    audio
      .play()
      .then(() => {
        setIsPlaying(true)
        setHasStarted(true)
      })
      .catch(() => {
        setIsPlaying(false)
        message.error('音频播放失败，请检查音频文件或格式')
      })
  }, [track, message])

  useEffect(
    () => () => {
      audioRef.current?.pause()
    },
    [],
  )

  const toggle = async () => {
    const audio = audioRef.current
    if (!audio || !track) return

    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
      return
    }

    try {
      await audio.play()
      setIsPlaying(true)
      setHasStarted(true)
    } catch {
      setIsPlaying(false)
      message.error('音频播放失败，请检查音频文件或格式')
    }
  }

  const next = () => {
    if (TRACKS.length < 2) return
    const audio = audioRef.current
    shouldPlayOnTrackChangeRef.current = isPlaying || Boolean(audio && !audio.paused)
    setCurrentTime(0)
    setTrackIndex((currentIndex + 1) % TRACKS.length)
  }

  const dismiss = () => {
    audioRef.current?.pause()
    setIsPlaying(false)
    setHasStarted(false)
  }

  return (
    <MusicContext.Provider
      value={{
        track,
        tracks: TRACKS,
        isPlaying,
        hasStarted,
        currentTime,
        activeLineIndex,
        toggle,
        next,
        dismiss,
      }}
    >
      {children}
      {track && (
        <audio
          ref={audioRef}
          className="music-box-audio"
          loop
          preload="metadata"
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        />
      )}
    </MusicContext.Provider>
  )
}

export function useMusic() {
  const context = useContext(MusicContext)
  if (!context) {
    throw new Error('useMusic 必须在 MusicProvider 内使用')
  }
  return context
}
