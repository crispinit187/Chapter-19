import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { COUNTDOWN_ON, PREVIEW_KEY, UNLOCK_AT } from '../data'
import Crown from './Crown'

const preview = new URLSearchParams(window.location.search).get('preview') === PREVIEW_KEY
const remaining = () => (preview || !COUNTDOWN_ON ? 0 : Math.max(0, UNLOCK_AT - Date.now()))

export default function Gate({ onOpen }) {
  const [left, setLeft] = useState(remaining)

  useEffect(() => {
    const t = setInterval(() => setLeft(remaining()), 250)
    return () => clearInterval(t)
  }, [])

  const s = Math.ceil(left / 1000)
  const parts = [['hours', Math.floor(s / 3600)], ['minutes', Math.floor(s / 60) % 60], ['seconds', s % 60]]

  return (
    <motion.div className="gate" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.9 }}>
      <div className="gate-card glass">
        <div className="gate-crown"><Crown size={96} /></div>
        <AnimatePresence mode="wait">
          {left > 0 ? (
            <motion.div key="wait" exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.6 }}>
              <p className="eyebrow">Something is waiting for you,</p>
              <h1 className="script gate-name">Princess Siku</h1>
              <div className="count-row" role="timer">
                {parts.map(([label, v]) => (
                  <div key={label} className="count-box">
                    <span>{String(v).padStart(2, '0')}</span>
                    <small>{label}</small>
                  </div>
                ))}
              </div>
              <p className="gate-note">The royal gates open at midnight.</p>
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
              <p className="eyebrow">The clock has struck twelve</p>
              <h1 className="script gate-name">It’s your day</h1>
              <button className="btn" onClick={onOpen}>Open Chapter 19 💌</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
