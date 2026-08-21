import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@'

/*
  Reveals text by scrambling random glyphs into place, left to right,
  the first time it scrolls into view. Re-runs when `text` changes (e.g. language switch).
*/
export default function Scramble({ text, as: Tag = 'span', className = '', once = true }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once, margin: '-40px' })
  const [display, setDisplay] = useState(text)
  const frame = useRef(null)

  useEffect(() => {
    if (!inView) { setDisplay(text); return }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setDisplay(text); return }
    const chars = text.split('')
    let t = 0
    const total = 22 + chars.length * 2
    const run = () => {
      t++
      const revealed = Math.floor((t / total) * chars.length)
      setDisplay(
        chars
          .map((c, i) => {
            if (c === ' ') return ' '
            if (i < revealed) return c
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          })
          .join('')
      )
      if (t < total) frame.current = requestAnimationFrame(run)
      else setDisplay(text)
    }
    frame.current = requestAnimationFrame(run)
    return () => cancelAnimationFrame(frame.current)
  }, [inView, text])

  return (
    <Tag ref={ref} className={className}>
      {display}
    </Tag>
  )
}
