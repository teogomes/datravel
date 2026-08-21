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
      s.dpr = Math.min(window.devicePixelRatio || 1, 2)
      s.w = rect.width
      s.h = rect.height
      canvas.width = s.w * s.dpr
      canvas.height = s.h * s.dpr
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const hub = toVec(HUB.lat, HUB.lon)
    const cityVecs = CITIES.map((c) => ({ ...c, v: toVec(c.lat, c.lon) }))

    // rotate a vector by current rot (Y) + tilt (X)
    const rotate = (v) => {
      const r = s.rot
      const t = s.tilt
      let x = v[0] * Math.cos(r) + v[2] * Math.sin(r)
      let z = -v[0] * Math.sin(r) + v[2] * Math.cos(r)
      let y = v[1]
      const y2 = y * Math.cos(t) - z * Math.sin(t)
      const z2 = y * Math.sin(t) + z * Math.cos(t)
      return [x, y2, z2]
    }

    let raf
    const draw = (time) => {
      const { w, h } = s
      const cx = w / 2
      const cy = h / 2
      const R = Math.min(w, h) * 0.36

      if (!s.drag) s.rot += s.vel
      ctx.clearRect(0, 0, w, h)

      // --- atmosphere glow ---
      const atm = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.35)
      atm.addColorStop(0, 'rgba(86,160,214,0.22)')
      atm.addColorStop(1, 'rgba(86,160,214,0)')
      ctx.fillStyle = atm
      ctx.beginPath()
      ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2)
      ctx.fill()

      // --- sphere body ---
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R)
      body.addColorStop(0, '#123a5e')
      body.addColorStop(0.6, '#0c2740')
      body.addColorStop(1, '#061a2c')
      ctx.fillStyle = body
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.fill()

      // --- graticule (lat/lon grid) ---
      ctx.lineWidth = 1
      const grid = []
      // latitude rings
      for (let lat = -60; lat <= 60; lat += 30) {
        const line = []
        for (let lon = -180; lon <= 180; lon += 8) line.push(toVec(lat, lon))
        grid.push(line)
      }
      // longitude meridians
      for (let lon = -180; lon < 180; lon += 30) {
        const line = []
        for (let lat = -90; lat <= 90; lat += 6) line.push(toVec(lat, lon))
        grid.push(line)
      }
      for (const line of grid) {
        ctx.beginPath()
        let started = false
        for (const p of line) {
          const [x, y, z] = rotate(p)
          const sx = cx + x * R
          const sy = cy - y * R
          if (z > 0) {
            if (!started) { ctx.moveTo(sx, sy); started = true }
            else ctx.lineTo(sx, sy)
          } else {
            started = false
          }
        }
        ctx.strokeStyle = 'rgba(120,180,225,0.14)'
        ctx.stroke()
      }

      // --- flight arcs from hub ---
      cityVecs.forEach((c, i) => {
        const steps = 48
        const pts = []
        for (let k = 0; k <= steps; k++) {
          const t = k / steps
          const m = slerp(hub, c.v, t)
          const lift = 1 + 0.17 * Math.sin(Math.PI * t) // bow outward
          pts.push(rotate([m[0] * lift, m[1] * lift, m[2] * lift]))
        }
        // draw arc segments that are on the front hemisphere
        ctx.lineWidth = 1.6
        for (let k = 0; k < pts.length - 1; k++) {
          const a = pts[k]
          const b = pts[k + 1]
          if (a[2] < -0.15 && b[2] < -0.15) continue
          const ax = cx + a[0] * R, ay = cy - a[1] * R
          const bx = cx + b[0] * R, by = cy - b[1] * R
          const depth = Math.max(0, (a[2] + 1) / 2)
          ctx.strokeStyle = `rgba(214,176,106,${0.15 + depth * 0.4})`
          ctx.beginPath()
          ctx.moveTo(ax, ay)
          ctx.lineTo(bx, by)
          ctx.stroke()
        }
        // travelling pulse along the arc
        const pulse = (time * 0.00016 + i * 0.11) % 1
        const pi = Math.floor(pulse * steps)
        const pp = pts[pi]
        if (pp && pp[2] > -0.1) {
          const px = cx + pp[0] * R, py = cy - pp[1] * R
          const g = ctx.createRadialGradient(px, py, 0, px, py, 7)
          g.addColorStop(0, 'rgba(255,238,200,0.95)')
          g.addColorStop(1, 'rgba(214,176,106,0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(px, py, 7, 0, Math.PI * 2)
          ctx.fill()
        }
      })

      // --- city dots + labels ---
      const drawDot = (v, name, hub = false) => {
        const [x, y, z] = rotate(v)
        if (z <= 0) return
        const sx = cx + x * R, sy = cy - y * R
        const r = hub ? 4.5 : 2.8
        const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, hub ? 16 : 9)
        glow.addColorStop(0, hub ? 'rgba(255,224,150,0.9)' : 'rgba(140,200,240,0.8)')
        glow.addColorStop(1, 'rgba(140,200,240,0)')
        ctx.fillStyle = glow
        ctx.beginPath(); ctx.arc(sx, sy, hub ? 16 : 9, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = hub ? '#ffe6a0' : '#cfeaff'
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill()
        if (hub || z > 0.55) {
          ctx.font = `${hub ? '700 12px' : '600 10.5px'} Manrope, sans-serif`
          const tw = ctx.measureText(name).width
          const lx = sx + 8, ly = sy - 6
          // only draw the label if it fits fully inside the canvas (no cut text)
          if (lx + tw < w - 4 && lx > 4 && ly > 12 && ly < h - 4) {
            ctx.fillStyle = hub ? 'rgba(255,230,160,0.95)' : 'rgba(210,232,248,0.7)'
            ctx.fillText(name, lx, ly)
          }
        }
      }
      cityVecs.forEach((c) => drawDot(c.v, c.name))
      drawDot(hub, 'ATHENS', true)

      // --- rim light ---
      ctx.lineWidth = 1.4
      ctx.strokeStyle = 'rgba(150,200,240,0.35)'
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke()

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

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
      cancelAnimationFrame(raf)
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
