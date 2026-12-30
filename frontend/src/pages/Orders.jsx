import { Link, Navigate } from 'react-router'
import { api } from '../api.js'
import { LoadError } from '../components/bits.jsx'
import { formatDate, formatPrice, imageUrl, STATUS_LABELS } from '../format.js'
import { useStore } from '../store.jsx'
import { useLoad } from '../useLoad.js'

export default function Orders() {
  const { user } = useStore()
  return user ? <OrderList /> : <Navigate to="/login" replace />
}

function OrderList() {
  const { data: orders, error, reload } = useLoad(api.orders)
  if (error) return <div className="page"><LoadError error={error} onRetry={reload} /></div>
  if (!orders) return <p className="page" role="status">Loading your orders…</p>

  return (
    <div className="page">
      <h1>Your orders</h1>
      {orders.length === 0 && (
        <>
          <p>You haven't ordered anything yet.</p>
          <Link className="button" to="/">See the menu</Link>
        </>
      )}
      <ul className="orders">
        {orders.map((order) => (
          <li key={order.orderId}>
            <div className="order-head">
              <h2>{STATUS_LABELS[order.status] ?? order.status}</h2>
              <span className="price large">{formatPrice(order.totalAmount)}</span>
            </div>
            <p>Order {order.orderId}, placed {formatDate(order.createdAt)}</p>
            <ul className="order-items">
              {order.items.map((item) => (
                <li key={item.productId}>
                  <img src={imageUrl(item.imageKey)} alt="" width="56" height="56" />
                  {item.quantity} × {item.productName}
                </li>
              ))}
            </ul>
            <p>Delivering to {order.deliveryAddress}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
