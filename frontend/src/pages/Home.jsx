import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import { DietMark, LoadError } from '../components/bits.jsx'
import { formatPrice, imageUrl } from '../format.js'
import { FULL_MOTION, gsap, useGSAP } from '../motion.js'
import { useStore } from '../store.jsx'
import kraftBottom from '../art/kraft-bottom.webp'
import kraftTop from '../art/kraft-top.webp'
import { useLoad } from '../useLoad.js'

const SlicePizza = lazy(() => import('../three/SlicePizza.jsx'))

// The slices of the pizza in the picture, clockwise from the top
const SLICE_KEYS = [
  'margherita', 'corn-capsicum', 'paneer-tikka', 'mushroom-olive',
  'pepperoni', 'chicken-tikka', 'tomato-rocket', 'four-cheese',
]

// Each menu section is printed on its own paper
const PAPERS = ['white', 'kraft', 'lime', 'chilli']

export default function Home() {
  const { data, error, reload } = useLoad(() => Promise.all([api.products(), api.categories()]))
  const [products, categories] = data ?? [[], []]

  return (
    <>
      <Hero products={products} />
      {error && <div className="page"><LoadError error={error} onRetry={reload} /></div>}
      {!data && !error && <p className="page" role="status">Loading the menu…</p>}
      {data && <Menu products={products} categories={categories} />}
    </>
  )
}

