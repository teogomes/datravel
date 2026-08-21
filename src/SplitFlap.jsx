import { useState, useEffect, useRef } from 'react'

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 '

/* one flipping character cell */
function Flap({ target }) {
  const [ch, setCh] = useState(' ')
  const raf = useRef(null)
  useEffect(() => {
    const goal = (target || ' ').toUpperCase()
    let idx = Math.floor(Math.random() * CHARS.length)
    let ticks = 6 + Math.floor(Math.random() * 10)
    const step = () => {
      if (ticks <= 0) { setCh(goal); return }
      idx = (idx + 1) % CHARS.length
      setCh(CHARS[idx])
      ticks--
      raf.current = setTimeout(step, 34)
    }
    step()
    return () => clearTimeout(raf.current)
  }, [target])
  return (
    <span className="flap">
      <span className="flap-ch" key={ch}>{ch}</span>
    </span>
  )
}

function Row({ text, width }) {
  const padded = (text || '').toUpperCase().padEnd(width, ' ').slice(0, width)
  return (
    <div className="flap-row">
      {padded.split('').map((c, i) => <Flap key={i} target={c} />)}
    </div>
  )
}

const SCHEDULE = [
  { city: 'SINGAPORE', code: 'SIN', status: 'BOARDING' },
  { city: 'ROTTERDAM', code: 'RTM', status: 'ON TIME' },
  { city: 'HONG KONG', code: 'HKG', status: 'SCHEDULED' },
  { city: 'DUBAI', code: 'DXB', status: 'ON TIME' },
  { city: 'NEW YORK', code: 'JFK', status: 'BOARDING' },
  { city: 'SHANGHAI', code: 'PVG', status: 'ON TIME' },
  { city: 'HAMBURG', code: 'HAM', status: 'SCHEDULED' },
  { city: 'TOKYO', code: 'HND', status: 'ON TIME' },
  { city: 'PANAMA CITY', code: 'PTY', status: 'BOARDING' },
  { city: 'CAPE TOWN', code: 'CPT', status: 'ON TIME' },
  { city: 'MUMBAI', code: 'BOM', status: 'SCHEDULED' },
  { city: 'LOS ANGELES', code: 'LAX', status: 'ON TIME' },
]

export default function SplitFlap({ labels }) {
  const [offset, setOffset] = useState(0)
  const rows = 5
  useEffect(() => {
    const id = setInterval(() => setOffset((o) => (o + 1) % SCHEDULE.length), 3600)
    return () => clearInterval(id)
  }, [])
  const visible = Array.from({ length: rows }, (_, i) => SCHEDULE[(offset + i) % SCHEDULE.length])
  return (
    <div className="board">
      <div className="board-head">
        <span>{labels.origin}</span>
        <span>{labels.destination}</span>
        <span className="board-head-code">{labels.gate}</span>
        <span className="board-head-status">{labels.status}</span>
      </div>
      <div className="board-rows">
        {visible.map((r, i) => (
          <div className="board-line" key={i}>
            <div className="board-origin">ATH</div>
            <Row text={r.city} width={12} />
            <div className="board-code"><Row text={r.code} width={3} /></div>
            <div className={`board-status ${r.status === 'BOARDING' ? 'boarding' : r.status === 'ON TIME' ? 'ontime' : ''}`}>
              <Row text={r.status} width={9} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
