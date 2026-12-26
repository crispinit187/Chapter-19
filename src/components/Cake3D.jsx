import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Buttercream texture: soft horizontal strokes from a palette knife.
function cream(base) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  g.fillStyle = base
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 700; i++) {
    g.strokeStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(150,60,90,0.07)'
    g.lineWidth = 2 + Math.random() * 9
    const y = Math.random() * 512, x = Math.random() * 512
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 60, y + (Math.random() - 0.5) * 10, x + 130, y); g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

function smokeTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,240,245,0.8)'); r.addColorStop(1, 'rgba(255,240,245,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

// Once every candle is out, petals rain over the cake.
function Celebration({ on }) {
  const group = useRef(null)
  const since = useRef(0)
  const bits = useMemo(() => Array.from({ length: 90 }, (_, i) => ({ x: (Math.random() - 0.5) * 4, z: (Math.random() - 0.5) * 3, delay: Math.random() * 2.5, speed: 0.6 + Math.random() * 0.6, spin: 1 + Math.random() * 3, color: ['#ffd9e4', '#f08cad', '#c94f74', '#fff6f8'][i % 4] })), [])
  useFrame((_, dt) => {
    since.current = on ? since.current + dt : 0
    group.current.children.forEach((m, i) => {
      const b = bits[i], age = since.current - b.delay
      m.visible = on && age > 0
      const y = 3.6 - (((age * b.speed) % 4) + 4) % 4
      m.position.set(b.x + Math.sin(age * 1.5 + i) * 0.2, y, b.z)
      m.rotation.set(age * b.spin, age * b.spin * 0.6, i)
    })
  })
  return (
    <group ref={group}>
      {bits.map((b, i) => <mesh key={i} visible={false} scale={[0.07, 0.095, 0.07]}><circleGeometry args={[1, 10]} /><meshBasicMaterial color={b.color} side={THREE.DoubleSide} /></mesh>)}
    </group>
  )
}

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,220,170,0.9)'); r.addColorStop(0.3, 'rgba(255,150,80,0.35)'); r.addColorStop(1, 'rgba(255,120,60,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

const ring = (n, radius, y) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2
  return [Math.cos(a) * radius, y, Math.sin(a) * radius]
})

function Tier({ y, radius, height, map }) {
  const drips = useMemo(() => ring(34, radius + 0.005, 0).map((p, i) => ({ p, len: 0.1 + ((i * 7) % 5) * 0.06 })), [radius])
  const icing = <meshPhysicalMaterial color="#fff4ee" roughness={0.28} clearcoat={0.6} />
  return (
    <group position={[0, y, 0]}>
      <mesh><cylinderGeometry args={[radius, radius, height, 96]} /><meshPhysicalMaterial map={map} roughness={0.55} sheen={0.6} sheenColor="#ffd9e6" /></mesh>
      <mesh position={[0, height / 2, 0]}><cylinderGeometry args={[radius + 0.02, radius + 0.02, 0.09, 96]} />{icing}</mesh>
      {drips.map(({ p, len }, i) => (
        <mesh key={i} position={[p[0], height / 2 - len / 2, p[2]]}><capsuleGeometry args={[0.045, len, 6, 12]} />{icing}</mesh>
      ))}
      {ring(56, radius + 0.03, -height / 2 + 0.06).map((p, i) => (
        <mesh key={i} position={p}><sphereGeometry args={[0.062, 20, 20]} /><meshPhysicalMaterial color="#fbeae4" roughness={0.18} metalness={0.15} clearcoat={1} /></mesh>
      ))}
    </group>
  )
}

