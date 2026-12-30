import { useRef } from 'react'
import { Link, Navigate } from 'react-router'
import { api } from '../api.js'
import { LoadError } from '../components/bits.jsx'
import { formatDate, formatPrice, imageUrl, STATUS_LABELS } from '../format.js'
import { FULL_MOTION, gsap, useGSAP } from '../motion.js'
import { useStore } from '../store.jsx'
import { useLoad } from '../useLoad.js'

export default function Orders() {
  const { user } = useStore()
  return user ? <OrderList /> : <Navigate to="/login" replace />
}

function OrderList() {
  const { data: orders, error, reload } = useLoad(api.orders)
  const page = useRef(null)

  // The status is stamped on once the receipts are on screen
  useGSAP(() => {
    if (!orders?.length) return
    gsap.matchMedia().add(FULL_MOTION, () => {
      gsap.from('.stamp', { scale: 3.2, opacity: 0, duration: 0.34, ease: 'power4.in', stagger: 0.14, delay: 0.25 })
    })
  }, { scope: page, dependencies: [orders] })

  if (error) return <div className="page"><LoadError error={error} onRetry={reload} /></div>
  if (!orders) return <p className="page" role="status">Loading your orders…</p>

  return (
    <div className="on-kraft">
      <div className="page" ref={page}>
        <h1>Your <i>orders</i></h1>
        {orders.length === 0 && (
          <>
            <p>You haven't ordered anything yet.</p>
            <Link className="button big" to="/">See the menu</Link>
          </>
        )}
        <ul className="orders">
          {orders.map((order) => (
            <li className="receipt" key={order.orderId}>
              <h2 className={`stamp ${order.status.toLowerCase()}`}>{STATUS_LABELS[order.status] ?? order.status}</h2>
              <p>Order {order.orderId}<br />{formatDate(order.createdAt)}</p>
              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.productId}>
                    <img src={imageUrl(item.imageKey)} alt="" width="56" height="56" />
                    {item.quantity} × {item.productName}
                  </li>
                ))}
              </ul>
              <p>Delivering to {order.deliveryAddress}</p>
              <p className="checkout-total"><span>Total</span><span className="price">{formatPrice(order.totalAmount)}</span></p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
