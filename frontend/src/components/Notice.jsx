import { Link } from 'react-router'
import { useStore } from '../store.jsx'

export default function Notice() {
  const { notice } = useStore()
  return (
    <div className="notice-area" role="status">
      {notice && (
        <p className="notice" key={notice.id}>
          {notice.text}
          {notice.link && <Link to={notice.link.to}>{notice.link.label}</Link>}
        </p>
      )}
    </div>
  )
}
