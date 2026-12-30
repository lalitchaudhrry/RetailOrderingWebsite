import { BufferGeometry, Float32BufferAttribute } from 'three'

const RINGS = 18
const STEPS = 14
const BASE = 0.055 // thickness of the dough under the cheese
const RIM = 0.1 // extra height of the crust
const lerp = (a, b, t) => a + (b - a) * t

/** Height of the pizza from the centre (t = 0) to the outer edge (t = 1). */
function heightAt(t) {
  if (t < 0.8) return BASE
  const s = (t - 0.8) / 0.2
  return BASE * (1 - s * s * 0.5) + RIM * Math.sin(Math.PI * Math.min(1, s * 0.92))
}

/**
 * Builds one slice between two angles as [top, side] geometries.
 *
 * The photo was taken from directly above, so a point's position on the pizza is also its
 * position in the photo (its UV coordinate). `apex` is where the cuts meet, which in the
 * photo is not exactly the centre of the pizza. `photoRadius` is how much of the photo's
 * half-width the pizza fills; keeping it a little small avoids a pale edge.
 */
export function sliceGeometry(from, to, apex = [0, 0], photoRadius = 0.99) {
  const whole = Math.abs(to - from) > 6.28
  const steps = whole ? STEPS * 6 : STEPS
  const top = { position: [], uv: [], index: [] }
  const side = { position: [], index: [] }

  // Distance from the apex to the pizza's edge (a circle of radius 1) in this direction
  const reach = (angle) => {
    const dx = Math.cos(angle)
    const dy = Math.sin(angle)
    const along = apex[0] * dx + apex[1] * dy
    return -along + Math.sqrt(along * along + 1 - apex[0] ** 2 - apex[1] ** 2)
  }

  for (let ring = 0; ring <= RINGS; ring++) {
    const t = ring / RINGS
    for (let step = 0; step <= steps; step++) {
      const angle = lerp(from, to, step / steps)
      const distance = reach(angle) * 0.985 * t
      const x = apex[0] + Math.cos(angle) * distance
      const y = apex[1] + Math.sin(angle) * distance
      top.position.push(x, heightAt(t), -y)
      top.uv.push(0.5 + (x * photoRadius) / 2, 0.5 + (y * photoRadius) / 2)
      if (ring < RINGS && step < steps) {
        const a = ring * (steps + 1) + step
        const b = a + steps + 1
        top.index.push(a, b, b + 1, a, b + 1, a + 1)
      }
    }
  }

  // Walls: down from the outline of the top to the table
  const at = (ring, step) => ring * (steps + 1) + step
  const outline = []
  if (!whole) for (let ring = 0; ring <= RINGS; ring++) outline.push(at(ring, 0))
  for (let step = 0; step <= steps; step++) outline.push(at(RINGS, step))
  if (!whole) for (let ring = RINGS; ring >= 0; ring--) outline.push(at(ring, steps))
  outline.forEach((vertex, i) => {
    const [x, y, z] = top.position.slice(vertex * 3, vertex * 3 + 3)
    side.position.push(x, y, z, x * 0.985, 0, z * 0.985)
    if (i > 0) {
      const a = (i - 1) * 2
      side.index.push(a, a + 1, a + 3, a, a + 3, a + 2)
    }
  })

  return [build(top), build(side)]
}

function build({ position, uv, index }) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3))
  if (uv) geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}
