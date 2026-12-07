import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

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

  return {
    lenis,
    mount: (stage: HTMLDivElement) => mountMotion(stage, lenis),
    destroy() {
      gsap.ticker.remove(tick)
      lenis.destroy()
    },
  }
}

function mountMotion(stage: HTMLDivElement, lenis: Lenis) {
  const media = gsap.matchMedia(stage)
  const header = stage.querySelector<HTMLElement>('.site-header')
  const headerHeight = () => header?.offsetHeight ?? 0

  media.add({
    small: '(max-width: 959px)',
    desktop: '(min-width: 960px)',
    collection: '(960px <= width <= 3080px) and (min-height: 620px) and (pointer: fine)',
  }, ({ conditions }) => {
    const listeners = new AbortController()
    const hero = stage.querySelector('.hero')
    if (hero && conditions?.desktop) {
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
        .to('.hero-ink--top', { yPercent: -8 }, 0)
        .to('.hero-portrait', { yPercent: 2 }, 0)
        .to('.hero-ink--front', { yPercent: -16, xPercent: -1.5 }, 0)
        .to('.hero-ticket-wrap', { yPercent: 15 }, 0)

      const room = stage.querySelector('.feature-room')!
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: room, start: 'top 75%', end: () => `top ${headerHeight()}px`, scrub: true } })
        .from('.feature-copy h2 > span > span', { yPercent: 105, duration: 0.55, stagger: 0.16 }, 0)
        .from('.feature-copy p, .feature-copy a, .feature-credit', { y: 18, duration: 0.38, stagger: 0.08 }, 0.3)

      gsap.to('.feature-art img', {
        scale: 1.32,
        ease: 'none',
        scrollTrigger: { trigger: room, start: () => `top ${headerHeight()}px`, end: '+=45%', pin: true, scrub: true, anticipatePin: 1 },
      })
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
  return () => media.revert()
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
