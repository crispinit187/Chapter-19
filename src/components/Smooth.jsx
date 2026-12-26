import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const ease = [0.22, 1, 0.36, 1]

// Cross-fades whatever changes inside it, and eases the box to its new height so nothing jumps.
export default function Smooth({ id, children }) {
  const inner = useRef(null)
  const [height, setHeight] = useState('auto')
  useEffect(() => {
    const watch = new ResizeObserver(() => setHeight(inner.current.offsetHeight))
    watch.observe(inner.current)
    return () => watch.disconnect()
  }, [])
  return (
    <motion.div className="smooth" initial={false} animate={{ height }} transition={{ duration: 0.55, ease }}>
      <div ref={inner} className="smooth-inner">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={id} initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }} transition={{ duration: 0.45, ease }}>
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
