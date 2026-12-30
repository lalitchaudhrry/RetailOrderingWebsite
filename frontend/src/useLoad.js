import { useCallback, useEffect, useState } from 'react'

/** Runs a request when the page opens and keeps track of loading and errors. */
export function useLoad(request, deps = []) {
  const [state, setState] = useState({ data: null, error: null })
  const run = useCallback(request, deps)

  const reload = useCallback(() => {
    let current = true
    setState((old) => ({ ...old, error: null }))
    run().then(
      (data) => current && setState({ data, error: null }),
      (error) => current && setState({ data: null, error }),
    )
    return () => {
      current = false
    }
  }, [run])

  useEffect(reload, [reload])
  return { ...state, reload }
}
