import { lazy, Suspense, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import { DietMark, LoadError } from '../components/bits.jsx'
import { formatPrice, imageUrl } from '../format.js'
import { useStore } from '../store.jsx'
import { useLoad } from '../useLoad.js'

const SlicePizza = lazy(() => import('../three/SlicePizza.jsx'))

// The slices of the pizza in the picture, clockwise from the top
const SLICE_KEYS = [
  'margherita', 'corn-capsicum', 'paneer-tikka', 'mushroom-olive',
  'pepperoni', 'chicken-tikka', 'tomato-rocket', 'four-cheese',
]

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

function Hero({ products }) {
  const { addToCart } = useStore()
  const [selected, setSelected] = useState(4)
  const product = products.find((p) => p.imageKey === SLICE_KEYS[selected])
  const move = (step) => setSelected((selected + step + SLICE_KEYS.length) % SLICE_KEYS.length)

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>Pick a slice</h1>
        <p className="hero-lead">Each slice is a different pizza on our menu. Tap one, then order it whole.</p>
      </div>

      <div className="hero-pizza">
        <Suspense fallback={<img src="/food/hero-pizza.webp" alt="" width="1024" height="1024" />}>
          <SlicePizza selected={selected} onSelect={setSelected} />
        </Suspense>
      </div>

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
            <button className="button" disabled={product.stock === 0} onClick={() => addToCart(product)}>
              {product.stock === 0 ? 'Sold out' : `Add whole pizza, ${formatPrice(product.price)}`}
            </button>
            <button className="round-button" onClick={() => move(-1)} aria-label="Previous slice">‹</button>
            <button className="round-button" onClick={() => move(1)} aria-label="Next slice">›</button>
          </div>
        )}
      </div>
    </section>
  )
}

function Menu({ products, categories }) {
  const [search, setSearch] = useState('')
  const [vegOnly, setVegOnly] = useState(false)

  const sections = useMemo(() => {
    const words = search.trim().toLowerCase()
    return categories
      .map((category) => ({
        ...category,
        products: products.filter(
          (p) =>
            p.categoryId === category.id &&
            (!vegOnly || p.vegetarian) &&
            `${p.name} ${p.description ?? ''}`.toLowerCase().includes(words),
        ),
      }))
      .filter((category) => category.products.length > 0)
  }, [products, categories, search, vegOnly])

  return (
    <div id="menu">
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
        <section className="menu-section" id={`section-${section.id}`} key={section.id}>
          <h2>{section.name}</h2>
          <ul className="menu-grid">
            {section.products.map((p) => <MenuItem key={p.id} product={p} />)}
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

function MenuItem({ product }) {
  const { addToCart } = useStore()
  const soldOut = product.stock === 0
  return (
    <li className="menu-item">
      <Link to={`/menu/${product.id}`} className="menu-link">
        <img src={imageUrl(product.imageKey)} alt="" width="420" height="420" loading="lazy" />
        <h3><DietMark vegetarian={product.vegetarian} /> {product.name}</h3>
      </Link>
      <p>{product.description}</p>
      <div className="menu-buy">
        <span className="price">{formatPrice(product.price)}</span>
        <button className="button small" disabled={soldOut} onClick={() => addToCart(product)}>
          {soldOut ? 'Sold out' : 'Add'}
          {!soldOut && <span className="sr-only"> {product.name}</span>}
        </button>
      </div>
      {!soldOut && product.stock <= 5 && <p className="low-stock">Only {product.stock} left</p>}
    </li>
  )
}
