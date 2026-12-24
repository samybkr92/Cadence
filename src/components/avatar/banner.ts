import type { CSSProperties } from 'react'
import { bannerById } from './palette'

/**
 * Style object that paints a banner — flat colour plus its pattern.
 *
 * Lives outside the SVG because a CSS gradient cannot be a `fill`. Anything
 * framing a character (the profile cover, the portrait ring) applies this and
 * the Avatar paints only the flat colour beneath it.
 */
export function bannerStyle(id: string | undefined): CSSProperties {
  const b = bannerById(id)
  return {
    backgroundColor: b.bg,
    backgroundImage: b.img === 'none' ? undefined : b.img,
    backgroundSize: b.size === 'auto' ? undefined : b.size,
  }
}