function Rose({ position, scale = 1, color }) {
  // Overlapping cupped petals, tighter towards the middle.
  const petals = useMemo(() => Array.from({ length: 18 }, (_, i) => ({ a: i * 2.4, r: 0.02 + i * 0.007, tilt: 0.15 + i * 0.045, s: 0.09 + i * 0.006 })), [])
  return (
    <group position={position} scale={scale}>
      {petals.map((q, i) => (
        <group key={i} rotation={[0, q.a, 0]}>
          <mesh position={[0, -i * 0.003, q.r]} rotation={[q.tilt, 0, 0]}>
            <sphereGeometry args={[q.s, 18, 12, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.25, Math.PI * 0.5]} />
            <meshStandardMaterial color={color} roughness={0.7} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Candle({ position, out, onBlow, glow, smoke, seed }) {
  const flame = useRef(null)
  const puffs = useRef(null)
  const life = useRef({ flame: 1, smoke: 9 })
  useFrame(({ clock }, dt) => {
    const f = flame.current, l = life.current
    const t = clock.elapsedTime * 9 + seed
    l.flame = THREE.MathUtils.damp(l.flame, out ? 0 : 1, out ? 4 : 6, dt)
    l.smoke = out ? l.smoke + dt : 0
    const k = l.flame, gust = out ? k * (1 - k) * 4 : 0
    f.visible = k > 0.02
    f.scale.set((1 + Math.sin(t * 1.3) * 0.07) * k, (1 + Math.sin(t) * 0.14) * k * (1 + gust * 0.5), k)
    f.rotation.z = Math.sin(t * 0.7) * 0.08 + gust * 0.9
    puffs.current.children.forEach((puff, i) => {
      const age = l.smoke - 0.35 - i * 0.22
      const on = out && age > 0 && age < 2.2
      puff.visible = on
      if (!on) return
      puff.position.set(Math.sin(age * 3 + seed + i) * 0.07 * age, 0.5 + age * 0.38, 0)
      puff.scale.setScalar(0.08 + age * 0.16)
      puff.material.opacity = 0.45 * (1 - age / 2.2)
    })
  })
  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onBlow() }}>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.028, 0.028, 0.44, 16]} /><meshPhysicalMaterial color="#fff1ea" roughness={0.4} /></mesh>
      {/* a wider invisible target so it is easy to tap */}
      <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.11, 0.11, 0.6, 8]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
      <group ref={flame} position={[0, 0.5, 0]}>
          <mesh scale={[1, 2.1, 1]}><sphereGeometry args={[0.038, 16, 16]} /><meshBasicMaterial color="#ffd08a" toneMapped={false} /></mesh>
          <sprite scale={[0.42, 0.52, 1]}><spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      </group>
      <group ref={puffs}>
        {[0, 1, 2, 3].map((i) => <sprite key={i} visible={false}><spriteMaterial map={smoke} transparent depthWrite={false} /></sprite>)}
      </group>
    </group>
  )
}

function Scene({ out, onBlow }) {
  const low = useMemo(() => cream('#e7a3b8'), [])
  const high = useMemo(() => cream('#f3c3d0'), [])
  const glow = useMemo(glowTexture, [])
  const smoke = useMemo(smokeTexture, [])
  const candleLight = useRef(null)
  const wishLight = useRef(null)
  const cake = useRef(null)
  // The candlelight fades slowly and a soft pink light takes its place, so the room never drops into dark.
  useFrame(({ clock }, dt) => {
    cake.current.rotation.y = Math.sin(clock.elapsedTime * 0.25) * 0.35
    candleLight.current.intensity = THREE.MathUtils.damp(candleLight.current.intensity, ((19 - out.size) / 19) * 5, 1.5, dt)
    wishLight.current.intensity = THREE.MathUtils.damp(wishLight.current.intensity, (out.size / 19) * 5, 1.5, dt)
  })
  return (
    <group ref={cake} position={[0, -0.75, 0]}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 4]} intensity={1.7} color="#fff2ea" />
      <directionalLight position={[-4, 2, -2]} intensity={0.6} color="#ff9fc0" />
      <pointLight ref={candleLight} position={[0, 2.1, 0]} intensity={5} color="#ffb066" />
      <pointLight ref={wishLight} position={[0, 2.6, 1.4]} intensity={0} color="#ffb7cf" />
      <Celebration on={out.size === 19} />
      <mesh position={[0, -0.08, 0]}><cylinderGeometry args={[1.85, 1.75, 0.08, 96]} /><meshPhysicalMaterial color="#f7eef0" roughness={0.12} clearcoat={1} /></mesh>
      <mesh position={[0, -0.3, 0]}><cylinderGeometry args={[0.35, 0.7, 0.38, 64]} /><meshPhysicalMaterial color="#f7eef0" roughness={0.15} clearcoat={1} /></mesh>
      <Tier y={0.4} radius={1.5} height={0.8} map={low} />
      <Tier y={1.15} radius={1.0} height={0.68} map={high} />
      {ring(19, 0.78, 1.53).map((p, i) => <Candle key={i} seed={i * 1.7} position={p} glow={glow} smoke={smoke} out={out.has(i)} onBlow={() => onBlow(i)} />)}
      <Rose position={[0, 1.62, 0]} scale={1.5} color="#c94f74" />
      <Rose position={[0.3, 1.58, 0.14]} color="#f6d5dd" />
      <Rose position={[-0.24, 1.58, 0.22]} color="#e58aa6" />
      <Rose position={[0.62, 0.9, 1.06]} scale={1.25} color="#c94f74" />
      <Rose position={[0.92, 0.88, 0.86]} color="#f6d5dd" />
    </group>
  )
}

export default function Cake3D({ out, onBlow }) {
  return (
    <div className="cake3d">
      <Canvas camera={{ position: [0, 2.7, 6.3], fov: 38 }} dpr={[1, 2]} onCreated={({ camera }) => camera.lookAt(0, 0.1, 0)}>
        <Scene out={out} onBlow={onBlow} />
      </Canvas>
    </div>
  )
}
