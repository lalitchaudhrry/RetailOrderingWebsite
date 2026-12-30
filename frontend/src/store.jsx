import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { api, session } from './api.js'
import { imageUrl } from './format.js'
import { dropInBag } from './motion.js'

const EMPTY_CART = { items: [], totalAmount: 0 }
const StoreContext = createContext(null)

export const useStore = () => useContext(StoreContext)

/** Holds what several pages share: who is logged in, their cart, and the small message at the bottom. */
export function StoreProvider({ children }) {
  const [user, setUser] = useState(session.load)
  const [cart, setCart] = useState(EMPTY_CART)
  const [notice, setNotice] = useState(null)
  const navigate = useNavigate()

  const setSession = useCallback((next) => {
    session.save(next)
    setUser(next)
    if (!next) setCart(EMPTY_CART)
  }, [])

  const notify = useCallback((text, link) => setNotice({ text, link, id: Date.now() }), [])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    const onExpired = () => {
      setSession(null)
      notify('Your login has expired. Log in again to continue.', { to: '/login', label: 'Log in' })
    }
    window.addEventListener('session-expired', onExpired)
    return () => window.removeEventListener('session-expired', onExpired)
  }, [setSession, notify])

  useEffect(() => {
    if (user) api.cart().then(setCart).catch(() => {})
  }, [user])

  /** Guests are sent to log in first; the item they tapped is added right after. `from` is where the food flies from. */
  const addToCart = useCallback(
    async (product, quantity = 1, from = null) => {
      if (!session.load()) {
        navigate('/login', { state: { pending: { id: product.id, name: product.name, quantity } } })
        return
      }
      try {
        setCart(await api.addToCart(product.id, quantity))
        dropInBag(imageUrl(product.imageKey), from)
        notify(`${product.name} added to your cart`, { to: '/cart', label: 'View cart' })
      } catch (error) {
        if (error.status !== 401) notify(error.message)
      }
    },
    [navigate, notify],
  )

  const value = useMemo(
    () => ({ user, setSession, cart, setCart, addToCart, notice, notify }),
    [user, setSession, cart, addToCart, notice, notify],
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
