import { Link, NavLink, useNavigate } from 'react-router'
import { useStore } from '../store.jsx'

export default function Header() {
  const { user, setSession, cart } = useStore()
  const navigate = useNavigate()
  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0)

  function logOut() {
    setSession(null)
    navigate('/')
  }

  return (
    <header className="header">
      <Link className="wordmark" to="/">SpringBites</Link>
      <nav aria-label="Main">
        {user?.role === 'ADMIN' && <NavLink to="/admin">Admin</NavLink>}
        {user && <NavLink to="/orders">Orders</NavLink>}
        {user ? (
          <button className="link" onClick={logOut}>Log out</button>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
        <NavLink className="cart-link" to="/cart">
          Cart
          {count > 0 && <span className="cart-count">{count}<span className="sr-only"> items</span></span>}
        </NavLink>
      </nav>
    </header>
  )
}
