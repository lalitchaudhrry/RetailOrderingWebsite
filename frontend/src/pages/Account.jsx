import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { api } from '../api.js'
import { useStore } from '../store.jsx'

const TEXT = {
  login: { title: 'Log in', button: 'Log in', other: 'New here?', otherLink: 'Create an account', otherTo: '/register' },
  register: { title: 'Create an account', button: 'Create account', other: 'Already have an account?', otherLink: 'Log in', otherTo: '/login' },
}

export default function Account({ mode }) {
  const text = TEXT[mode]
  const { user, setSession, addToCart } = useStore()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (user && !busy) return <Navigate to="/" replace />

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      setSession(await api[mode](email, password))
      if (state?.pending) await addToCart(state.pending, state.pending.quantity)
      navigate('/', { replace: true })
    } catch (e) {
      setError(e)
      setBusy(false)
    }
  }

  return (
    <div className="page narrow">
      <h1>{text.title}</h1>
      {state?.pending && <p>We'll add {state.pending.name} to your cart right after.</p>}
      <form className="form" onSubmit={submit}>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error?.fields?.email} />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" required minLength={mode === 'register' ? 8 : undefined} maxLength="72"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password}
          onChange={(e) => setPassword(e.target.value)} aria-describedby="password-help" aria-invalid={!!error?.fields?.password} />
        {mode === 'register' && <p className="help" id="password-help">At least 8 characters.</p>}
        {error && <p className="form-error" role="alert">{error.message}</p>}
        <button className="button" disabled={busy}>{busy ? 'One moment…' : text.button}</button>
      </form>
      <p>{text.other} <Link to={text.otherTo} state={state}>{text.otherLink}</Link></p>
    </div>
  )
}
