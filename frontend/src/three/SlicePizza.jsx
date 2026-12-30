import { Suspense, useMemo, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { DoubleSide, MathUtils, SRGBColorSpace, TextureLoader } from 'three'
import Stage from './Stage.jsx'
import { sliceGeometry } from './pizzaGeometry.js'

// Where each cut meets the crust in the photo, in pixels (the photo is 1252 x 1252), clockwise
const CUTS = [[395, 55], [838, 50], [1180, 355], [1175, 893], [848, 1205], [332, 1180], [38, 845], [62, 370]]
const toUnit = ([x, y]) => [(x - 626) / 626, (626 - y) / 626]
const APEX = toUnit([612, 622])

const SLICES = CUTS.map((cut, i) => {
  const angle = (point) => {
    const [x, y] = toUnit(point)
    return Math.atan2(y - APEX[1], x - APEX[0])
  }
  const from = angle(cut)
  let to = angle(CUTS[(i + 1) % CUTS.length])
  if (to > from) to -= Math.PI * 2 // clockwise means the angle goes down
  const middle = (from + to) / 2
  return { from: to, to: from, middle, out: [Math.cos(middle), -Math.sin(middle)] }
})

function Slice({ slice, texture, selected, onSelect }) {
  const group = useRef(null)
  const [top, side] = useMemo(() => sliceGeometry(slice.from, slice.to, APEX), [slice])

  useFrame((_, delta) => {
    const ease = (now, goal) => MathUtils.damp(now, goal, 7, delta)
    const { position } = group.current
    position.x = ease(position.x, selected ? slice.out[0] * 0.2 : 0)
    position.z = ease(position.z, selected ? slice.out[1] * 0.2 : 0)
    position.y = ease(position.y, selected ? 0.24 : 0)
  })

  return (
    <group
      ref={group}
      onClick={(event) => {
        event.stopPropagation()
        onSelect()
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <mesh geometry={top}>
        <meshStandardMaterial map={texture} bumpMap={texture} bumpScale={1.6} roughness={0.62} />
      </mesh>
      <mesh geometry={side}>
        <meshStandardMaterial color="#d9954a" roughness={0.9} side={DoubleSide} />
      </mesh>
    </group>
  )
}

function Pizza({ selected, onSelect, still, show }) {
  const plate = useRef(null)
  const pizza = useRef(null)
  const texture = useLoader(TextureLoader, '/food/hero-pizza.webp')
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8

  // Turn the chosen slice towards the viewer, always the short way round
  useFrame((_, delta) => {
    const goal = -Math.PI / 2 - SLICES[selected].middle
    const now = pizza.current.rotation.y
    const turn = Math.atan2(Math.sin(goal - now), Math.cos(goal - now))
    pizza.current.rotation.y = still ? goal : MathUtils.damp(now, now + turn, 4, delta)
    if (show && !still) {
      plate.current.rotation.y = show.current.turn
      plate.current.scale.setScalar(show.current.size)
    }
  })

  return (
    <group ref={plate}>
      <group ref={pizza}>
        {SLICES.map((slice, i) => (
          <Slice key={i} slice={slice} texture={texture} selected={i === selected} onSelect={() => onSelect(i)} />
        ))}
      </group>
    </group>
  )
}

/** `show` is a ref holding { turn, size }, so the page can spin the whole pizza while it opens and scrolls. */
export default function SlicePizza({ selected, onSelect, show }) {
  return (
    <Stage camera={{ position: [0, 2.75, 2.1], fov: 34 }} fallback={<img src="/food/hero-pizza.webp" alt="" />}>
      {(still) => (
        <Suspense fallback={null}>
          <Pizza selected={selected} onSelect={onSelect} still={still} show={show} />
        </Suspense>
      )}
    </Stage>
  )
}
