import gsap from 'gsap'

export function playHeroEntrance(stage: HTMLElement, signal: AbortSignal) {
  const clearTransform = { y: 0, clearProps: 'transform' }
  const eyeStrokes = stage.querySelectorAll<SVGGeometryElement>('.aperture :is(path, circle)')
  const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })

  timeline
    .fromTo('.site-header :is(.header-start, .header-end)', { y: 9 }, { ...clearTransform, duration: .78, stagger: .07 }, 0)
    .fromTo('.site-header .wordmark', { y: 13 }, { ...clearTransform, duration: .95, ease: 'expo.out' }, .06)
    .fromTo('.hero-mask--the .hero-letter', { yPercent: 52 }, { yPercent: 0, duration: 1.24, ease: 'power4.out', clearProps: 'transform' }, .13)
    .fromTo('.hero-mask--art .hero-letter', { yPercent: 106 }, { yPercent: 0, duration: 1.23, ease: 'power4.out', clearProps: 'transform' }, .28)
    .fromTo('.hero-portrait-mask', { clipPath: 'polygon(0% 0%, 100% 0%, 100% 24%, 0% 16%)' }, {
      clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.55, ease: 'power3.out', clearProps: 'clipPath',
    }, .22)
    .fromTo('.hero-portrait img', { scale: 1.06 }, { scale: 1, duration: 1.76, ease: 'expo.out', clearProps: 'transform' }, .22)
    .fromTo('.hero-script', { clipPath: 'inset(0% -.3em 105% -.3em)', y: 16 }, {
      y: 0, clipPath: 'inset(-.3em -.3em -.3em -.3em)', duration: .96, ease: 'power4.out', clearProps: 'clipPath,transform',
    }, .66)
    .fromTo('.hero-mask--looking .hero-letter', { yPercent: 106 }, { yPercent: 0, duration: 1.15, ease: 'power4.out', clearProps: 'transform' }, .81)
    .fromTo('.hero-aside p, .hero-hours', { y: 16, opacity: 0 }, {
      y: 0, opacity: 1, duration: .88, stagger: .11, clearProps: 'transform,opacity',
    }, .67)
    .fromTo('.hero-ticket-reveal', { y: 24, clipPath: 'inset(100% 0% 0%)' }, {
      y: 0, clipPath: 'inset(0% 0% 0%)', duration: 1.03, ease: 'power4.out', clearProps: 'clipPath,transform',
    }, 1.01)

  if (eyeStrokes.length && stage.querySelector<SVGSVGElement>('.aperture')?.getBoundingClientRect().width) {
    const lengths = Array.from(eyeStrokes, stroke => stroke.getTotalLength())
    const length = (index: number) => lengths[index]
    timeline.fromTo(eyeStrokes, { strokeDasharray: length, strokeDashoffset: length }, {
      strokeDashoffset: 0, duration: .76, stagger: .055, clearProps: 'strokeDasharray,strokeDashoffset',
    }, .42)
  }

  stage.addEventListener('focusin', (event) => {
    if (event.target instanceof Element && event.target.closest('.site-header, .hero')) timeline.progress(1)
  }, { signal })
}

export function animateHeroScroll(hero: HTMLElement, intro: HTMLElement, headerHeight: () => number, signal: AbortSignal) {
  const pin = hero.closest<HTMLElement>('.hero-pin')!
  const wrapper = pin.parentElement!
  const portrait = hero.querySelector('.hero-portrait')!
  // Reserve scroll distance in CSS before GSAP mounts to keep the next section in place.
  wrapper.setAttribute('data-pinned', '')
  signal.addEventListener('abort', () => wrapper.removeAttribute('data-pinned'), { once: true })

  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      id: 'forma-hero',
      trigger: pin,
      start: () => `top ${headerHeight()}px`,
      end: () => `+=${parseFloat(getComputedStyle(wrapper).paddingBottom)}`,
      pin: true,
      pinSpacing: false,
      scrub: true,
      anticipatePin: 1,
    },
  })
    .to('.hero-ink--top, .hero-the-scroll', { yPercent: -10, xPercent: -2, duration: 1 }, 0)
    .to('.hero-looking-scroll', { yPercent: -14, xPercent: 1.2, duration: 1 }, 0)
    .to(portrait, { y: -28, x: 9, scale: 1.12, duration: 1 }, 0)
    .to('.hero-aside', { y: -38, opacity: .32, duration: .87 }, .13)
    .to('.hero-ticket-wrap', { yPercent: 108, autoAlpha: 0, duration: .76 }, .24)

  gsap.from(intro.querySelectorAll('.intro-index, [data-reveal]'), {
    y: -38,
    opacity: .72,
    stagger: .09,
    ease: 'none',
    scrollTrigger: { trigger: intro, start: 'top bottom', end: 'top 60%', scrub: true },
  })
}

export function enableHeroPointerMotion(hero: HTMLElement, signal: AbortSignal) {
  const stage = hero.querySelector<HTMLElement>('.hero-stage')!
  const ticketWrap = hero.querySelector<HTMLElement>('.hero-ticket-wrap')!
  const ticket = ticketWrap.querySelector('.hero-ticket')!
  const artwork = ticket.querySelector('.ticket-image-mask img')!
  const arrow = ticket.querySelector('.ticket-label svg')!
  const ease = { duration: .6, ease: 'power3.out' }

  function follow(element: Element) {
    const x = gsap.quickTo(element, 'x', ease)
    const y = gsap.quickTo(element, 'y', ease)
    return (left: number, top: number) => { x(left); y(top) }
  }

  const layers = Array.from(stage.querySelectorAll<HTMLElement>('[data-hero-pointer]'), element => ({
    move: follow(element),
    distance: Number(element.dataset.heroPointer),
  }))
  const moveTicket = follow(ticket)
  const moveArrow = follow(arrow)
  const scaleArtworkX = gsap.quickTo(artwork, 'scaleX', ease)
  const scaleArtworkY = gsap.quickTo(artwork, 'scaleY', ease)
  function scaleArtwork(scale: number) {
    scaleArtworkX(scale)
    scaleArtworkY(scale)
  }

  function offset(event: PointerEvent, element: HTMLElement) {
    const bounds = element.getBoundingClientRect()
    return {
      x: gsap.utils.clamp(-1, 1, 2 * (event.clientX - bounds.left) / bounds.width - 1),
      y: gsap.utils.clamp(-1, 1, 2 * (event.clientY - bounds.top) / bounds.height - 1),
    }
  }

  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return
    const { x, y } = offset(event, stage)
    layers.forEach(({ move, distance }) => move(x * distance * .8, y * distance * .6))
  }, { passive: true, signal })
  stage.addEventListener('pointerleave', () => layers.forEach(({ move }) => move(0, 0)), { signal })

  ticketWrap.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return
    const { x, y } = offset(event, ticketWrap)
    moveTicket(x * 6, -5 + y * 3)
  }, { passive: true, signal })
  ticketWrap.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return
    moveArrow(4, -3)
    scaleArtwork(1.11)
  }, { signal })
  ticketWrap.addEventListener('pointerleave', () => {
    moveTicket(0, 0)
    moveArrow(0, 0)
    scaleArtwork(1)
  }, { signal })
}
