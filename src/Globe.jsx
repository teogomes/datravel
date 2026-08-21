import { useRef, useEffect } from 'react'

/* Real port / hub cities served — Athens is the hub. */
const HUB = { lat: 37.98, lon: 23.73, name: 'Athens' }
const CITIES = [
  { lat: 1.35, lon: 103.82, name: 'Singapore' },
  { lat: 51.92, lon: 4.48, name: 'Rotterdam' },
  { lat: 22.32, lon: 114.17, name: 'Hong Kong' },
  { lat: 25.2, lon: 55.27, name: 'Dubai' },
  { lat: 40.71, lon: -74.01, name: 'New York' },
  { lat: 31.23, lon: 121.47, name: 'Shanghai' },
  { lat: 53.55, lon: 9.99, name: 'Hamburg' },
  { lat: 8.98, lon: -79.52, name: 'Panama' },
  { lat: 35.68, lon: 139.69, name: 'Tokyo' },
  { lat: 19.08, lon: 72.88, name: 'Mumbai' },
  { lat: -23.96, lon: -46.33, name: 'Santos' },
  { lat: -33.92, lon: 18.42, name: 'Cape Town' },
  { lat: 34.05, lon: -118.24, name: 'Los Angeles' },
  { lat: 51.51, lon: -0.13, name: 'London' },
]

const DEG = Math.PI / 180

// lat/lon -> unit vector on sphere
function toVec(lat, lon) {
  const phi = lat * DEG
  const lam = lon * DEG
  return [Math.cos(phi) * Math.sin(lam), Math.sin(phi), Math.cos(phi) * Math.cos(lam)]
}

// spherical interpolation between two unit vectors
function slerp(a, b, t) {
  let dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  dot = Math.max(-1, Math.min(1, dot))
  const om = Math.acos(dot)
  if (om < 1e-4) return a
  const s = Math.sin(om)
  const w1 = Math.sin((1 - t) * om) / s
  const w2 = Math.sin(t * om) / s
  return [a[0] * w1 + b[0] * w2, a[1] * w1 + b[1] * w2, a[2] * w1 + b[2] * w2]
}

