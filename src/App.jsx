import { useState, useEffect, useRef } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  useMotionValue,
  useMotionTemplate,
  animate,
  AnimatePresence,
} from 'framer-motion'
import Lenis from 'lenis'
import { content } from './content.js'
import Globe from './Globe.jsx'
import SplitFlap from './SplitFlap.jsx'
import Cursor from './Cursor.jsx'
import Scramble from './Scramble.jsx'
import Logo from './Logo.jsx'

// ---- assets ----
import heroImg from './assets/img/739.jpg'
import aboutImg from './assets/img/22171.jpg'
import crewImg from './assets/img/crew_transportation-270x270.jpg'
import vipImg from './assets/img/vip_services-270x270.jpg'
import pf1 from './assets/img/shutterstock_441513160.jpg'
import pf2 from './assets/img/shutterstock_436010482.jpg'
import pf3 from './assets/img/shutterstock_173285420.jpg'
import pf4 from './assets/img/shutterstock_40487791.jpg'
import pf5 from './assets/img/shutterstock_399492049.jpg'
import pf6 from './assets/img/shutterstock_449246386.jpg'

const pfImgs = {
  'shutterstock_441513160.jpg': pf1,
  'shutterstock_436010482.jpg': pf2,
  'shutterstock_173285420.jpg': pf3,
  'shutterstock_40487791.jpg': pf4,
  'shutterstock_399492049.jpg': pf5,
  'shutterstock_449246386.jpg': pf6,
}

/* ---------- tiny inline icons ---------- */
const Ic = {
  pin: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>,
  phone: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>,
  fax: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="6" y="14" width="12" height="8" rx="1"/><path d="M6 18H4a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2"/><path d="M6 10V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/></svg>,
  mail: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 7 10-7"/></svg>,
  globe: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z"/></svg>,
  check: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6 9 17l-5-5"/></svg>,
  arrow: <svg className="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>,
  up: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 19V5M6 11l6-6 6 6"/></svg>,
  close: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>,
  chev: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>,
  fb: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M14 9h3l.5-3H14V4.5c0-.8.3-1.5 1.6-1.5H17V.2C16.6.1 15.6 0 14.6 0 12.3 0 11 1.3 11 3.9V6H8v3h3v9h3V9Z"/></svg>,
  in: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5A2.5 2.5 0 1 0 5 8.5a2.5 2.5 0 0 0 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C21.4 8.65 22 11 22 14.3V21h-4v-5.9c0-1.4 0-3.2-2-3.2s-2.3 1.5-2.3 3.1V21h-4V9Z"/></svg>,
}

/* ---------- Reveal wrapper ---------- */
function Reveal({ children, y = 34, delay = 0, className = '', once = true }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once, margin: '-60px' })
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

/* ---------- Count up number ---------- */
function CountUp({ to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const mv = useMotionValue(0)
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!inView) return
    const controls = animate(mv, to, {
      duration: 2,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setVal(Math.round(v)),
    })
    return controls.stop
  }, [inView, to, mv])
  return (
    <span ref={ref} className="num">
      {val}
      <span className="suffix">{suffix}</span>
    </span>
  )
}

/* smooth-scroll engine handle — shared so the mobile menu can freeze it */
const lenisRef = { current: null }

