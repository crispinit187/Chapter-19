import { motion } from 'framer-motion'

const ease = [0.22, 1, 0.36, 1]
const FLAP = 'M8 132 H312 L173 243 Q160 253 147 243 Z'

// A paper envelope with a wax seal. Opening it breaks the seal, lifts the flap and draws the letter out.
export default function Envelope({ opening, onOpen }) {
  return (
    <motion.button key="env" className="envelope" onClick={onOpen} aria-label="Open your letter"
      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40, scale: 0.96 }} transition={{ duration: 0.7, ease }}>
      <svg viewBox="0 0 320 350" aria-hidden="true">
        <defs>
          <linearGradient id="env-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbeee6" /><stop offset="1" stopColor="#ecd5cb" /></linearGradient>
          <linearGradient id="env-inside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9a29a" /><stop offset="1" stopColor="#e3c6bd" /></linearGradient>
          <radialGradient id="env-wax" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stopColor="#c43d66" /><stop offset="1" stopColor="#6f1232" /></radialGradient>
          <filter id="env-grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" /><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0.16 0" /><feComposite in2="SourceGraphic" operator="in" /><feBlend in2="SourceGraphic" mode="multiply" /></filter>
          <filter id="env-shade" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#3a0a1c" floodOpacity="0.28" /></filter>
        </defs>
        <rect x="8" y="132" width="304" height="200" rx="6" fill="url(#env-inside)" filter="url(#env-shade)" />
        <motion.path d={FLAP} fill="url(#env-inside)" style={{ originY: 0 }} initial={{ scaleY: 0 }} animate={{ scaleY: opening ? -1 : 0 }} transition={{ delay: opening ? 0.75 : 0, duration: 0.4, ease: 'easeOut' }} />
        <motion.g animate={{ y: opening ? -105 : 0 }} transition={{ delay: opening ? 1.15 : 0, duration: 1.1, ease }}>
          <rect x="24" y="142" width="272" height="180" rx="3" fill="#fffaf6" filter="url(#env-shade)" />
          {[172, 192, 212, 232].map((y, i) => <rect key={y} x="46" y={y} width={[120, 228, 214, 170][i]} height="3" rx="1.5" fill="#c99aa8" opacity="0.55" />)}
        </motion.g>
        <g filter="url(#env-grain)">
          <path d="M8 138 L150 240 L8 332 Z" fill="#efdad1" />
          <path d="M312 138 L170 240 L312 332 Z" fill="#efdad1" />
          <path d="M8 332 L144 228 Q160 217 176 228 L312 332 Z" fill="url(#env-paper)" filter="url(#env-shade)" />
        </g>
        <motion.g style={{ originY: 0 }} animate={{ scaleY: opening ? 0 : 1 }} transition={{ delay: opening ? 0.35 : 0, duration: 0.4, ease: 'easeIn' }}>
          <path d={FLAP} fill="url(#env-paper)" filter="url(#env-shade)" />
        </motion.g>
        <motion.g animate={{ opacity: opening ? 0 : 1, scale: opening ? 1.35 : 1 }} transition={{ duration: 0.4 }}>
          <path d="M160 218 C174 217 185 226 188 236 C192 249 184 265 172 270 C160 276 142 272 136 260 C129 249 132 233 141 225 C147 219 153 218 160 218 Z" fill="url(#env-wax)" filter="url(#env-shade)" />
          <circle cx="160" cy="246" r="19" fill="none" stroke="#f4a9c0" strokeOpacity="0.35" strokeWidth="1.5" />
          <path d="M160 258 C148 250 147 238 154 237 C158 236 160 240 160 242 C160 240 162 236 166 237 C173 238 172 250 160 258 Z" fill="#f4a9c0" opacity="0.85" />
        </motion.g>
        <motion.text x="160" y="310" textAnchor="middle" className="env-name" animate={{ opacity: opening ? 0 : 1 }}>For Sikuka</motion.text>
      </svg>
      <motion.span animate={{ opacity: opening ? 0 : 1 }}>Tap the seal to open</motion.span>
    </motion.button>
  )
}
