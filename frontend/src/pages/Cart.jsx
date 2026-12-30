import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { api } from '../api.js'
import { Stepper } from '../components/bits.jsx'
import { formatPrice, imageUrl } from '../format.js'
import bag from '../art/bag.webp'
import { FULL_MOTION, gsap, useGSAP } from '../motion.js'
import { useStore } from '../store.jsx'

export default function Cart() {
  const { user, cart, setCart, notify } = useStore()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [address, setAddress] = useState('')
  const [error, setError] = useState('')
  const page = useRef(null)
  const empty = cart.items.length === 0

  // The receipt prints out of the slot, line by line
  useGSAP(() => {
    if (empty) return
    gsap.matchMedia().add(FULL_MOTION, () => {
      gsap.from('.receipt', { yPercent: -101, duration: 1.1, ease: 'steps(9)' })
    })
  }, { scope: page, dependencies: [empty] })

  // Stock and prices may have changed since the cart was last read
  useEffect(() => {
    if (user) api.cart().then(setCart).catch((e) => setError(e.message))
  }, [user, setCart])

  if (!user) return <Navigate to="/login" replace />

  async function change(request) {
    setBusy(true)
    setError('')
    try {
      setCart(await request())
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function placeOrder(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const order = await api.placeOrder(address)
      setCart({ items: [], totalAmount: 0 })
      notify(`Order ${order.orderId} placed`)
      navigate('/orders')
    } catch (e) {
      setError(e.message)
      setBusy(false)
      api.cart().then(setCart).catch(() => {})
    }
  }

  if (empty) {
    return (
      <div className="split">
        <div className="split-photo"><img src={bag} alt="" width="654" height="938" /></div>
        <div className="split-text">
          <h1>Your cart is <i>empty</i></h1>
          {error && <p className="form-error" role="alert">{error}</p>}
          <p>Add something from the menu and it will show up here.</p>
          <Link className="button big" to="/">See the menu</Link>
        </div>
      </div>
    )
  }

  const blocked = cart.items.some((item) => !item.available)
  return (
    <div className="on-kraft">
      <div className="page" ref={page}>
        <h1>Your <i>cart</i></h1>
        <div className="cart">
          <div className="printer">
            <div className="receipt">
              <ul className="cart-items">
                {cart.items.map((item) => (
                  <li key={item.productId}>
                    <img src={imageUrl(item.imageKey)} alt="" width="84" height="84" />
                    <div>
                      <h2>{item.productName}</h2>
                      <p>{formatPrice(item.price)} each</p>
                      {!item.available && (
                        <p className="form-error">{item.stock > 0 ? `Only ${item.stock} left. Lower the quantity.` : 'Sold out. Remove it to continue.'}</p>
                      )}
                      <button className="link" disabled={busy} onClick={() => change(() => api.removeItem(item.productId))}>
                        Remove<span className="sr-only"> {item.productName}</span>
                      </button>
                    </div>
                    <Stepper
                      label={`Quantity of ${item.productName}`}
                      value={item.quantity}
                      max={Math.min(20, item.stock)}
                      disabled={busy}
                      onChange={(quantity) => change(() => api.setQuantity(item.productId, quantity))}
                    />
                    <span className="price">{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <p className="checkout-total">
                <span>Total</span>
                <span className="price">{formatPrice(cart.totalAmount)}</span>
              </p>
            </div>
          </div>

          <form className="checkout" onSubmit={placeOrder}>
            <label htmlFor="address">Delivery address</label>
            <textarea id="address" rows="4" maxLength="250" required value={address} onChange={(e) => setAddress(e.target.value)} />
            <p>This is a demo, so a made-up address is fine.</p>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button big" disabled={busy || blocked}>{busy ? 'One moment…' : 'Place order'}</button>
          </form>
        </div>
      </div>
    </div>
  )
}
