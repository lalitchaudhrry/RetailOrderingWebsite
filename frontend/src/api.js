// The only file that talks to the Spring Boot backend.

const SESSION_KEY = 'springbites.session'

export const session = {
  load() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY))
    } catch {
      return null
    }
  },
  save(user) {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user))
    else localStorage.removeItem(SESSION_KEY)
  },
}

export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

async function call(method, path, body) {
  const token = session.load()?.token
  let response
  try {
    response = await fetch('/api' + path, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new ApiError("Can't reach the kitchen. Check your connection and try again.", 0)
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    // A 401 while holding a token means the token has expired
    if (response.status === 401 && token) window.dispatchEvent(new Event('session-expired'))
    throw new ApiError(data?.error ?? "The kitchen isn't answering. Try again in a minute.", response.status, data?.fields)
  }
  return data
}

export const api = {
  products: () => call('GET', '/products'),
  product: (id) => call('GET', `/products/${id}`),
  categories: () => call('GET', '/categories'),
  brands: () => call('GET', '/brands'),

  login: (email, password) => call('POST', '/auth/login', { email, password }),
  register: (email, password) => call('POST', '/auth/register', { email, password }),

  cart: () => call('GET', '/cart'),
  addToCart: (productId, quantity) => call('POST', '/cart/add', { productId, quantity }),
  setQuantity: (productId, quantity) => call('PUT', `/cart/items/${productId}`, { quantity }),
  removeItem: (productId) => call('DELETE', `/cart/items/${productId}`),

  placeOrder: (deliveryAddress) => call('POST', '/orders', { deliveryAddress }),
  orders: () => call('GET', '/orders'),

  admin: {
    createProduct: (product) => call('POST', '/admin/products', product),
    updateProduct: (id, product) => call('PUT', `/admin/products/${id}`, product),
    deleteProduct: (id) => call('DELETE', `/admin/products/${id}`),
    orders: () => call('GET', '/admin/orders'),
    setStatus: (id, status) => call('PUT', `/admin/orders/${id}/status`, { status }),
  },
}
