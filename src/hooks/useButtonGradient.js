import { useEffect } from 'react'

// 全局监听鼠标位置，把光标相对 button 的坐标写入 CSS 变量，
// 由 index.css 中的 ::before 径向渐变实现“方块渐变”交互。
export function useButtonGradient() {
  useEffect(() => {
    let activeButton = null
    let frameId = 0
    let pendingEvent = null

    const resetActiveButton = () => {
      if (activeButton) {
        activeButton.style.setProperty('--btn-glow-opacity', '0')
      }
      activeButton = null
    }

    const updateGlow = () => {
      frameId = 0
      if (!pendingEvent) return

      const { target, clientX, clientY } = pendingEvent
      const button = target instanceof Element ? target.closest('button') : null

      if (!button || button.disabled) {
        resetActiveButton()
        return
      }

      if (button !== activeButton) {
        resetActiveButton()
        activeButton = button
      }

      const rect = activeButton.getBoundingClientRect()
      const x = Math.min(rect.width, Math.max(0, clientX - rect.left))
      const y = Math.min(rect.height, Math.max(0, clientY - rect.top))

      activeButton.style.setProperty('--btn-glow-x', `${x}px`)
      activeButton.style.setProperty('--btn-glow-y', `${y}px`)
      activeButton.style.setProperty('--btn-glow-opacity', '1')
    }

    const handlePointerMove = (event) => {
      pendingEvent = event
      if (!frameId) frameId = requestAnimationFrame(updateGlow)
    }

    const handlePointerOut = (event) => {
      // 光标离开窗口时 relatedTarget 为 null；离开某个 button 时由下一次 pointermove 处理
      if (event.relatedTarget) return
      pendingEvent = null
      if (frameId) {
        cancelAnimationFrame(frameId)
        frameId = 0
      }
      resetActiveButton()
    }

    document.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('pointerout', handlePointerOut, { passive: true })

    return () => {
      if (frameId) cancelAnimationFrame(frameId)
      resetActiveButton()
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerout', handlePointerOut)
    }
  }, [])
}
