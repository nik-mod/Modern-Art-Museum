import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArtImage } from './ArtImage'
import { collection } from './content'
import { Arrow } from './ui'

const [vermeer, cezanne, hokusai, ...others] = collection
const works = [cezanne, hokusai, vermeer, ...others]

export function CollectionRail() {
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const progress = useRef<HTMLSpanElement>(null)
  const previous = useRef<HTMLButtonElement>(null)
  const next = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const rail = viewport.current!
    const meter = progress.current!
    const backButton = previous.current!
    const forwardButton = next.current!
    const listeners = new AbortController()
    let max = 0
    let drag: { id: number; start: number; left: number } | undefined

    function update() {
      const position = rail.scrollLeft
      meter.style.transform = `scaleX(${max ? Math.min(1, 0.12 + position / max * 0.88) : 1})`
      backButton.disabled = position <= 1
      forwardButton.disabled = position >= max - 1
    }

    const layout = new ResizeObserver(() => {
      max = Math.max(0, rail.scrollWidth - rail.clientWidth)
      update()
    })
    layout.observe(rail)
    layout.observe(track.current!)
    rail.addEventListener('scroll', update, { passive: true, signal: listeners.signal })

    rail.addEventListener('wheel', (event) => {
      const { ctrlKey, shiftKey, deltaX, deltaY, deltaMode } = event
      if (rail.hasAttribute('data-linked-scroll') || ctrlKey || shiftKey || Math.abs(deltaX) >= Math.abs(deltaY) || !event.cancelable) return
      const position = rail.scrollLeft
      if (deltaY > 0 ? position >= max - 1 : position <= 1) return
      event.preventDefault()
      rail.scrollLeft = position + deltaY * (deltaMode === 1 ? 16 : deltaMode === 2 ? rail.clientWidth : 1)
    }, { passive: false, signal: listeners.signal })

    rail.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch' || event.button !== 0 || !max) return
      drag = { id: event.pointerId, start: event.clientX, left: rail.scrollLeft }
      rail.setPointerCapture(event.pointerId)
      rail.dataset.dragging = ''
    }, { signal: listeners.signal })

    rail.addEventListener('pointermove', (event) => {
      if (drag?.id === event.pointerId) rail.scrollLeft = drag.left + drag.start - event.clientX
    }, { signal: listeners.signal })

    const finish = () => { drag = undefined; delete rail.dataset.dragging }
    rail.addEventListener('lostpointercapture', finish, { signal: listeners.signal })
    return () => { layout.disconnect(); listeners.abort() }
  }, [])

  function step(direction: number) {
    const rail = viewport.current!
    rail.scrollBy({ left: direction * rail.clientWidth * 0.72, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return (
    <section className="home-collection home-gutter" aria-labelledby="collection-title">
      <div className="section-heading collection-heading">
        <h2 id="collection-title" className="display" data-reveal>The <em>collection</em></h2>
        <div className="collection-actions">
          <Link className="text-link" to="/collection">Explore the collection <Arrow diagonal /></Link>
          <div className="gallery-control-group">
            <p className="gallery-hint">Drag or scroll to explore</p>
            <div className="gallery-controls">
              <button type="button" className="gallery-previous" aria-label="Scroll gallery left" aria-controls="collection-rail" onClick={() => step(-1)} ref={previous} disabled><Arrow /></button>
              <button type="button" aria-label="Scroll gallery right" aria-controls="collection-rail" onClick={() => step(1)} ref={next}><Arrow /></button>
            </div>
          </div>
        </div>
      </div>
      <div id="collection-rail" className="gallery-window" ref={viewport} tabIndex={0} role="region" aria-label="Collection artwork gallery" data-lenis-prevent-horizontal data-lenis-prevent-wheel>
        <div className="gallery-track" ref={track}>
          {works.map((work, index) => (
            <figure className="gallery-work" key={work.image.name}>
              <div className="gallery-image"><ArtImage art={work} sizes={work.image.width < work.image.height ? '(max-width: 640px) min(55vw, 190px), (max-width: 959px) 205px, min(23vw, 400px)' : '(max-width: 640px) 70vw, (max-width: 860px) 275px, 32vw'} /></div>
              <figcaption><span className="eyebrow gallery-number">{String(index + 1).padStart(2, '0')}</span><span><span className="gallery-title">{work.title}</span><span>{work.artist} · {work.date}</span></span><span className="eyebrow gallery-kind">{work.kind}</span></figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="gallery-progress" aria-hidden="true"><span ref={progress} /></div>
    </section>
  )
}
