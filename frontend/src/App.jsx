import { lazy, Suspense, useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router'
import Header from './components/Header.jsx'
import Notice from './components/Notice.jsx'
import Home from './pages/Home.jsx'
import Product from './pages/Product.jsx'
import Cart from './pages/Cart.jsx'
import Orders from './pages/Orders.jsx'
import Account from './pages/Account.jsx'

const Admin = lazy(() => import('./pages/Admin.jsx'))

function useScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
}

export default function App() {
  useScrollToTop()
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<p className="page">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/menu/:id" element={<Product />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/login" element={<Account key="login" mode="login" />} />
            <Route path="/register" element={<Account key="register" mode="register" />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="footer">
        <p className="wordmark">Spring<i>Bites</i></p>
        <p>A demo store. No payment is taken and no food is delivered.</p>
      </footer>
      <Notice />
    </>
  )
}

function NotFound() {
  return (
    <div className="page">
      <h1>This page isn't on the <i>menu</i></h1>
      <Link className="button" to="/">See the menu</Link>
    </div>
  )
}
