import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LETTER, chats, herWorld, moments, numbers, wishes } from '../data'
import Envelope from './Envelope'
import Section from './Section'

const Cake3D = lazy(() => import('./Cake3D'))
import { clean } from '../clean'

const load = (glob) => Object.keys(glob).sort().map((k) => glob[k])
const photos = load(import.meta.glob('../media/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', { eager: true, query: '?url', import: 'default' }))
const videos = load(import.meta.glob('../media/videos/*.mp4', { eager: true, query: '?url', import: 'default' }))

const rise = (i = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.7, delay: i * 0.07 },
})

export function Cake() {
  const [out, setOut] = useState(() => new Set())
  const done = out.size === 19
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  // One candle after another, like a long breath going round the cake.
  const blowAll = () => {
    timers.current.forEach(clearTimeout)
    timers.current = Array.from({ length: 19 }, (_, i) => setTimeout(() => blow(i), i * 150))
  }
  const blow = (i) => setOut((prev) => new Set(prev).add(i))
  return (
    <Section id="cake" eyebrow={done ? 'Your wish is on its way' : 'Make a wish, then tap the candles'} title={done ? 'Happy 19th' : 'Nineteen Candles'}>
      <div className="cake">
        <Suspense fallback={<div className="cake3d" />}><Cake3D out={out} onBlow={blow} /></Suspense>
        <button className={`btn ${done ? 'ghost' : ''}`} onClick={() => (done ? setOut(new Set()) : blowAll())}>
          {done ? 'Light them again' : 'Blow them all out'}
        </button>
      </div>
    </Section>
  )
}

export function Story() {
  return (
    <Section id="story" eyebrow="24 months, 24 little moments" title="Month By Month">
      <ol className="timeline">
        {moments.map(([when, title, who, quote]) => (
          <motion.li key={when} className="glass moment" {...rise()}>
            <p className="when">{when}</p>
            <h3>{title}</h3>
            <p className="quote">“{clean(quote)}”</p>
            <p className="who">{who}</p>
          </motion.li>
        ))}
      </ol>
    </Section>
  )
}

export function World() {
  return (
    <Section id="world" eyebrow="The things that are so very you" title="Her World">
      <div className="cards">
        {herWorld.map(([, title, text], i) => (
          <motion.div key={title} className="glass card" {...rise(i % 3)}>
            <h3>{title}</h3><p>{text}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

export function Wall() {
  return (
    <Section id="wall" eyebrow="Straight from our chat" title="Little Conversations">
      <div className="cards">
        {chats.map((c, i) => (
          <motion.div key={c.date + i} className="glass chat" {...rise(i % 3)}>
            <p className="when">{c.date}</p>
            {c.lines.map(([who, text]) => <p key={text} className={`bubble ${who}`}>{clean(text)}</p>)}
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

export function Poem() {
  return (
    <Section id="poem" eyebrow="You sent me this in August 2025" title="Fifty Ways">
      <motion.blockquote className="glass poem" {...rise()}>
        I love the way you treat me,<br />With kindness in your hands…
      </motion.blockquote>
    </Section>
  )
}

export function Numbers() {
  return (
    <Section id="numbers" eyebrow="If love could be counted" title="Us In Numbers">
      <div className="numbers">
        {numbers.map(([n, label], i) => (
          <motion.div key={label} className="glass number" {...rise(i)}><strong>{n}</strong><span>{label}</span></motion.div>
        ))}
      </div>
    </Section>
  )
}

export function Lanterns() {
  const [sent, setSent] = useState(0)
  return (
    <Section id="lanterns" eyebrow="Inspired by your favourite lanterns song" title="Lantern Night">
      <div className="sky glass">
        {wishes.slice(0, sent).map((w, i) => (
          <motion.span key={w} className="lantern" style={{ left: `${8 + ((i * 29) % 78)}%` }}
            initial={{ bottom: '0%', opacity: 0 }} animate={{ bottom: `${38 + ((i * 17) % 45)}%`, opacity: 1 }}
            transition={{ duration: 3.5, ease: 'easeOut' }} />
        ))}
        <div className="sky-foot">
          <AnimatePresence mode="wait">
            <motion.p key={sent} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              {sent ? wishes[sent - 1] : 'Each lantern carries a wish for you.'}
            </motion.p>
          </AnimatePresence>
          <button className="btn" onClick={() => setSent(sent === wishes.length ? 0 : sent + 1)}>
            {sent === wishes.length ? 'Release them again' : 'Release a lantern'}
          </button>
        </div>
      </div>
    </Section>
  )
}

export function Gallery() {
  return (
    <Section id="gallery" eyebrow="Photos and little videos" title="Us">
      <div className="gallery">
        {photos.map((src, i) => (
          <motion.img key={src} src={src} alt="A memory of Siku" loading="lazy" {...rise(i % 3)} />
        ))}
        {videos.map((src) => (
          <video key={src} src={src} autoPlay muted loop playsInline controls />
        ))}
      </div>
    </Section>
  )
}

export function Letter() {
  const [open, setOpen] = useState(false)
  const [opening, setOpening] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  // Let the envelope finish opening before the letter takes its place.
  const openLetter = () => {
    if (opening) return
    setOpening(true)
    timer.current = setTimeout(() => setOpen(true), 2600)
  }
  const paragraphs = LETTER.length ? LETTER : ['Your letter is on its way, my princess. Come back soon.']
  return (
    <Section id="letter" eyebrow="One last surprise" title="A Letter For You">
      <div className="letter-wrap">
        <AnimatePresence mode="wait">
          {!open ? (
            <Envelope key="env" opening={opening} onOpen={openLetter} />
          ) : (
            <motion.div key="letter" className="letter glass" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
              <h3 className="script">My dearest Sikuka,</h3>
              {paragraphs.map((p) => <p key={p}>{p}</p>)}
              <p className="sign script">Forever yours,<br />Crispin</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Section>
  )
}
