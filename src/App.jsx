import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import Background from './components/Background'
import Ambient from './components/Ambient'
import Gate from './components/Gate'
import Player from './components/Player'
import Map, { ROOMS } from './components/Map'
import { Cake, Story, World, Wall, Poem, Numbers, Lanterns, Gallery, Letter } from './components/Sections'
import { OurStory, Tales, OpenWhen, Reasons, Quiz } from './components/More'
import ourSong from './media/song/beauty-and-the-beast.mp3'
import letterSong from './media/song/i-see-the-light.mp3'

// Our song plays everywhere. The letter has its own.
const OUR_SONG = { src: ourSong, title: 'Beauty and the Beast' }
const LETTER_SONG = { src: letterSong, title: 'I See the Light' }
const LOUD = 0.7

const INSIDE = {
  story: <><OurStory /><Story /></>,
  gallery: <Gallery />,
  letters: <OpenWhen />,
  tales: <Tales />,
  words: <><Wall /><Poem /><Numbers /></>,
  you: <><World /><Reasons /></>,
  games: <Quiz />,
  wishes: <Cake />,
  lanterns: <Lanterns />,
  letter: <Letter />,
}

// The room is kept in the address (#story), so the phone's back button returns to the map.
const roomNow = () => (window.location.hash.slice(1) in INSIDE ? window.location.hash.slice(1) : '')

export default function App() {
  const [entered, setEntered] = useState(false)
  const [room, setRoom] = useState(roomNow)
  const [visited, setVisited] = useState([])
  const [playing, setPlaying] = useState(false)
  const audio = useRef(null)
  const loaded = useRef(OUR_SONG.src)
  const level = useRef(0)
  const times = useRef({})
  const track = room === 'letter' ? LETTER_SONG : OUR_SONG

  // Fade the current song out, change over, then fade the new one in.
  // (iPhones ignore volume, so there it simply changes over.)
  useEffect(() => {
    const a = audio.current
    if (!entered) return
    const timer = setInterval(() => {
      if (loaded.current !== track.src) {
        level.current = Math.max(0, level.current - 0.1)
        a.volume = level.current
        if (level.current > 0 && !a.paused) return
        const wasPlaying = !a.paused
        times.current[loaded.current] = a.currentTime
        loaded.current = track.src
        level.current = 0
        a.src = track.src
        a.currentTime = times.current[track.src] || 0
        if (wasPlaying) a.play().catch(() => {})
      } else {
        level.current = Math.min(LOUD, level.current + 0.05)
        a.volume = level.current
        if (level.current >= LOUD) clearInterval(timer)
      }
    }, 100)
    return () => clearInterval(timer)
  }, [track, entered])

  useEffect(() => { document.body.style.overflow = entered ? '' : 'hidden' }, [entered])
  useEffect(() => {
    const sync = () => setRoom(roomNow())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const open = () => {
    setEntered(true)
    window.scrollTo(0, 0)
    // Starting the song inside her tap is what lets phones play it.
    audio.current.volume = 0
    audio.current.play().catch(() => {})
  }
  const go = (id) => {
    if (id) setVisited((v) => (v.includes(id) ? v : [...v, id]))
    window.location.hash = id
  }
  // If she turns the sound on for one of the videos, the song waits for it to finish.
  useEffect(() => {
    let waiting = false
    const check = (e) => {
      const v = e.target, a = audio.current
      if (!a || v.tagName !== 'VIDEO') return
      if (!v.paused && !v.muted) {
        if (!a.paused) { waiting = true; a.pause() }
      } else if (waiting) { waiting = false; a.play().catch(() => {}) }
    }
    const events = ['play', 'pause', 'volumechange', 'emptied']
    events.forEach((n) => document.addEventListener(n, check, true))
    const back = () => { if (waiting) { waiting = false; audio.current?.play().catch(() => {}) } }
    window.addEventListener('hashchange', back)
    return () => { events.forEach((n) => document.removeEventListener(n, check, true)); window.removeEventListener('hashchange', back) }
  }, [])
  const toggle = () => (audio.current.paused ? audio.current.play() : audio.current.pause())
  const next = ROOMS[(ROOMS.findIndex((r) => r.id === room) + 1) % ROOMS.length]

  return (
    <MotionConfig reducedMotion="user">
      <Background />
      <Ambient />
      <audio ref={audio} src={OUR_SONG.src} loop preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <AnimatePresence>{!entered && <Gate onOpen={open} />}</AnimatePresence>
      {entered && (
        <main>
          <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
            <motion.div key={room || 'map'} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
              {room ? (
                <>
                  <nav className="room-bar"><button className="btn ghost" onClick={() => go('')}>Back to the map</button></nav>
                  {INSIDE[room]}
                  <div className="room-end">
                    <button className="btn ghost" onClick={() => go('')}>Back to the map</button>
                    {room !== 'letter' && <button className="btn" onClick={() => go(next.id)}>Next: {next.name}</button>}
                  </div>
                </>
              ) : (
                <>
                  <Map visited={visited} onEnter={go} />
                  <footer className="footer">To be continued, in every chapter after this one.</footer>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <Player title={track.title} playing={playing} onToggle={toggle} />
        </main>
      )}
    </MotionConfig>
  )
}
