import { useEffect, useRef, useState } from 'react'
import { Navigate } from 'react-router'
import { api } from '../api.js'
import { LoadError } from '../components/bits.jsx'
import { formatDate, formatPrice, STATUS_LABELS } from '../format.js'
import { useStore } from '../store.jsx'
import { useLoad } from '../useLoad.js'

const IMAGE_KEYS = [
  'margherita', 'corn-capsicum', 'paneer-tikka', 'mushroom-olive', 'pepperoni', 'chicken-tikka',
  'tomato-rocket', 'four-cheese', 'garlic-bread', 'breadsticks', 'calzone', 'herb-dip',
  'cola', 'lime-soda', 'mango-lassi', 'iced-coffee', 'lava-cake', 'tiramisu',
]

/** Hiding this page is only for convenience. The real check is hasRole("ADMIN") in Spring Security. */
export default function Admin() {
  const { user } = useStore()
  return user?.role === 'ADMIN' ? <Dashboard /> : <Navigate to="/login" replace />
}

function Dashboard() {
  const { notify } = useStore()
  const { data, error, reload } = useLoad(() =>
    Promise.all([api.products(), api.categories(), api.brands(), api.admin.orders()]))
  const [editing, setEditing] = useState(null)

  if (error) return <div className="page"><LoadError error={error} onRetry={reload} /></div>
  if (!data) return <p className="page" role="status">Loading…</p>
  const [products, categories, brands, orders] = data

  async function run(request, message) {
    try {
      await request()
      notify(message)
      reload()
    } catch (e) {
      notify(e.message)
    }
  }

  return (
    <div className="page">
      <h1>Admin</h1>

      <h2>Orders</h2>
      {orders.length === 0 && <p>No orders yet.</p>}
      {orders.length > 0 && (
        <div className="table-scroll">
          <table>
            <thead><tr><th>Order</th><th>Placed</th><th>Items</th><th className="number">Total</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.orderId}>
                  <td>{order.orderId}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>{order.items.map((i) => `${i.quantity} × ${i.productName}`).join(', ')}</td>
                  <td className="number">{formatPrice(order.totalAmount)}</td>
                  <td>
                    <select aria-label={`Status of order ${order.orderId}`} value={order.status}
                      onChange={(e) => run(() => api.admin.setStatus(order.orderId, e.target.value), `Order ${order.orderId} updated`)}>
                      {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="section-head">
        <h2>Products</h2>
        <button className="button small" onClick={() => setEditing({})}>Add product</button>
      </div>
      {editing && (
        <ProductForm
          key={editing.id ?? 'new'}
          product={editing}
          categories={categories}
          brands={brands}
          onCancel={() => setEditing(null)}
          onSaved={() => { setEditing(null); notify('Product saved'); reload() }}
        />
      )}
      <div className="table-scroll">
        <table>
          <thead><tr><th>Name</th><th>Category</th><th className="number">Price</th><th className="number">Stock</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>{product.categoryName}</td>
                <td className="number">{formatPrice(product.price)}</td>
                <td className="number">{product.stock}</td>
                <td className="actions">
                  <button className="link" onClick={() => setEditing(product)}>Edit<span className="sr-only"> {product.name}</span></button>
                  <RemoveButton name={product.name} onConfirm={() => run(() => api.admin.deleteProduct(product.id), `${product.name} removed from the menu`)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function RemoveButton({ name, onConfirm }) {
  const [asking, setAsking] = useState(false)
  return (
    <button className="link danger" onBlur={() => setAsking(false)} onClick={() => (asking ? onConfirm() : setAsking(true))}>
      {asking ? 'Tap again to remove' : 'Remove'}<span className="sr-only"> {name}</span>
    </button>
  )
}

function ProductForm({ product, categories, brands, onSaved, onCancel }) {
  const [error, setError] = useState('')
  const box = useRef(null)
  useEffect(() => {
    box.current.scrollIntoView({ block: 'center' })
  }, [])

  async function save(event) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    const body = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      categoryId: Number(form.categoryId),
      brandId: Number(form.brandId),
      vegetarian: form.vegetarian === 'on',
    }
    try {
      await (product.id ? api.admin.updateProduct(product.id, body) : api.admin.createProduct(body))
      onSaved()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <form ref={box} className="form product-form" onSubmit={save}>
      <label>Name<input name="name" required maxLength="100" defaultValue={product.name} autoFocus /></label>
      <label>Description<input name="description" maxLength="250" defaultValue={product.description} /></label>
      <label>Price in rupees<input name="price" type="number" min="1" step="0.01" required defaultValue={product.price} /></label>
      <label>Stock<input name="stock" type="number" min="0" required defaultValue={product.stock ?? 0} /></label>
      <label>Category
        <select name="categoryId" defaultValue={product.categoryId}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </label>
      <label>Brand
        <select name="brandId" defaultValue={product.brandId}>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
      </label>
      <label>Picture
        <select name="imageKey" defaultValue={product.imageKey}>{IMAGE_KEYS.map((k) => <option key={k}>{k}</option>)}</select>
      </label>
      <label className="check"><input name="vegetarian" type="checkbox" defaultChecked={product.vegetarian ?? true} /> Vegetarian</label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="button">Save product</button>
        <button type="button" className="link" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
