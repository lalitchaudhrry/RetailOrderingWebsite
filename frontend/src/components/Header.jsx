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
      <Link className="wordmark" to="/">Spring<i>Bites</i></Link>
      <nav aria-label="Main">
        {user?.role === 'ADMIN' && <NavLink to="/admin">Admin</NavLink>}
        {user && <NavLink to="/orders">Orders</NavLink>}
        {user ? (
          <button className="link" onClick={logOut}>Log out</button>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
        <NavLink className="cart-link" to="/cart">
          <BagIcon />
          Cart
          {count > 0 && <span className="cart-count">{count}<span className="sr-only"> items</span></span>}
        </NavLink>
      </nav>
    </header>
  )
}

function BagIcon() {
  return (
    <svg className="bag-icon" viewBox="0 0 28 32" width="28" height="32" aria-hidden="true">
      <path d="M9 9V6.5a5 5 0 0 1 10 0V9" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <path d="M3 8.5l2.4 1.6L7.8 8l2.4 2.1L12.6 8 15 10.1 17.4 8l2.4 2.1L22.2 8 25 9.6 26 30H2z" fill="currentColor" />
    </svg>
  )
}
