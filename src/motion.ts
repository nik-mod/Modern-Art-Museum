import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { animateHeroScroll, enableHeroPointerMotion, playHeroEntrance } from './heroMotion'

gsap.registerPlugin(ScrollTrigger)

export function createMotion() {
  const lenis = new Lenis({
    autoRaf: false,
    lerp: 0.11,
    smoothWheel: true,
    virtualScroll: ({ event }) => !(event instanceof WheelEvent && event.shiftKey && event.target instanceof Element && event.target.closest('.gallery-window')),
  })
  const tick = (time: number) => lenis.raf(time * 1000)
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  const page = document.documentElement
  const initialHome = window.location.pathname === '/'
  let heroEntered = initialHome && !page.hasAttribute('data-hero-entrance')

  return {
    lenis,
    mount(stage: HTMLDivElement) {
      const hero = stage.querySelector<HTMLElement>('.hero')
      const pending = page.hasAttribute('data-hero-entrance')
      const enter = hero && !heroEntered && !window.location.hash && (!pending || window.scrollY < 16)
      page.removeAttribute('data-hero-entrance')
      if (hero) heroEntered = true
      return mountMotion(stage, lenis, hero, Boolean(enter))
    },
    destroy() {
      gsap.ticker.remove(tick)
      lenis.destroy()
    },
  }
}

function mountMotion(stage: HTMLDivElement, lenis: Lenis, hero: HTMLElement | null, enter: boolean) {
  const media = gsap.matchMedia(stage)
  const mounted = new AbortController()
  const entrance = enter ? gsap.context(() => playHeroEntrance(stage, mounted.signal), stage) : undefined
  const header = stage.querySelector<HTMLElement>('.site-header')
  const headerHeight = () => header?.offsetHeight ?? 0
  const intro = stage.querySelector<HTMLElement>('.home-intro')

  if (hero) {
    const portrait = hero.querySelector<HTMLImageElement>('.hero-portrait img')
    void Promise.all([document.fonts.ready, portrait?.decode().catch(() => undefined)]).then(() => {
      if (!mounted.signal.aborted) ScrollTrigger.refresh(true)
    })
  }

  media.add({
    small: '(max-width: 959px)',
    desktop: '(min-width: 960px)',
    heroPin: '(min-width: 960px) and (min-height: 620px)',
    heroPointer: '(min-width: 960px) and (hover: hover) and (pointer: fine)',
    collection: '(960px <= width <= 3080px) and (min-height: 620px) and (pointer: fine)',
  }, ({ conditions }) => {
    const listeners = new AbortController()
    const pinnedHero = hero && intro && conditions?.heroPin
    if (pinnedHero) animateHeroScroll(hero, intro, headerHeight, listeners.signal)
    if (hero && conditions?.heroPointer) enableHeroPointerMotion(hero, listeners.signal)

    const room = stage.querySelector('.feature-room')
    if (room) {
      const detail = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: room, start: 'top bottom', end: 'bottom 15%', scrub: true },
      })
      detail.to('.feature-art img', { scale: conditions?.desktop ? 1.18 : 1.1, duration: 1 }, 0)
      if (conditions?.desktop) {
        detail
          .from('.feature-copy h2 > span > span', { yPercent: 100, duration: .28, stagger: .06 }, .04)
          .from('.feature-copy p, .feature-copy a, .feature-credit', { y: 18, duration: .24, stagger: .035 }, .13)
      }
    }

    const collection = stage.querySelector<HTMLElement>('.home-collection')
    if (collection && conditions?.collection) connectCollection(collection, lenis, headerHeight, listeners.signal)

    const reveals = gsap.context(() => {}, stage)
    const observer = new IntersectionObserver((items) => {
      reveals.add(() => {
        for (const { isIntersecting, target } of items) {
          if (!isIntersecting) continue
          observer.unobserve(target)
          const from = target.hasAttribute('data-image') ? { clipPath: 'inset(0 0 12% 0)' } : { y: 14 }
          gsap.from(target, { ...from, ease: 'power3.out', duration: .65, clearProps: 'transform,clipPath' })
        }
      })
    }, { rootMargin: '0px 0px 12% 0px' })
    stage.querySelectorAll('[data-reveal], [data-image]').forEach((target) => {
      if (pinnedHero && intro.contains(target)) return
      if (target.getBoundingClientRect().top > innerHeight) observer.observe(target)
    })

    const mark = stage.querySelector('[data-footer-mark] .wordmark')
    if (mark) gsap.from(mark, {
      yPercent: 32, ease: 'none',
      scrollTrigger: { trigger: mark.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: true },
    })

    const refresh = () => ScrollTrigger.refresh(true)
    stage.querySelectorAll('details').forEach((details) => {
      details.addEventListener('transitionend', (event) => {
        if (event.propertyName === 'block-size') refresh()
      }, { signal: listeners.signal })
      if (!CSS.supports('interpolate-size: allow-keywords')) {
        details.addEventListener('toggle', refresh, { signal: listeners.signal })
      }
    })
    const frame = requestAnimationFrame(refresh)
    return () => {
      cancelAnimationFrame(frame)
      listeners.abort()
      observer.disconnect()
      reveals.revert()
    }
  })
  return () => {
    mounted.abort()
    entrance?.revert()
    media.revert()
  }
}

function connectCollection(section: HTMLElement, lenis: Lenis, headerHeight: () => number, signal: AbortSignal) {
  const rail = section.querySelector<HTMLElement>('.gallery-window')!
  let distance = 0
  let projected = rail.scrollLeft

  rail.setAttribute('data-linked-scroll', '')
  rail.removeAttribute('data-lenis-prevent-wheel')
  const markPinned = ({ isActive }: ScrollTrigger) => rail.toggleAttribute('data-page-scroll', isActive)
  function projectFromPage({ progress }: ScrollTrigger) {
    const position = progress * distance
    if (Math.abs(rail.scrollLeft - position) >= 2) rail.scrollLeft = position
    projected = rail.scrollLeft
  }

  const trigger = ScrollTrigger.create({
    id: 'collection-rail',
    trigger: section,
    pin: section,
    start: () => `center center+=${headerHeight() / 2}px`,
    end: () => {
      distance = rail.scrollWidth - rail.clientWidth
      return `+=${Math.max(280, distance)}`
    },
    anticipatePin: 1,
    onToggle: markPinned,
    onRefresh: (state) => {
      markPinned(state)
      if (state.isActive) projectFromPage(state)
    },
    onUpdate: projectFromPage,
  })

  rail.addEventListener('scroll', () => {
    const position = rail.scrollLeft
    // Page-driven updates already moved the rail. Direct gestures move the page's pin progress instead.
    if (!trigger.isActive || !distance || Math.abs(position - projected) < 1) return
    projected = position
    const top = trigger.start + (trigger.end - trigger.start) * position / distance
    // Leave room for the next page-scroll gesture to exit the pin at either end.
    lenis.scrollTo(gsap.utils.clamp(trigger.start + 1, trigger.end - 1, top), { immediate: true })
  }, { passive: true, signal })
  signal.addEventListener('abort', () => {
    rail.removeAttribute('data-page-scroll')
    rail.removeAttribute('data-linked-scroll')
    rail.setAttribute('data-lenis-prevent-wheel', '')
  }, { once: true })
}
