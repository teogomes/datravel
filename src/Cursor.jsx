import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

export default function Cursor() {
  const [enabled, setEnabled] = useState(false)
  const [hot, setHot] = useState(false)
  const [down, setDown] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 350, damping: 28, mass: 0.4 })
  const ry = useSpring(y, { stiffness: 350, damping: 28, mass: 0.4 })

  useEffect(() => {
    // only on fine-pointer devices (mouse)
    if (!window.matchMedia('(pointer: fine)').matches) return
    setEnabled(true)
    document.body.classList.add('has-cursor')

    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const el = e.target
      setHot(!!el.closest('a, button, input, textarea, .pf-item, .globe-canvas, .lang'))
    }
    const dn = () => setDown(true)
    const up = () => setDown(false)
    window.addEventListener('mousemove', move)
    window.addEventListener('mousedown', dn)
    window.addEventListener('mouseup', up)
    return () => {
      document.body.classList.remove('has-cursor')
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mousedown', dn)
      window.removeEventListener('mouseup', up)
    }
  }, [x, y])

  if (!enabled) return null
  return (
    <>
      <motion.div className="cursor-dot" style={{ x, y }} animate={{ scale: down ? 0.6 : 1 }} transition={{ duration: 0.12 }} />
      <motion.div
        className={`cursor-ring ${hot ? 'hot' : ''}`}
        style={{ x: rx, y: ry }}
        animate={{ scale: hot ? 1.7 : down ? 0.8 : 1 }}
        transition={{ type: 'spring', stiffness: 250, damping: 20 }}
      />
    </>
  )
}
