import { lazy, Suspense, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api.js'
import { DietMark, LoadError, Stepper } from '../components/bits.jsx'
import { formatPrice, imageUrl } from '../format.js'
import { FULL_MOTION, gsap, useGSAP } from '../motion.js'
import { useStore } from '../store.jsx'
import { useLoad } from '../useLoad.js'

const FoodModel = lazy(() => import('../three/FoodModel.jsx'))

export default function Product() {
  const { id } = useParams()
  const { addToCart } = useStore()
  const { data: product, error, reload } = useLoad(() => api.product(id), [id])
  const [quantity, setQuantity] = useState(1)
  const page = useRef(null)

  // The paper with the details slides over from the side, then the food pops up beside it
  useGSAP(() => {
    if (!product) return
    gsap.matchMedia().add(FULL_MOTION, () => {
      gsap.timeline({ defaults: { ease: 'power4.out' } })
        .from('.product-info', { xPercent: 30, duration: 0.7 }, 0)
        .from('.product-model .stage', { scale: 0.4, rotation: -25, duration: 0.9, ease: 'back.out(1.5)' }, 0.1)
    })
  }, { scope: page, dependencies: [product?.id] })

  if (error) return <div className="page"><LoadError error={error} onRetry={reload} /><p><Link to="/">Back to the menu</Link></p></div>
  if (!product) return <p className="page" role="status">Loading…</p>

  const picture = <img src={imageUrl(product.imageKey)} alt="" width="420" height="420" />
  return (
    <div className="product" ref={page}>
      <div className="product-model" role="img" aria-label={`3D model of ${product.name}`}>
        <Suspense fallback={picture}>
          <FoodModel imageKey={product.imageKey || 'margherita'} />
        </Suspense>
        <p className="hint">Drag to turn</p>
      </div>
      <div className="product-info">
        <Link className="back" to="/">Back to the menu</Link>
        <h1><DietMark vegetarian={product.vegetarian} /> {product.name}</h1>
        <p className="lead">{product.description}</p>
        <p className="price large">{formatPrice(product.price)}</p>
        {product.stock > 0 ? (
          <div className="product-buy">
            <Stepper value={quantity} max={Math.min(20, product.stock)} onChange={setQuantity} label="Quantity" />
            <button className="button big" onClick={() => addToCart(product, quantity, page.current.querySelector('.product-model'))}>Add to cart</button>
          </div>
        ) : (
          <p>Sold out for now.</p>
        )}
      </div>
    </div>
  )
}