/** A paper bag tears open across the screen and shows the pizza inside. */
function Hero({ products }) {
  const { addToCart } = useStore()
  const hero = useRef(null)
  const show = useRef({ turn: 0, size: 1 })
  const [selected, setSelected] = useState(4)
  const product = products.find((p) => p.imageKey === SLICE_KEYS[selected])
  const move = (step) => setSelected((selected + step + SLICE_KEYS.length) % SLICE_KEYS.length)

  useGSAP(() => {
    gsap.matchMedia().add(FULL_MOTION, () => {
      const gap = hero.current.querySelector('.hero-gap').offsetHeight
      const opening = { turn: -2.6, size: 0.55 }
      const scrolling = { turn: 0, size: 0 }
      const update = () => {
        show.current.turn = opening.turn + scrolling.turn
        show.current.size = opening.size + scrolling.size
      }
      update()

      // The bag starts closed, strains, then rips from left to right
      gsap.timeline({ defaults: { ease: 'power3.out' }, onUpdate: update })
        .fromTo('.sheet-top .sheet-paper', { y: gap * 0.52 }, { y: gap * 0.47, duration: 0.22, ease: 'power1.in' }, 0.15)
        .fromTo('.sheet-bottom .sheet-paper', { y: -gap * 0.56 }, { y: -gap * 0.51, duration: 0.22, ease: 'power1.in' }, 0.15)
        .to('.sheet-top .sheet-paper', { rotation: 5, y: gap * 0.1, duration: 0.42, ease: 'power4.in' }, 0.4)
        .to('.sheet-bottom .sheet-paper', { rotation: -5, y: -gap * 0.1, duration: 0.42, ease: 'power4.in' }, 0.4)
        .to('.sheet .sheet-paper', { rotation: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.6)' }, 0.82)
        .to(opening, { turn: 0, size: 1, duration: 1.5, ease: 'back.out(1.3)' }, 0.62)

      // Scrolling keeps pulling the two halves apart
      gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: update,
        scrollTrigger: { trigger: hero.current, start: 'top top+=64', end: 'bottom top', scrub: 0.6 },
      })
        .to('.sheet-top', { yPercent: -70 }, 0)
        .to('.sheet-bottom', { yPercent: 60 }, 0)
        .to(scrolling, { turn: 1.6, size: 0.35 }, 0)
    })
  }, { scope: hero })

  return (
    <section className="hero" ref={hero}>
      <div className="hero-gap">
        <div className="hero-pizza">
          <Suspense fallback={<img src="/food/hero-pizza.webp" alt="" width="1024" height="1024" />}>
            <SlicePizza selected={selected} onSelect={setSelected} show={show} />
          </Suspense>
        </div>
        <p className="hero-lead">Every slice is a different pizza. Tap one to pick it, then order it whole.</p>
      </div>

      <div className="sheet sheet-top">
        <div className="sheet-paper">
          <img src={kraftTop} alt="" width="1532" height="440" fetchPriority="high" />
          <h1>Tear <i>into</i> <mark>dinner</mark></h1>
        </div>
      </div>

      <div className="sheet sheet-bottom">
        <div className="sheet-paper">
          <img src={kraftBottom} alt="" width="1532" height="374" />
          <div className="hero-choice">
            <div className="hero-details" aria-live="polite">
              {product && (
                <>
                  <h2><DietMark vegetarian={product.vegetarian} /> {product.name}</h2>
                  <p>{product.description}</p>
                </>
              )}
            </div>
            {product && (
              <div className="hero-actions">
                <button className="round-button" onClick={() => move(-1)} aria-label="Previous slice"><Chevron left /></button>
                <button className="round-button" onClick={() => move(1)} aria-label="Next slice"><Chevron /></button>
                <button className="button big" disabled={product.stock === 0}
                  onClick={() => addToCart(product, 1, hero.current.querySelector('.hero-pizza'))}>
                  {product.stock === 0 ? 'Sold out' : `Add whole pizza, ${formatPrice(product.price)}`}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Chevron({ left }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d={left ? 'M15 4 7 12l8 8' : 'M9 4l8 8-8 8'} fill="none" stroke="currentColor" strokeWidth="3.4" />
    </svg>
  )
}

/** Bigger names set the last word in the italic serif, like the bag. */
function SectionName({ name }) {
  const words = name.split(' ')
  if (words.length === 1) return name
  const last = words.pop()
  return <>{words.join(' ')} <i>{last}</i></>
}

function Menu({ products, categories }) {
  const [search, setSearch] = useState('')
  const [vegOnly, setVegOnly] = useState(false)

  const menu = useRef(null)
  const filtered = vegOnly || search.trim() !== ''

  const sections = useMemo(() => {
    const words = search.trim().toLowerCase()
    return categories
      .map((category, i) => ({
        ...category,
        paper: PAPERS[i % PAPERS.length],
        products: products.filter(
          (p) =>
            p.categoryId === category.id &&
            (!vegOnly || p.vegetarian) &&
            `${p.name} ${p.description ?? ''}`.toLowerCase().includes(words),
        ),
      }))
      .filter((category) => category.products.length > 0)
  }, [products, categories, search, vegOnly])

  useGSAP(() => {
    gsap.matchMedia().add(FULL_MOTION, () => {
      // The big dish rolls along as its section passes by, and the torn edge slides a little
      gsap.utils.toArray('.menu-section').forEach((section) => {
        const scroll = { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
        const round = section.querySelector('.cell.feature.round img')
        const other = section.querySelector('.cell.feature:not(.round) img')
        if (round) gsap.fromTo(round, { rotation: -50 }, { rotation: 70, ease: 'none', scrollTrigger: scroll })
        if (other) gsap.fromTo(other, { rotation: -9, yPercent: 5 }, { rotation: 7, yPercent: -5, ease: 'none', scrollTrigger: scroll })
        gsap.fromTo(section, { '--slide': '-4rem' }, { '--slide': '0rem', ease: 'none', scrollTrigger: { ...scroll, end: 'top top' } })
      })
    })
  }, { scope: menu, dependencies: [sections], revertOnUpdate: true })

  return (
    <div id="menu" ref={menu}>
      <div className="menu-tools">
        <nav aria-label="Menu sections">
          {sections.map((s) => <a key={s.id} href={`#section-${s.id}`}>{s.name}</a>)}
        </nav>
        <label className="veg-switch">
          <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} />
          Veg only
        </label>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search the menu"
          aria-label="Search the menu"
        />
      </div>

      {sections.map((section) => (
        <section className={`menu-section paper-${section.paper}`} id={`section-${section.id}`} key={section.id}>
          <div className="torn" aria-hidden="true" />
          <ul className={`menu-grid ${filtered ? '' : 'laid-out'} ${section.products.length === 2 ? 'pair' : ''}`}>
            <li className="cell cell-name"><h2><SectionName name={section.name} /></h2></li>
            {section.products.map((p, i) => <MenuItem key={p.id} product={p} feature={!filtered && i === 0} />)}
          </ul>
        </section>
      ))}

      {sections.length === 0 && (
        <div className="page">
          <p>Nothing on the menu matches that.</p>
          <button className="button" onClick={() => { setSearch(''); setVegOnly(false) }}>Show the full menu</button>
        </div>
      )}
    </div>
  )
}

function MenuItem({ product, feature }) {
  const { addToCart } = useStore()
  const picture = useRef(null)
  const soldOut = product.stock === 0
  const round = SLICE_KEYS.includes(product.imageKey)
  return (
    <li className={`cell ${feature ? 'feature' : ''} ${round ? 'round' : ''}`}>
      <Link to={`/menu/${product.id}`} className="menu-link">
        <span className="menu-picture" ref={picture}>
          <img src={imageUrl(product.imageKey)} alt="" width="420" height="420" loading="lazy" />
        </span>
        <h3><DietMark vegetarian={product.vegetarian} /> {product.name}</h3>
      </Link>
      <p>{product.description}</p>
      {!soldOut && product.stock <= 5 && <p className="low-stock">Only {product.stock} left</p>}
      <div className="menu-buy">
        <span className="price">{formatPrice(product.price)}</span>
        <button className="button" disabled={soldOut} onClick={() => addToCart(product, 1, picture.current)}>
          {soldOut ? 'Sold out' : 'Add'}
          {!soldOut && <span className="sr-only"> {product.name}</span>}
        </button>
      </div>
    </li>
  )
}
