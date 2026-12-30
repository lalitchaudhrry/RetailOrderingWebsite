import { useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { api } from '../api.js'
import slice from '../art/slice.webp'
import { FULL_MOTION, gsap, useGSAP } from '../motion.js'
import { useStore } from '../store.jsx'

const TEXT = {
  login: { title: <>Log <i>in</i></>, button: 'Log in', other: 'New here?', otherLink: 'Create an account', otherTo: '/register' },
  register: { title: <>Create an <i>account</i></>, button: 'Create account', other: 'Already have an account?', otherLink: 'Log in', otherTo: '/login' },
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
  const page = useRef(null)

  // A hand drops in with a slice and the cheese stretches
  useGSAP(() => {
    gsap.matchMedia().add(FULL_MOTION, () => {
      gsap.from('.split-photo img', { yPercent: -60, scaleY: 0.8, duration: 1.2, ease: 'elastic.out(1, 0.65)', transformOrigin: '50% 0%' })
    })
  }, { scope: page })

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
    <div className="split" ref={page}>
      <div className="split-photo from-top"><img src={slice} alt="" width="778" height="961" /></div>
      <div className="split-text">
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
          <button className="button big" disabled={busy}>{busy ? 'One moment…' : text.button}</button>
        </form>
        <p>{text.other} <Link to={text.otherTo} state={state}>{text.otherLink}</Link></p>
      </div>
    </div>
  )
}
