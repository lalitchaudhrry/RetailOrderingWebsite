import { Component, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'

const prefersLessMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** If WebGL is missing or a texture fails, show the plain picture instead of a blank page. */
class ModelBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/** One lit 3D scene. It stops drawing while it is scrolled out of view, which saves phone battery. */
export default function Stage({ children, fallback, camera }) {
  const box = useRef(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="stage" ref={box}>
      <ModelBoundary fallback={fallback}>
        <Canvas flat dpr={[1, 1.75]} camera={camera} frameloop={visible ? 'always' : 'never'} gl={{ alpha: true, antialias: true }}>
          <ambientLight intensity={2.1} />
          <directionalLight position={[-3, 5, 4]} intensity={1.7} />
          {typeof children === 'function' ? children(prefersLessMotion()) : children}
        </Canvas>
      </ModelBoundary>
    </div>
  )
}
