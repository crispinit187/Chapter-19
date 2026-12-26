import { motion } from 'framer-motion'
import cover from '../media/photos/00-us.jpg'

// A little record player: the disc turns and the bars dance while the song plays.
export default function Player({ title, playing, onToggle }) {
  return (
    <motion.button className={`player${playing ? ' on' : ''}`} onClick={onToggle} aria-label={playing ? 'Pause music' : 'Play music'}
      initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
      <span className="disc"><img src={cover} alt="" /></span>
      <span className="track"><strong>{title}</strong><small>{playing ? 'Playing our song' : 'Tap to play'}</small></span>
      <span className="bars" aria-hidden="true"><i /><i /><i /><i /></span>
    </motion.button>
  )
}
