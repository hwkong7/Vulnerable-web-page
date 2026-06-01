import { useState, type CSSProperties } from 'react'

const EXTS = ['.jpg', '.png', '.jpeg', '.webp']

interface Props {
  /** Either a full URL/path with extension, or an extension-less base path. */
  base?: string | null
  alt: string
  fallback?: string
  className?: string
  style?: CSSProperties
}

/**
 * Renders a product image. If `base` has no extension, it tries .jpg/.png/etc
 * in turn; if every attempt fails (or there is no image) it shows a cute emoji.
 */
export default function SmartImage({ base, alt, fallback = '🧁', className, style }: Props) {
  const [attempt, setAttempt] = useState(0)

  if (!base) return <span>{fallback}</span>

  const hasExt = /\.[a-z0-9]{2,4}$/i.test(base) || base.startsWith('http')
  const candidates = hasExt ? [base] : EXTS.map((ext) => base + ext)

  if (attempt >= candidates.length) return <span>{fallback}</span>

  return (
    <img
      src={candidates[attempt]}
      alt={alt}
      className={className}
      style={style}
      onError={() => setAttempt((a) => a + 1)}
    />
  )
}
