import { INK, STROKE, type AccessoryId } from './palette'

/**
 * Glasses and face details.
 *
 * WHERE THESE ARE ALLOWED TO SIT. Every pair of glasses here stays on the
 * FACE plane — between the brows at y 43 and the cheeks at y 62, inside
 * x 36-84. Nothing reaches the ears, the crown or the neck. That is what lets
 * one set work with all sixty haircuts and, above all, with the hijab: a
 * covered style hides the ears and the hairline entirely, so an earring drawn
 * here would vanish under the fabric. Glasses sit in front of a face whatever
 * surrounds it.
 *
 * Headphones are the one deliberate exception, and they work by going the
 * other way rather than by splitting the difference: the band arcs OUTSIDE
 * every haircut in the set, and the cups sit past the ears at x 30 / x 90. So
 * they never interleave with hair, a cap or a hijab — they pass over the lot,
 * which is how they are worn.
 *
 * They are drawn LAST, above the hairline layer, because a fringe reaching
 * y 38-42 would otherwise cross the top rim on the longer cuts.
 *
 * The eyes are at x 50.5 and 69.5, y 54. Lenses are centred on those.
 */
export function Accessory({
  id,
  color,
  hatColor,
}: {
  id: AccessoryId
  color: string
  /** Headphones only. Glasses are ink; a headphone shell in ink is a black
      object on black hair, which is exactly how it first shipped — invisible
      on nine of the fifteen hair colours. It takes the wearer's headwear
      colour instead, so it is both visible and theirs to choose. */
  hatColor?: string
}) {
  if (!id) return null

  const line = {
    stroke: color,
    strokeWidth: STROKE * 0.82,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  /** The bridge and arms every pair shares, so they read as one family. */
  const frame = (
    <>
      <path d="M 57.2 53 Q 60 51.4 62.8 53" {...line} />
      <path d="M 41.6 52 L 36.4 50.4" {...line} />
      <path d="M 78.4 52 L 83.6 50.4" {...line} />
    </>
  )

  switch (id) {
    case 'round':
      return (
        <g>
          <circle cx={50.5} cy={54} r={8} {...line} />
          <circle cx={69.5} cy={54} r={8} {...line} />
          {frame}
        </g>
      )

    case 'square':
      return (
        <g>
          <rect x={42} y={47.4} width={17} height={13.2} rx={2.6} {...line} />
          <rect x={61} y={47.4} width={17} height={13.2} rx={2.6} {...line} />
          {frame}
        </g>
      )

    // Lenses with no rim beneath: only the top bar and the bridge are drawn.
    case 'rimless':
      return (
        <g>
          <path d="M 42.6 50.4 H 58.4 A 7 7 0 0 1 42.6 50.4 Z" {...line} />
          <path d="M 61.6 50.4 H 77.4 A 7 7 0 0 1 61.6 50.4 Z" {...line} />
          {frame}
        </g>
      )

    // Teardrop aviators in thin wire, tinted rather than blacked out. This is
    // what replaced the old blocky sunglasses: the same job, but the weight is
    // in the shape instead of in the rim.
    case 'sun':
    case 'aviator':
      return (
        <g>
          <path
            d="M 42 49.4 C 46.6 47.8 55.4 47.8 58.6 49.4 C 58.6 55.4 55.4 60.4 50.4 60.4 C 45.4 60.4 42 55.4 42 49.4 Z"
            {...line}
            fill={color}
            fillOpacity={0.34}
          />
          <path
            d="M 61.4 49.4 C 64.6 47.8 73.4 47.8 78 49.4 C 78 55.4 74.6 60.4 69.6 60.4 C 64.6 60.4 61.4 55.4 61.4 49.4 Z"
            {...line}
            fill={color}
            fillOpacity={0.34}
          />
          {/* The double bar across the bridge is what makes an aviator one. */}
          <path d="M 58.6 49.8 H 61.4 M 58.4 52.8 Q 60 51.6 61.6 52.8" {...line} />
          <path d="M 42.2 48.8 L 36.4 49.6 M 77.8 48.8 L 83.6 49.6" {...line} />
        </g>
      )

    // Half-moons sitting low, the way reading glasses are worn.
    case 'half':
      return (
        <g>
          <path d="M 42.6 54.6 A 8 8 0 0 0 58.4 54.6 Z" {...line} />
          <path d="M 61.6 54.6 A 8 8 0 0 0 77.4 54.6 Z" {...line} />
          <path d="M 58.4 54.6 H 61.6" {...line} />
          <path d="M 42.6 54.6 L 36.8 51.6 M 77.4 54.6 L 83.2 51.6" {...line} />
        </g>
      )

    // Tall narrow ovals in thin wire — the quietest pair in the set, and the
    // one that suits a long face where the round ones sit wide.
    case 'thick':
    case 'oval':
      return (
        <g>
          <ellipse cx={50.5} cy={54} rx={7.2} ry={8.4} {...line} />
          <ellipse cx={69.5} cy={54} rx={7.2} ry={8.4} {...line} />
          {frame}
        </g>
      )

    // Browline: a bar across the top, bare wire under the lens. Half the
    // frame carries all the weight, which is what makes it read as tailored
    // rather than heavy.
    case 'cat':
    case 'browline':
      return (
        <g>
          <path
            d="M 41.8 49.2 C 46 47.4 55 47.4 59 49.2 L 59 50 C 59 55.8 55.2 60.2 50.4 60.2 C 45.6 60.2 41.8 55.8 41.8 50 Z"
            {...line}
            fill={color}
            fillOpacity={0.16}
          />
          <path
            d="M 61 49.2 C 65 47.4 74 47.4 78.2 49.2 L 78.2 50 C 78.2 55.8 74.4 60.2 69.6 60.2 C 64.8 60.2 61 55.8 61 50 Z"
            {...line}
            fill={color}
            fillOpacity={0.16}
          />
          {/* The brow bar, drawn heavier than the rim it sits on. */}
          <path
            d="M 41.8 49.2 C 46 47.4 55 47.4 59 49.2 M 61 49.2 C 65 47.4 74 47.4 78.2 49.2 M 59 49.6 H 61"
            stroke={color}
            strokeWidth={STROKE * 1.35}
            fill="none"
            strokeLinecap="round"
          />
          <path d="M 41.8 50.4 L 36.2 49.8 M 78.2 50.4 L 83.8 49.8" {...line} />
        </g>
      )

    // Over-ear headphones. The one thing here that leaves the face plane, and
    // deliberately so: the band arcs OUTSIDE the head at y 14, wider than any
    // haircut in the set, and the cups sit past the ears at x 30 / x 90. Drawn
    // last like everything in this layer, so it reads as worn over the hair,
    // over a cap and over the hijab rather than tangled in them.
    case 'sport':
    case 'headphones': {
      const shell = hatColor || '#3A3F4A'
      return (
        <g>
          {/* Ink first and wider, shell over it: that is how a stroked line
              gets an outline on both sides without becoming a filled shape. */}
          <path
            d="M 30.6 62 C 25.4 39 33.4 13.4 60 13.4 C 86.6 13.4 94.6 39 89.4 62"
            stroke={INK}
            strokeWidth={STROKE * 1.8 + 3.2}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 30.6 62 C 25.4 39 33.4 13.4 60 13.4 C 86.6 13.4 94.6 39 89.4 62"
            stroke={shell}
            strokeWidth={STROKE * 1.8}
            fill="none"
            strokeLinecap="round"
          />
          {/* The padded strip along the top of the band. */}
          <path
            d="M 43.4 18.6 C 50 14.6 70 14.6 76.6 18.6"
            stroke={INK}
            strokeWidth={2.4}
            fill="none"
            strokeLinecap="round"
            opacity={0.45}
          />
          <rect x={23} y={49.4} width={15} height={21} rx={7} fill={shell} stroke={INK} strokeWidth={STROKE} />
          <rect x={82} y={49.4} width={15} height={21} rx={7} fill={shell} stroke={INK} strokeWidth={STROKE} />
          <path
            d="M 27.4 55 L 27.4 64.6 M 92.6 55 L 92.6 64.6"
            stroke="#FFFFFF"
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={0.45}
          />
        </g>
      )
    }

    // Not glasses. Face details, so somebody who wears none still has a choice.
    case 'freckles':
      return (
        <g fill={color} opacity={0.75}>
          {[[45.6, 61.4], [49, 63], [52.4, 61.6], [67.6, 61.6], [71, 63], [74.4, 61.4]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.15} />
          ))}
        </g>
      )

    // Two creases at the corners of the smile. Like the freckles and the
    // mole, this is not eyewear — it is here so somebody who wears no glasses
    // still has something to choose.
    case 'dimples':
      return (
        <g stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.55}>
          <path d="M 47.4 66.6 Q 46 70 47.8 73.4" />
          <path d="M 72.6 66.6 Q 74 70 72.2 73.4" />
        </g>
      )

    case 'mole':
      return <circle cx={71.4} cy={68.6} r={1.6} fill={color} />

    default:
      return null
  }
}
