import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { createMotion } from './motion'

export function useMotion(scope: RefObject<HTMLDivElement | null>, pathname: string, suspended: boolean) {
  const [runtime, setRuntime] = useState<ReturnType<typeof createMotion> | null>(null)
  const paused = useRef(suspended)
  paused.current = suspended

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const listeners = new AbortController()
    let active: ReturnType<typeof createMotion> | null = null
    let loading = false
    let timer = 0

    async function start() {
      if (preference.matches || loading || active) return
      loading = true
      try {
        const { createMotion } = await import('./motion')
        if (listeners.signal.aborted || preference.matches) return
        active = createMotion()
        if (paused.current) active.lenis.stop()
        setRuntime(active)
      } catch (error) {
        console.error('Could not start animated scrolling', error)
      } finally {
        loading = false
      }
    }

    function schedule() {
      timer = window.setTimeout(start, 1100)
    }

    function changePreference() {
      if (!preference.matches) { void start(); return }
      setRuntime(null)
      active?.destroy()
      active = null
    }
    // The hero needs its timeline at hydration. Keep the delayed start on other routes.
    if (window.location.pathname === '/') void start()
    else if (document.readyState === 'complete') schedule()
    else window.addEventListener('load', schedule, { once: true, signal: listeners.signal })
    window.addEventListener('scroll', start, { once: true, passive: true, signal: listeners.signal })
    preference.addEventListener('change', changePreference, { signal: listeners.signal })
    return () => { clearTimeout(timer); listeners.abort(); active?.destroy() }
  }, [])

  useLayoutEffect(() => {
    if (runtime && scope.current) return runtime.mount(scope.current)
  }, [runtime, scope, pathname])

  useEffect(() => {
    if (suspended) runtime?.lenis.stop()
    else runtime?.lenis.start()
  }, [runtime, suspended])

  return runtime?.lenis
}
