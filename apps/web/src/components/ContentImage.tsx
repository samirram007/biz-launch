// Renders a content photo as a <picture> with AVIF, WebP and JPG sources.
// The same base name must exist in public/images with .avif and .webp
// (the JPG stays as the fallback for older browsers).

function variantBase(src: string): string | null {
  if (!src.startsWith('/images/')) return null
  const match = src.match(/^(.*)\.(jpe?g|png)$/i)
  return match ? match[1] : null
}

export function ContentImage({
  src,
  alt = '',
  loading = 'lazy',
  width = 720,
  height = 390,
}: {
  src: string
  alt?: string
  loading?: 'lazy' | 'eager'
  width?: number
  height?: number
}) {
  const base = variantBase(src)

  if (!base) {
    return <img src={src} alt={alt} loading={loading} width={width} height={height} />
  }

  return (
    <picture>
      <source srcSet={`${base}.avif`} type="image/avif" />
      <source srcSet={`${base}.webp`} type="image/webp" />
      <img
        src={src}
        alt={alt}
        loading={loading}
        width={width}
        height={height}
        decoding="async"
      />
    </picture>
  )
}
