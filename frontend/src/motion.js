import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export { gsap, ScrollTrigger, useGSAP }

/** People who ask their device for less motion get the finished page straight away. */
export const FULL_MOTION = '(prefers-reduced-motion: no-preference)'

/** The food jumps from where it was tapped into the bag in the header, and the bag shakes. */
export function dropInBag(imageSrc, from) {
  const bag = document.querySelector('.bag-icon')
  if (!bag || !window.matchMedia(FULL_MOTION).matches) return
  const shake = () =>
    gsap.fromTo(bag, { rotation: 0, scale: 1 }, {
      keyframes: { rotation: [0, -16, 13, -8, 4, 0], scale: [1, 1.25, 1.18, 1.08, 1, 1] },
      duration: 0.6, transformOrigin: '50% 90%', overwrite: true,
    })
  if (!from) {
    shake()
    return
  }

  const start = from.getBoundingClientRect()
  const end = bag.getBoundingClientRect()
  const size = Math.min(150, start.width, start.height)
  const food = Object.assign(new Image(), { src: imageSrc, alt: '', className: 'flying-food' })
  food.style.width = `${size}px`
  document.body.append(food)

  const x = start.left + start.width / 2 - size / 2
  const y = start.top + start.height / 2 - size / 2
  const goalX = end.left + end.width / 2 - size / 2
  const goalY = end.top + end.height / 2 - size / 2
  gsap.set(food, { x, y })
  gsap.timeline({ onComplete: () => { food.remove(); shake() } })
    .to(food, { x: goalX, duration: 0.7, ease: 'power1.in' }, 0)
    .to(food, { y: Math.min(y, goalY) - 60, duration: 0.28, ease: 'power2.out' }, 0)
    .to(food, { y: goalY, duration: 0.42, ease: 'power2.in' }, 0.28)
    .to(food, { rotation: 300, scale: 0.14, duration: 0.7, ease: 'power1.in' }, 0)
}
