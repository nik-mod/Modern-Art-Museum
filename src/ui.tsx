export function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {diagonal ? <path d="M5 19 19 5M5 5h14v14" /> : <path d="M3 12h17m-7-7 7 7-7 7" />}
    </svg>
  )
}

export function Plus() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2v20M2 12h20" /></svg>
}

export function Wordmark() {
  return <span className="wordmark" aria-hidden="true">Forma<span>.</span></span>
}

export function Aperture() {
  return (
    <svg className="aperture" viewBox="0 0 96 74" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth=".65">
        <path d="M2 37C21 15 33 7 48 7s27 8 46 30C75 59 63 67 48 67S21 59 2 37Z" />
        <path d="M2 37c18-13 34-19 46-19s28 6 46 19C76 50 60 56 48 56S20 50 2 37Z" />
        <path d="M48 7v60M18 37h60M48 1v3m0 66v3" />
        <circle cx="48" cy="37" r="16" /><circle cx="48" cy="37" r="10" /><circle cx="48" cy="37" r="4" />
        <path d="m38 24 20 26m3-24L35 48m3 2 20-26m3 24L35 26" />
      </g>
    </svg>
  )
}