/* ================= NAVBAR ================= */
function Navbar({ lang, setLang, t }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* freeze the page behind the full-screen menu */
  useEffect(() => {
    if (!open) return
    lenisRef.current?.stop()
    document.documentElement.classList.add('menu-open')
    return () => {
      lenisRef.current?.start()
      document.documentElement.classList.remove('menu-open')
    }
  }, [open])

  const links = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: t.nav.about },
    { id: 'services', label: t.nav.services },
    { id: 'crew', label: t.nav.crew },
    { id: 'contact', label: t.nav.contact },
  ]
  const go = (id) => {
    setOpen(false)
    // wait a frame so the scroll lock is released before jumping
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    })
  }

  return (
    <motion.nav
      className={`nav ${scrolled ? 'scrolled' : ''}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="wrap nav-inner">
        <a className="nav-logo" onClick={() => go('home')} href="#home" aria-label="D.A. TRAVEL">
          <Logo />
        </a>
        <ul className="nav-links">
          {links.map((l) => (
            <li key={l.id}>
              <a className="nav-link" onClick={(e) => { e.preventDefault(); go(l.id) }} href={`#${l.id}`}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="nav-right">
          <div className="lang">
            <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
            <button className={lang === 'el' ? 'active' : ''} onClick={() => setLang('el')}>ΕΛ</button>
          </div>
          <button className={`burger ${open ? 'open' : ''}`} onClick={() => setOpen(!open)} aria-label="Menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ opacity: 0, clipPath: 'circle(0% at 90% 5%)' }}
            animate={{ opacity: 1, clipPath: 'circle(150% at 90% 5%)' }}
            exit={{ opacity: 0, clipPath: 'circle(0% at 90% 5%)' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {links.map((l, i) => (
              <motion.a
                key={l.id}
                href={`#${l.id}`}
                onClick={(e) => { e.preventDefault(); go(l.id) }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.07 }}
              >
                {l.label}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

/* ================= HERO ================= */
function Hero({ t }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.15])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
  }
  const item = {
    hidden: { opacity: 0, y: 40 },
    show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
  }

  return (
    <section className="hero" id="home" ref={ref}>
      <motion.div className="hero-bg" style={{ y, scale }}>
        <img src={heroImg} alt="Travel" />
      </motion.div>
      <div className="hero-glow" />

      <motion.div className="wrap hero-inner" style={{ opacity: fade }} variants={container} initial="hidden" animate="show">
        <motion.div className="kicker light hero-kicker" variants={item}>{t.hero.kicker}</motion.div>
        <motion.h1 className="hero-title" variants={item}>
          DA <span className="thin">Travel</span>
        </motion.h1>
        <motion.p className="hero-sub" variants={item}>{t.hero.subtitle}</motion.p>
        <motion.p className="hero-lead" variants={item}>{t.hero.lead}</motion.p>
        <motion.div className="hero-actions" variants={item}>
          <a className="btn btn-gold" href="#services" onClick={(e) => { e.preventDefault(); document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' }) }}>
            {t.hero.cta} {Ic.arrow}
          </a>
          <a className="btn btn-ghost" href="#contact" onClick={(e) => { e.preventDefault(); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }) }}>
            {t.nav.contact}
          </a>
        </motion.div>
      </motion.div>

      <motion.div
        className="hero-badge"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{ opacity: fade }}
      >
        <motion.svg className="ring" viewBox="0 0 168 168" animate={{ rotate: 360 }} transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}>
          <defs><path id="circlePath" d="M84,84 m-64,0 a64,64 0 1,1 128,0 a64,64 0 1,1 -128,0" /></defs>
          <text><textPath href="#circlePath" startOffset="0%">· ALWAYS ON · 24 / 7 / 365 · WORLDWIDE </textPath></text>
        </motion.svg>
        <b>24/7</b>
      </motion.div>

      <motion.div className="scroll-hint" style={{ opacity: fade }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>
        <div className="mouse"><span /></div>
        {t.hero.scroll}
      </motion.div>
    </section>
  )
}

/* ================= STATS ================= */
function Stats({ t }) {
  return (
    <section className="stats">
      <div className="wrap">
        <div className="stats-grid">
          {t.stats.map((s, i) => (
            <Reveal key={i} delay={i * 0.1} className="stat">
              <div><CountUp to={s.value} suffix={s.suffix} /></div>
              <div className="lbl">{s.label}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ================= ABOUT ================= */
function About({ t }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  return (
    <section className="section about" id="about" ref={ref}>
      <div className="wrap about-grid">
        <Reveal className="about-media" y={50}>
          <div className="dots" />
          <div className="frame">
            <motion.img src={aboutImg} alt="D.A. Travel" style={{ y: imgY, scale: 1.12 }} />
          </div>
          <motion.div
            className="est"
            initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <b>1948</b>
            <span>{t.about.sub.includes('1948') ? 'Est.' : 'Est.'}</span>
          </motion.div>
        </Reveal>

        <div className="about-text">
          <Reveal><span className="kicker">{t.about.kicker}</span></Reveal>
          <Reveal delay={0.05}><Scramble as="h2" text={t.about.title} /></Reveal>
          <Reveal delay={0.1}><p className="sub">{t.about.sub}</p></Reveal>
          <Reveal delay={0.15}><p>{t.about.p1}</p></Reveal>
          <Reveal delay={0.2}><p>{t.about.p2}</p></Reveal>
          <Reveal delay={0.25}><p>{t.about.p3}</p></Reveal>
          <Reveal delay={0.3}>
            <div className="pills">
              {t.about.pills.map((p) => <span key={p} className="pill">{p}</span>)}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ================= SERVICES ================= */
const svcImgs = [pf2, pf1, pf3, pf6]
const svcIcons = [
  // business — briefcase
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/></svg>,
  // crew — ship
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 15l1.5 4.5a1 1 0 0 0 .95.7h13.1a1 1 0 0 0 .95-.7L21 15M5 15V9l7-3 7 3v6M12 3v3M12 15V9"/></svg>,
  // vip — crown
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 8l4 4 5-7 5 7 4-4-1.5 11H4.5L3 8Z"/></svg>,
  // hotels — bed
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 14h18M3 18v2M21 18v2M7 10V8a2 2 0 0 1 2-2h2v4"/></svg>,
]

function ServiceCard({ s, img, icon, i }) {
  const ref = useRef(null)
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rotateX = useTransform(my, [0, 1], [7, -7])
  const rotateY = useTransform(mx, [0, 1], [-7, 7])
  const sx = useTransform(mx, (v) => `${v * 100}%`)
  const sy = useTransform(my, (v) => `${v * 100}%`)
  const spot = useMotionTemplate`radial-gradient(240px circle at ${sx} ${sy}, rgba(214,176,106,0.28), transparent 68%)`

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width)
    my.set((e.clientY - r.top) / r.height)
  }
  const reset = () => { mx.set(0.5); my.set(0.5) }

  return (
    <Reveal delay={i * 0.08} y={40}>
      <motion.article
        ref={ref}
        className="svc-card"
        onMouseMove={onMove}
        onMouseLeave={reset}
        style={{ rotateX, rotateY, transformPerspective: 1000 }}
        whileHover={{ y: -6 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      >
        <div className="svc-photo" style={{ backgroundImage: `url(${img})` }} />
        <motion.div className="svc-spot" style={{ background: spot }} />
        <div className="svc-body">
          <div className="svc-top">
            <span className="svc-icon">{icon}</span>
            <span className="svc-tag">{s.tag}</span>
          </div>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
          <span className="svc-more">{s.title.split(' ')[0]} {Ic.arrow}</span>
        </div>
      </motion.article>
    </Reveal>
  )
}

function Services({ t }) {
  return (
    <section className="section services" id="services">
      <div className="wrap">
        <div className="section-head center">
          <Reveal><span className="kicker center">{t.services.kicker}</span></Reveal>
          <Reveal delay={0.05}><Scramble as="h2" text={t.services.title} /></Reveal>
          <Reveal delay={0.1}><p>{t.services.sub}</p></Reveal>
        </div>
        <div className="svc-grid">
          {t.services.items.map((s, i) => (
            <ServiceCard key={s.tag} s={s} img={svcImgs[i % svcImgs.length]} icon={svcIcons[i % svcIcons.length]} i={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ================= CREW ================= */
function Crew({ t }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], ['12%', '-12%'])
  const y2 = useTransform(scrollYProgress, [0, 1], ['-6%', '14%'])
  return (
    <section className="section crew" id="crew" ref={ref}>
      <div className="wrap crew-grid">
        <div className="crew-text">
          <Reveal><span className="kicker light">{t.crew.kicker}</span></Reveal>
          <Reveal delay={0.05}><Scramble as="h2" text={t.crew.title} /></Reveal>
          <Reveal delay={0.1}><p>{t.crew.p1}</p></Reveal>
          <Reveal delay={0.15}><p>{t.crew.p2}</p></Reveal>
          <Reveal delay={0.2}><p>{t.crew.p3}</p></Reveal>
          <Reveal delay={0.25}>
            <div className="crew-features">
              {t.crew.features.map((f) => (
                <div className="crew-feat" key={f}>
                  <span className="tick">{Ic.check}</span>{f}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
        <Reveal className="crew-media" y={50} delay={0.1}>
          <div className="stack">
            <motion.img src={crewImg} alt="Crew transportation" style={{ y: y1 }} />
            <motion.img src={vipImg} alt="VIP services" style={{ y: y2 }} />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ================= REACH (interactive globe) ================= */
function Reach({ t }) {
  const r = t.reach
  return (
    <section className="section reach" id="reach">
      <div className="reach-glow" />
      <div className="wrap reach-grid">
        <div className="reach-text">
          <Reveal><span className="kicker light">{r.kicker}</span></Reveal>
          <Reveal delay={0.05}><Scramble as="h2" text={r.title} /></Reveal>
          <Reveal delay={0.1}><p>{r.sub}</p></Reveal>
          <Reveal delay={0.15}>
            <div className="reach-stats">
              {r.stats.map((s) => (
                <div className="reach-stat" key={s.label}>
                  <div className="rs-num"><CountUp to={s.value} suffix={s.suffix} /></div>
                  <div className="rs-lbl">{s.label}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
        <motion.div
          className="reach-globe"
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <Globe />
          <span className="globe-hint">✦ {r.hint}</span>
        </motion.div>
      </div>
    </section>
  )
}

/* ================= DEPARTURES (split-flap board) ================= */
function Departures({ t }) {
  const d = t.departures
  return (
    <section className="section departures" id="departures">
      <div className="wrap">
        <div className="section-head center">
          <Reveal><span className="kicker center light">{d.kicker}</span></Reveal>
          <Reveal delay={0.05}><Scramble as="h2" text={d.title} /></Reveal>
          <Reveal delay={0.1}><p>{d.sub}</p></Reveal>
        </div>
        <Reveal delay={0.1} y={40}>
          <SplitFlap labels={d.labels} />
        </Reveal>
      </div>
    </section>
  )
}

/* ================= PORTFOLIO ================= */
function Portfolio({ t }) {
  const items = t.portfolio.items
  const [active, setActive] = useState(null) // index or null

  const close = () => setActive(null)
  const go = (dir) => setActive((i) => (i === null ? null : (i + dir + items.length) % items.length))

  useEffect(() => {
    if (active === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [active, items.length])

  return (
    <section className="section portfolio" id="portfolio">
      <div className="wrap">
        <div className="section-head center">
          <Reveal><span className="kicker center">{t.portfolio.kicker}</span></Reveal>
          <Reveal delay={0.05}><Scramble as="h2" text={t.portfolio.title} /></Reveal>
          <Reveal delay={0.1}><p>{t.portfolio.sub}</p></Reveal>
        </div>
        <div className="pf-grid">
          {items.map((p, i) => (
            <Reveal key={p.title} delay={(i % 3) * 0.08} y={40}>
              <button className="pf-item" onClick={() => setActive(i)} aria-label={p.title}>
                <img src={pfImgs[p.img]} alt={p.title} />
                <div className="veil">
                  <span className="plus">{Ic.arrow}</span>
                  <h4>{p.title}</h4>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            className="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          >
            <button className="lb-close" onClick={close} aria-label="Close">{Ic.close}</button>
            <button className="lb-nav prev" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Previous">{Ic.chev}</button>
            <motion.figure
              className="lb-figure"
              key={active}
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <img src={pfImgs[items[active].img]} alt={items[active].title} />
              <figcaption>
                <span className="lb-count">{String(active + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
                <h4>{items[active].title}</h4>
              </figcaption>
            </motion.figure>
            <button className="lb-nav next" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Next">{Ic.chev}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

/* ================= CONTACT ================= */
function Contact({ t }) {
  const [sent, setSent] = useState(false)
  const c = t.contact
  const rows = [
    { ic: Ic.pin, k: c.addressTitle, v: `${c.address}, ${c.city}` },
    { ic: Ic.phone, k: 'Tel', v: c.tel, href: `tel:${c.tel.replace(/\s/g, '')}` },
    { ic: Ic.fax, k: 'Fax', v: c.fax },
    { ic: Ic.mail, k: 'Email', v: c.email, href: `mailto:${c.email}` },
    { ic: Ic.globe, k: 'Web', v: c.web, href: 'https://www.datravel.gr' },
  ]
  return (
    <section className="section contact" id="contact">
      <div className="wrap contact-grid">
        <div className="contact-info">
          <Reveal><span className="kicker">{c.kicker}</span></Reveal>
          <Reveal delay={0.05}><Scramble as="h2" text={c.title} /></Reveal>
          <Reveal delay={0.1}><p>{c.sub}</p></Reveal>
          <Reveal delay={0.15}>
            <div className="info-card">
              {rows.map((r) => (
                <div className="row" key={r.k}>
                  <span className="ic">{r.ic}</span>
                  <div>
                    <div className="k">{r.k}</div>
                    {r.href ? <a className="v" href={r.href}>{r.v}</a> : <div className="v">{r.v}</div>}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1} y={40}>
          <form className="form-card" onSubmit={(e) => { e.preventDefault(); setSent(true); setTimeout(() => setSent(false), 4000) }}>
            <div className="form-grid">
              <div className="field">
                <input type="text" id="name" placeholder=" " required />
                <label htmlFor="name">{c.form.name}</label>
              </div>
              <div className="field">
                <input type="text" id="company" placeholder=" " />
                <label htmlFor="company">{c.form.company}</label>
              </div>
              <div className="field full">
                <input type="email" id="email" placeholder=" " required />
                <label htmlFor="email">{c.form.email}</label>
              </div>
              <div className="field full">
                <textarea id="message" placeholder=" " required />
                <label htmlFor="message">{c.form.message}</label>
              </div>
            </div>
            <button className="btn btn-primary" type="submit">{c.form.send} {Ic.arrow}</button>
            <AnimatePresence>
              {sent && (
                <motion.p className="form-note" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  ✓ {c.newsletterTitle}
                </motion.p>
              )}
            </AnimatePresence>

            <div className="newsletter">
              <div>
                <h4>{c.newsletterTitle}</h4>
                <p>{c.newsletterSub}</p>
              </div>
              <div className="news-form">
                <input type="email" placeholder={c.newsletterPlaceholder} />
                <button className="btn btn-gold" type="button">{c.newsletterCta}</button>
              </div>
            </div>
          </form>
        </Reveal>
      </div>

      <Reveal className="wrap" y={40} delay={0.05}>
        <div className="map-card">
          <iframe
            title="D.A. TRAVEL location — 19 Filellinon str., Athens"
            className="map-frame"
            loading="lazy"
            src="https://www.openstreetmap.org/export/embed.html?bbox=23.7290%2C37.9720%2C23.7405%2C37.9785&layer=mapnik&marker=37.97525%2C23.73475"
          />
          <div className="map-overlay">
            <div>
              <div className="kicker light">{c.addressTitle}</div>
              <h3>{c.mapTitle}</h3>
              <p>{c.mapCaption}</p>
            </div>
            <a
              className="btn btn-gold"
              href="https://www.google.com/maps/search/?api=1&query=D.A.+Travel+19+Filellinon+Athens"
              target="_blank"
              rel="noreferrer"
            >
              {c.directions} {Ic.arrow}
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

/* ================= FOOTER ================= */
function Footer({ t }) {
  const c = t.contact
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo className="footer-logo" />
            <p>{t.footer.tagline}</p>
            <div className="socials">
              <a href="https://www.facebook.com/DA-Travel-180245528742366/" target="_blank" rel="noreferrer" aria-label="Facebook">{Ic.fb}</a>
              <a href="https://www.linkedin.com/company/datravelathens/" target="_blank" rel="noreferrer" aria-label="LinkedIn">{Ic.in}</a>
            </div>
          </div>
          <div className="footer-cols">
            <div className="footer-col">
              <h5>{t.nav.services}</h5>
              {t.services.items.map((s) => <a key={s.tag} href="#services">{s.title}</a>)}
            </div>
            <div className="footer-col">
              <h5>{t.nav.contact}</h5>
              <p>{c.address}</p>
              <p>{c.city}</p>
              <a href={`tel:${c.tel.replace(/\s/g, '')}`}>{c.tel}</a>
              <a href={`mailto:${c.email}`}>{c.email}</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2020–{new Date().getFullYear()} datravel.gr · {t.footer.rights}</span>
          <span className="made">
            {t.footer.madeBy}{' '}
            <a href="https://www.teogomes.dev" target="_blank" rel="noreferrer" className="made-link">Teodoro Gomes</a>
          </span>
        </div>
      </div>
    </footer>
  )
}

/* ================= APP ================= */
export default function App() {
  const [lang, setLang] = useState('en')
  const t = content[lang]
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 })
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    lenisRef.current = lenis
    let raf
    const loop = (time) => { lenis.raf(time); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); lenis.destroy(); lenisRef.current = null }
  }, [])

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { document.documentElement.lang = lang }, [lang])

  return (
    <>
      <Cursor />
      <motion.div className="progress" style={{ scaleX: progress }} />
      <Navbar lang={lang} setLang={setLang} t={t} />
      <main>
        <Hero t={t} />
        <Stats t={t} />
        <About t={t} />
        <Services t={t} />
        <Crew t={t} />
        <Reach t={t} />
        <Departures t={t} />
        <Portfolio t={t} />
        <Contact t={t} />
      </main>
      <Footer t={t} />

      <AnimatePresence>
        {showTop && (
          <motion.button
            className="to-top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            aria-label="Back to top"
          >
            {Ic.up}
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
