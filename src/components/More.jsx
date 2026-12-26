import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { chapters, openWhen, quiz, reasons, tales } from '../story'
import Section from './Section'
import Smooth from './Smooth'
import { clean } from '../clean'

const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.4 } }
const rise = { initial: { opacity: 0, y: 40, scale: 0.96 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 30, scale: 0.97 }, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }

function Reader({ title, lines, onClose }) {
  return (
    <motion.div className="reader" {...fade} onClick={onClose}>
      <motion.div {...rise} className="reader-card" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h3 className="script">{title}</h3>
        {lines.map((l) => <p key={l}>{l}</p>)}
        <button className="btn" onClick={onClose}>Close</button>
      </motion.div>
    </motion.div>
  )
}

export function OurStory() {
  const [i, setI] = useState(0)
  const c = chapters[i]
  return (
    <Section id="our-story" eyebrow="The true one" title="Our Story">
      <div className="book glass">
        <Smooth id={i}>
            <p className="eyebrow">{c.kicker}</p>
            <h3 className="script">{c.title}</h3>
            {c.text.map((p) => <p key={p}>{clean(p)}</p>)}
        </Smooth>
        <div className="pager">
          <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
          <span>{i + 1} of {chapters.length}</span>
          <button className="btn" disabled={i === chapters.length - 1} onClick={() => setI(i + 1)}>Turn page</button>
        </div>
      </div>
    </Section>
  )
}

function Shelf({ id, eyebrow, title, items }) {
  const [open, setOpen] = useState(null)
  const [seen, setSeen] = useState([])
  return (
    <Section id={id} eyebrow={eyebrow} title={title}>
      <div className="shelf">
        {items.map((it, n) => (
          <button key={it.label} className={`tile glass${seen.includes(n) ? ' seen' : ''}`} onClick={() => { setOpen(n); setSeen([...seen, n]) }}>
            <span className="tile-num">{n + 1}</span><span>{it.label}</span><span className="tile-cta">Click</span>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {open !== null && <Reader title={items[open].heading} lines={items[open].lines} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </Section>
  )
}

export const Tales = () => <Shelf id="tales" eyebrow="Bedtime reading" title="Fairytales" items={tales.map((t) => ({ label: t.title, heading: t.title, lines: t.text }))} />

export const OpenWhen = () => <Shelf id="letters" eyebrow="Keep these for later" title="Open When" items={openWhen.map(([, when, lines]) => ({ label: `Open when ${when}`, heading: `When ${when}`, lines }))} />

export function Reasons() {
  const [n, setN] = useState(1)
  return (
    <Section id="reasons" eyebrow="One for every year" title="19 Reasons">
      <ol className="reasons">
        {reasons.slice(0, n).map((r) => <motion.li key={r} className="glass" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>{r}</motion.li>)}
      </ol>
      {n < reasons.length && <button className="btn" onClick={() => setN(n + 1)}>Show me another</button>}
    </Section>
  )
}

export function Quiz() {
  const [q, setQ] = useState(0)
  const [score, setScore] = useState(0)
  const [tried, setTried] = useState([])
  const done = q === quiz.length
  const [question, options, answer] = done ? ['', [], 0] : quiz[q]
  const solved = tried.includes(answer)
  // A wrong answer can be tried again; only a first-time right answer scores.
  const choose = (k) => {
    if (solved || tried.includes(k)) return
    if (k === answer && tried.length === 0) setScore(score + 1)
    setTried([...tried, k])
  }
  return (
    <Section id="quiz" eyebrow="A small examination" title="How Well Do You Remember?">
      <div className="book glass">
        <Smooth id={q}>
          {done ? (
            <>
              <h3 className="script">{score} out of {quiz.length}</h3>
              <p>{score === quiz.length ? 'Full marks. Counsel remembers everything.' : 'You passed anyway. The examiner is in love with the candidate.'}</p>
              <button className="btn" onClick={() => { setQ(0); setScore(0); setTried([]) }}>Try again</button>
            </>
          ) : (
            <>
              <p className="eyebrow">Question {q + 1} of {quiz.length}</p>
              <p>{question}</p>
              <div className="options">
                {options.map((o, k) => (
                  <motion.button key={o} className={`option${tried.includes(k) ? (k === answer ? ' right' : ' wrong') : ''}`}
                    animate={{ x: tried.includes(k) && k !== answer ? [0, -9, 8, -5, 3, 0] : 0 }} transition={{ duration: 0.5 }}
                    whileTap={{ scale: 0.97 }} onClick={() => choose(k)}>{o}</motion.button>
                ))}
              </div>
              <AnimatePresence mode="wait">
                {tried.length > 0 && (
                  <motion.div key={solved ? 'next' : 'again'} {...fade}>
                    {solved
                      ? <button className="btn" onClick={() => { setQ(q + 1); setTried([]) }}>Next</button>
                      : <p>Not that one. Try another.</p>}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </Smooth>
      </div>
    </Section>
  )
}
