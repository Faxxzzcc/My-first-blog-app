import { useRef } from 'react'
import './index.css'

// 鼠标移动时计算每个方块与光标的距离，用 CSS 变量驱动方块内部的渐变高亮
function GradientGrid({ cols = 10, rows = 5, radius = 190, className = '' }) {
  const cellsRef = useRef([])

  const handlePointerMove = (event) => {
    const grid = event.currentTarget
    const gridRect = grid.getBoundingClientRect()
    const x = event.clientX - gridRect.left
    const y = event.clientY - gridRect.top

    cellsRef.current.forEach((cell) => {
      if (!cell) return

      const rect = cell.getBoundingClientRect()
      const cellLeft = rect.left - gridRect.left
      const cellTop = rect.top - gridRect.top

      const distance = Math.hypot(
        x - (cellLeft + rect.width / 2),
        y - (cellTop + rect.height / 2),
      )
      const strength = Math.max(0, 1 - distance / radius)
      const localX = ((x - cellLeft) / rect.width) * 100
      const localY = ((y - cellTop) / rect.height) * 100

      cell.style.setProperty('--strength', strength.toFixed(3))
      cell.style.setProperty('--x', `${Math.min(100, Math.max(0, localX))}%`)
      cell.style.setProperty('--y', `${Math.min(100, Math.max(0, localY))}%`)
    })
  }

  const handlePointerLeave = () => {
    cellsRef.current.forEach((cell) => {
      cell?.style.setProperty('--strength', '0')
    })
  }

  return (
    <div
      className={`gradient-grid ${className}`.trim()}
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      aria-hidden="true"
    >
      {Array.from({ length: cols * rows }, (_, index) => (
        <div
          key={index}
          className="gradient-cell"
          ref={(node) => {
            cellsRef.current[index] = node
          }}
        />
      ))}
    </div>
  )
}

export default GradientGrid
