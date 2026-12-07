import type { Artwork } from './content'

export function ArtImage({ art, sizes, priority = false, reveal = false }: {
  art: Artwork
  sizes: string
  priority?: boolean
  reveal?: boolean
}) {
  const { name, width, height, variants } = art.image
  const source = (size: number) => `/art/${name}-${size}.avif`
  return (
    <img
      src={source(width)}
      srcSet={variants.map((size) => `${source(size)} ${size}w`).join(', ')}
      sizes={sizes}
      width={width}
      height={height}
      alt={art.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding={priority ? undefined : 'async'}
      data-image={reveal ? '' : undefined}
    />
  )
}