export default function Globe() {
  const canvasRef = useRef(null)
  const state = useRef({ rot: 0, tilt: -0.42, drag: false, lastX: 0, vel: 0.0016, w: 0, h: 0, dpr: 1 })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const s = state.current

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      s.dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      s.w = rect.width
      s.h = rect.height
      canvas.width = s.w * s.dpr
      canvas.height = s.h * s.dpr
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0)
      // cache the size-dependent gradients so we don't rebuild them every frame
      const R = Math.min(s.w, s.h) * 0.36
      const cx = s.w / 2, cy = s.h / 2
      s.R = R; s.cx = cx; s.cy = cy
      const atm = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.35)
      atm.addColorStop(0, 'rgba(86,160,214,0.22)')
      atm.addColorStop(1, 'rgba(86,160,214,0)')
      s.atm = atm
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R)
      body.addColorStop(0, '#123a5e')
      body.addColorStop(0.6, '#0c2740')
      body.addColorStop(1, '#061a2c')
      s.body = body
    }
    resize()
    window.addEventListener('resize', resize)

    const hub = toVec(HUB.lat, HUB.lon)
    const cityVecs = CITIES.map((c) => ({ ...c, v: toVec(c.lat, c.lon) }))

    // ---- precompute static geometry as unit vectors ONCE (never changes) ----
    const GRID = []
    for (let lat = -60; lat <= 60; lat += 30) {
      const line = []
      for (let lon = -180; lon <= 180; lon += 10) line.push(toVec(lat, lon))
      GRID.push(line)
    }
    for (let lon = -180; lon < 180; lon += 30) {
      const line = []
      for (let lat = -90; lat <= 90; lat += 8) line.push(toVec(lat, lon))
      GRID.push(line)
    }
    const ARC_STEPS = 40
    const ARCS = cityVecs.map((c) => {
      const pts = []
      for (let k = 0; k <= ARC_STEPS; k++) {
        const t = k / ARC_STEPS
        const m = slerp(hub, c.v, t)
        const lift = 1 + 0.17 * Math.sin(Math.PI * t)
        pts.push([m[0] * lift, m[1] * lift, m[2] * lift])
      }
      return pts
    })

    // rotation trig is computed ONCE per frame, not once per point
    let cr = 1, sr = 0, ct = 1, st = 0
    const proj = (v) => {
      const x = v[0] * cr + v[2] * sr
      const z = -v[0] * sr + v[2] * cr
      const y = v[1]
      return [x, y * ct - z * st, y * st + z * ct]
    }

    let raf
    const draw = (time) => {
      const { w, h, R, cx, cy } = s
      if (!s.drag) s.rot += s.vel
      cr = Math.cos(s.rot); sr = Math.sin(s.rot); ct = Math.cos(s.tilt); st = Math.sin(s.tilt)
      ctx.clearRect(0, 0, w, h)

      // atmosphere + sphere body (cached gradients)
      ctx.fillStyle = s.atm
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = s.body
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill()

      // --- graticule: one stroke path per line ---
      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(120,180,225,0.14)'
      for (let g = 0; g < GRID.length; g++) {
        const line = GRID[g]
        ctx.beginPath()
        let started = false
        for (let i = 0; i < line.length; i++) {
          const p = proj(line[i])
          if (p[2] > 0) {
            const sx = cx + p[0] * R, sy = cy - p[1] * R
            if (!started) { ctx.moveTo(sx, sy); started = true } else ctx.lineTo(sx, sy)
          } else started = false
        }
        ctx.stroke()
      }

      // --- flight arcs: one stroke path per arc ---
      ctx.lineWidth = 1.6
      for (let a = 0; a < ARCS.length; a++) {
        const pts = ARCS[a]
        const mid = proj(pts[ARC_STEPS >> 1])
        const depth = Math.max(0, (mid[2] + 1) / 2)
        ctx.strokeStyle = `rgba(214,176,106,${0.16 + depth * 0.4})`
        ctx.beginPath()
        let started = false
        for (let k = 0; k < pts.length; k++) {
          const p = proj(pts[k])
          if (p[2] > -0.15) {
            const sx = cx + p[0] * R, sy = cy - p[1] * R
            if (!started) { ctx.moveTo(sx, sy); started = true } else ctx.lineTo(sx, sy)
          } else started = false
        }
        ctx.stroke()

        // travelling pulse
        const pulse = (time * 0.00016 + a * 0.11) % 1
        const pp = proj(pts[Math.floor(pulse * ARC_STEPS)])
        if (pp[2] > -0.1) {
          const px = cx + pp[0] * R, py = cy - pp[1] * R
          const gr = ctx.createRadialGradient(px, py, 0, px, py, 7)
          gr.addColorStop(0, 'rgba(255,238,200,0.95)')
          gr.addColorStop(1, 'rgba(214,176,106,0)')
          ctx.fillStyle = gr
          ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill()
        }
      }

      // --- city dots + labels ---
      const drawDot = (v, name, isHub) => {
        const p = proj(v)
        const z = p[2]
        if (z <= 0) return
        const sx = cx + p[0] * R, sy = cy - p[1] * R
        ctx.fillStyle = isHub ? 'rgba(255,224,150,0.35)' : 'rgba(140,200,240,0.28)'
        ctx.beginPath(); ctx.arc(sx, sy, isHub ? 11 : 7, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = isHub ? '#ffe6a0' : '#cfeaff'
        ctx.beginPath(); ctx.arc(sx, sy, isHub ? 4.5 : 2.8, 0, Math.PI * 2); ctx.fill()
        if (isHub || z > 0.55) {
          ctx.font = `${isHub ? '700 12px' : '600 10.5px'} Manrope, sans-serif`
          const lx = sx + 8, ly = sy - 6
          const tw = ctx.measureText(name).width
          if (lx + tw < w - 4 && lx > 4 && ly > 12 && ly < h - 4) {
            ctx.fillStyle = isHub ? 'rgba(255,230,160,0.95)' : 'rgba(210,232,248,0.7)'
            ctx.fillText(name, lx, ly)
          }
        }
      }
      for (let i = 0; i < cityVecs.length; i++) drawDot(cityVecs[i].v, cityVecs[i].name, false)
      drawDot(hub, 'ATHENS', true)

      // --- rim light ---
      ctx.lineWidth = 1.4
      ctx.strokeStyle = 'rgba(150,200,240,0.35)'
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke()

      if (s.running) raf = requestAnimationFrame(draw)
    }

    // only animate while the globe is actually on screen (saves CPU when scrolled away)
    const start = () => { if (!s.running) { s.running = true; raf = requestAnimationFrame(draw) } }
    const stop = () => { s.running = false; cancelAnimationFrame(raf) }
    const io = new IntersectionObserver(
      (entries) => { entries[0].isIntersecting ? start() : stop() },
      { threshold: 0.01 }
    )
    io.observe(canvas)

    // --- drag to spin ---
    const onDown = (e) => { s.drag = true; s.lastX = (e.touches ? e.touches[0].clientX : e.clientX) }
    const onMove = (e) => {
      if (!s.drag) return
      const x = e.touches ? e.touches[0].clientX : e.clientX
      const dx = x - s.lastX
      s.rot += dx * 0.006
      s.vel = dx * 0.0006 || s.vel
      s.lastX = x
    }
    const onUp = () => { s.drag = false; s.vel = 0.0016 }

    canvas.addEventListener('mousedown', onDown)
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    canvas.addEventListener('touchstart', onDown, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('touchend', onUp)

    return () => {
      s.running = false
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('mousedown', onDown)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      canvas.removeEventListener('touchstart', onDown)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onUp)
    }
  }, [])

  return <canvas ref={canvasRef} className="globe-canvas" />
}
