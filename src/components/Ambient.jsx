import { useEffect, useRef } from 'react'

// Butterflies and rose petals, painted on a canvas so they can flap, tumble and drift.
function wing() {
  const c = document.createElement('canvas')
  c.width = 200; c.height = 260
  const g = c.getContext('2d')
  const upper = new Path2D('M4 130 C30 40 120 -8 192 14 C206 60 170 128 4 138 Z')
  const lower = new Path2D('M4 134 C90 132 160 162 148 214 C128 268 52 240 4 148 Z')
  for (const shape of [lower, upper]) {
    const fill = g.createRadialGradient(10, 134, 10, 10, 134, 210)
    fill.addColorStop(0, '#5a1232'); fill.addColorStop(0.28, '#d8497c'); fill.addColorStop(0.68, '#f7a8c2'); fill.addColorStop(1, '#3a0a22')
    g.fillStyle = fill; g.fill(shape)
    g.save(); g.clip(shape)
    g.strokeStyle = 'rgba(50,5,28,0.55)'; g.lineWidth = 1.6
    for (let i = 0; i < 11; i++) {
      g.beginPath(); g.moveTo(6, 136)
      g.quadraticCurveTo(80, 20 + i * 24, 205, -30 + i * 32); g.stroke()
    }
    g.restore()
    g.strokeStyle = '#2b0618'; g.lineWidth = 7; g.stroke(shape)
  }
  g.fillStyle = 'rgba(255,245,248,0.9)'
  for (const [x, y] of [[182, 30], [180, 56], [168, 80], [150, 98], [138, 210], [118, 230], [144, 188]]) { g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill() }
  return c
}

function petal(tone) {
  const c = document.createElement('canvas')
  c.width = 80; c.height = 90
  const g = c.getContext('2d')
  const shape = new Path2D('M40 86 C2 62 -4 22 22 8 C32 2 38 12 40 14 C43 8 54 0 64 10 C86 30 74 66 40 86 Z')
  const fill = g.createLinearGradient(12, 6, 60, 86)
  fill.addColorStop(0, tone[0]); fill.addColorStop(1, tone[1])
  g.fillStyle = fill; g.fill(shape)
  g.save(); g.clip(shape)
  g.strokeStyle = 'rgba(120,20,60,0.18)'
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(40, 86); g.quadraticCurveTo(40 + i * 8, 50, 40 + i * 13, 8); g.stroke() }
  g.restore()
  return c
}

export default function Ambient() {
  const ref = useRef(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current, g = canvas.getContext('2d')
    const wingImg = wing()
    const petals = [['#ffdbe6', '#d9668d'], ['#f6a6be', '#a82e58'], ['#fff2f4', '#eeb1c3']].map(petal)
    let w = 0, h = 0, raf = 0
    const size = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth; h = window.innerHeight
      canvas.width = w * d; canvas.height = h * d
      g.setTransform(d, 0, 0, d, 0, 0)
    }
    size()
    window.addEventListener('resize', size)
    const falling = Array.from({ length: 16 }, (_, i) => ({ x: Math.random(), phase: Math.random() * 9, speed: 22 + Math.random() * 26, s: 0.22 + Math.random() * 0.2, img: petals[i % 3] }))
    const flyers = Array.from({ length: 3 }, (_, i) => ({ phase: i * 2.3, s: 0.14 + i * 0.03, a: 0.11 + i * 0.025, b: 0.17 - i * 0.03 }))
    const draw = (ms) => {
      const t = ms / 1000
      g.clearRect(0, 0, w, h)
      for (const p of falling) {
        const y = ((t * p.speed + p.phase * 140) % (h + 80)) - 40
        g.save()
        g.translate(p.x * w + Math.sin(t * 0.7 + p.phase) * 36, y)
        g.rotate(t * 0.5 + p.phase)
        g.scale(p.s * Math.cos(t * 1.4 + p.phase), p.s)
        g.globalAlpha = 0.85
        g.drawImage(p.img, -40, -45)
        g.restore()
      }
      for (const b of flyers) {
        const at = (u) => [w * (0.5 + 0.46 * Math.sin(u * b.a * 2 + b.phase)), h * (0.5 + 0.4 * Math.sin(u * b.b * 2 + b.phase * 1.7))]
        const [x, y] = at(t), [nx, ny] = at(t + 0.1)
        const flap = 0.2 + 0.8 * Math.abs(Math.cos(t * 9 + b.phase * 3))
        g.save()
        g.translate(x, y + Math.sin(t * 9 + b.phase * 3) * 3)
        g.rotate(Math.atan2(ny - y, nx - x) + Math.PI / 2)
        g.scale(b.s, b.s)
        for (const side of [-1, 1]) { g.save(); g.scale(side * flap, 1); g.drawImage(wingImg, 0, -130); g.restore() }
        g.fillStyle = '#2b0618'
        g.beginPath(); g.ellipse(0, 8, 8, 58, 0, 0, 7); g.fill()
        g.strokeStyle = '#2b0618'; g.lineWidth = 4
        for (const side of [-1, 1]) { g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(side * 12, -92, side * 40, -108); g.stroke() }
        g.restore()
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size) }
  }, [])
  return <canvas ref={ref} className="ambient" aria-hidden="true" />
}
