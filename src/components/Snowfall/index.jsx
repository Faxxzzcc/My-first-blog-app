import { useEffect, useRef } from 'react'
import './index.css'

const MIN_FLAKES = 42
const MAX_FLAKES = 160

function createFlake(width, height) {
  const depth = Math.random()

  return {
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 0.9 + depth * 2.3,
    speed: 22 + depth * 44,
    drift: -8 + Math.random() * 16,
    sway: 8 + Math.random() * 18,
    phase: Math.random() * Math.PI * 2,
    phaseSpeed: 0.5 + Math.random() * 0.9,
    alpha: 0.4 + depth * 0.5,
  }
}

function Snowfall() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const context = canvas.getContext('2d')
    if (!context) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let flakes = []
    let frameId = 0
    let lastTime = performance.now()

    const draw = () => {
      context.clearRect(0, 0, width, height)
      context.shadowColor = 'rgba(96, 165, 250, 0.72)'

      for (const flake of flakes) {
        context.beginPath()
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        context.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`
        context.shadowBlur = flake.radius * 2.8
        context.fill()
      }

      context.shadowBlur = 0
    }

    const tick = (time) => {
      const delta = Math.min((time - lastTime) / 1000, 0.05)
      lastTime = time

      for (const flake of flakes) {
        flake.phase += flake.phaseSpeed * delta
        flake.x += (flake.drift + Math.sin(flake.phase) * flake.sway) * delta
        flake.y += flake.speed * delta

        if (flake.y - flake.radius > height) {
          flake.y = -flake.radius
          flake.x = Math.random() * width
        }

        if (flake.x < -flake.radius * 2) {
          flake.x = width + flake.radius * 2
        } else if (flake.x > width + flake.radius * 2) {
          flake.x = -flake.radius * 2
        }
      }

      draw()
      frameId = window.requestAnimationFrame(tick)
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight

      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * ratio)
      canvas.height = Math.floor(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)

      const count = Math.min(
        MAX_FLAKES,
        Math.max(MIN_FLAKES, Math.round((width * height) / 13000)),
      )

      if (flakes.length === 0) {
        flakes = Array.from({ length: count }, () => createFlake(width, height))
      } else {
        for (const flake of flakes) {
          if (flake.x > width) flake.x = Math.random() * width
          if (flake.y > height) flake.y = Math.random() * height
        }

        if (flakes.length < count) {
          const extra = Array.from({ length: count - flakes.length }, () =>
            createFlake(width, height),
          )
          flakes.push(...extra)
        } else if (flakes.length > count) {
          flakes.length = count
        }
      }

      draw()
    }

    resize()
    window.addEventListener('resize', resize)

    if (!reducedMotion) {
      frameId = window.requestAnimationFrame(tick)
    }

    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="snowfall-canvas" aria-hidden="true" />
}

export default Snowfall
