import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { DoubleSide, MathUtils, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three'
import Stage from './Stage.jsx'
import { sliceGeometry } from './pizzaGeometry.js'

const FLAT_AND_ROUND = new Set([
  'margherita', 'corn-capsicum', 'paneer-tikka', 'mushroom-olive', 'pepperoni',
  'chicken-tikka', 'tomato-rocket', 'four-cheese', 'garlic-bread',
])
const HAS_DEPTH = new Set([
  'cola', 'lime-soda', 'mango-lassi', 'iced-coffee', 'breadsticks', 'calzone',
  'lava-cake', 'tiramisu', 'herb-dip',
])

export const hasModel = (key) => FLAT_AND_ROUND.has(key) || HAS_DEPTH.has(key)

function useColourTexture(key) {
  const texture = useLoader(TextureLoader, `/food/${key}.webp`)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/** Follows the pointer while dragging, otherwise sways or turns slowly by itself. */
function Turntable({ children, limit = Infinity, still, tilt = 0 }) {
  const group = useRef(null)
  const drag = useRef({ active: false, x: 0, angle: 0, idle: 0 })
  const canvas = useThree((state) => state.gl.domElement)

  useEffect(() => {
    const state = drag.current
    const down = (event) => {
      state.active = true
      state.x = event.clientX
      canvas.setPointerCapture(event.pointerId)
    }
    const move = (event) => {
      if (!state.active) return
      state.angle = MathUtils.clamp(state.angle + (event.clientX - state.x) * 0.01, -limit, limit)
      state.x = event.clientX
    }
    const up = () => {
      state.active = false
      state.idle = 0
    }
    const listeners = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up }
    Object.entries(listeners).forEach(([name, handler]) => canvas.addEventListener(name, handler))
    return () => Object.entries(listeners).forEach(([name, handler]) => canvas.removeEventListener(name, handler))
  }, [canvas, limit])

  useFrame((_, delta) => {
    const state = drag.current
    if (!state.active && !still) {
      state.idle += delta
      if (limit === Infinity) state.angle += delta * 0.25
      else state.angle = MathUtils.damp(state.angle, Math.sin(state.idle * 0.9) * limit * 0.6, 2, delta)
    }
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, state.angle, 10, delta)
  })

  return (
    <group rotation-x={tilt}>
      <group ref={group}>{children}</group>
    </group>
  )
}

function RoundFood({ imageKey }) {
  const texture = useColourTexture(imageKey)
  const [top, side] = useMemo(() => sliceGeometry(0, Math.PI * 2, [0, 0], 0.945), [])
  return (
    <group position-z={-0.1}>
      <mesh geometry={top}>
        <meshStandardMaterial map={texture} bumpMap={texture} bumpScale={1.6} roughness={0.62} />
      </mesh>
      <mesh geometry={side}>
        <meshStandardMaterial color="#d9954a" roughness={0.9} side={DoubleSide} />
      </mesh>
    </group>
  )
}

const GRID = 95

/** Pushes a flat photo forward using a depth picture: the brighter the pixel, the closer it is. */
function ReliefFood({ imageKey }) {
  const texture = useColourTexture(imageKey)
  const depth = useLoader(TextureLoader, `/food/${imageKey}-depth.png`)

  const geometry = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = GRID + 1
    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.drawImage(depth.image, 0, 0)
    const pixels = context.getImageData(0, 0, GRID + 1, GRID + 1).data

    const plane = new PlaneGeometry(2.3, 2.3, GRID, GRID)
    const position = plane.attributes.position
    for (let i = 0; i < position.count; i++) {
      position.setZ(i, (pixels[i * 4] / 420) * 2.3 * 0.8 - 0.3)
    }
    return plane
  }, [depth])

  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial map={texture} alphaTest={0.5} side={DoubleSide} />
    </mesh>
  )
}

export default function FoodModel({ imageKey }) {
  const round = FLAT_AND_ROUND.has(imageKey)
  return (
    <Stage
      key={imageKey}
      camera={{ position: round ? [0, 2.6, 2.2] : [0, 0.25, 4.4], fov: 38 }}
      fallback={<img src={`/food/${imageKey}.webp`} alt="" />}
    >
      {(still) => (
        <Suspense fallback={null}>
          <Turntable still={still} limit={round ? Infinity : 0.6}>
            {round ? <RoundFood imageKey={imageKey} /> : <ReliefFood imageKey={imageKey} />}
          </Turntable>
        </Suspense>
      )}
    </Stage>
  )
}
