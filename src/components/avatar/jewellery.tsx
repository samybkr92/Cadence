import type { ReactElement } from 'react'
import { INK, STROKE, type JewelId } from './palette'

/**
 * Jewellery.
 *
 * WHERE IT SITS, AND WHY. Earrings hang at the earlobes (x 34.6 / 85.4,
 * y 58-66) and necklaces sit on the throat and collarbone (y 88-100). Both are
 * drawn BEFORE the hair's front layer, which is deliberate: on a covered style
 * the hijab is painted over them and the earrings disappear under the fabric,
 * which is what actually happens. Nothing has to be hidden by hand.
 *
 * The neck runs x 52.6-67.4 from y 68 to 88, and the shoulders start at 87.5,
 * so a chain crossing y 90-99 lies on the garment rather than floating.
 */
export function Jewellery({ id, color }: { id: JewelId; color: string }) {
  if (!id) return null

  const edge = { stroke: INK, strokeWidth: STROKE * 0.7, strokeLinejoin: 'round' as const }
  const chain = {
    stroke: color,
    strokeWidth: 2.4,
    fill: 'none',
    strokeLinecap: 'round' as const,
  }

  /** A pair, mirrored on the two lobes. */
  const pair = (node: (x: number, k: string) => ReactElement) => (
    <g>{node(34.6, 'l')}{node(85.4, 'r')}</g>
  )

  switch (id) {
    case 'studs':
      return pair((x, k) => <circle key={k} cx={x} cy={60.4} r={2.5} fill={color} {...edge} />)

    case 'drops':
      return pair((x, k) => (
        <g key={k}>
          <circle cx={x} cy={59.4} r={1.8} fill={color} />
          <path d={`M ${x} 59.4 V 64.4`} {...chain} strokeWidth={1.8} />
          <circle cx={x} cy={66.4} r={2.8} fill={color} {...edge} />
        </g>
      ))

    case 'hoops':
      return pair((x, k) => (
        <circle key={k} cx={x} cy={64} r={4.6} stroke={color} strokeWidth={2.2} fill="none" />
      ))

    case 'bighoops':
      return pair((x, k) => (
        <circle key={k} cx={x} cy={66.4} r={7.4} stroke={color} strokeWidth={2.4} fill="none" />
      ))

    // A flat teardrop, the shape khalkhal and Kabyle earrings tend to take.
    case 'teardrop':
      return pair((x, k) => (
        <path key={k} d={`M ${x} 59.4 C ${x - 4} 63.4 ${x - 3.4} 69.4 ${x} 70.4 C ${x + 3.4} 69.4 ${x + 4} 63.4 ${x} 59.4 Z`} fill={color} {...edge} />
      ))

    case 'chain':
      return <path d="M 47.4 89.4 Q 60 99.4 72.6 89.4" {...chain} />

    // A chain with something on it, sitting where a pendant sits.
    case 'pendant':
      return (
        <g>
          <path d="M 46.6 89 Q 60 100.6 73.4 89" {...chain} />
          <circle cx={60} cy={100.4} r={3.4} fill={color} {...edge} />
        </g>
      )

    // The khamsa, worn across the Maghreb.
    case 'khamsa':
      return (
        <g>
          <path d="M 46.6 88.6 Q 60 99.4 73.4 88.6" {...chain} />
          <path
            d="M 56.6 100 C 56.6 97.6 57.2 96.4 58 96.4 C 58.8 96.4 59 97.6 59 99 V 100.4 M 61 100.4 V 99 C 61 97.6 61.2 96.4 62 96.4 C 62.8 96.4 63.4 97.6 63.4 100 M 56.6 100 C 55.4 99 54.4 99.4 54.6 100.6 C 54.8 103.6 56.8 106.6 60 106.6 C 63.2 106.6 65.2 103.6 65.4 100.6 C 65.6 99.4 64.6 99 63.4 100"
            fill={color}
            stroke={INK}
            strokeWidth={STROKE * 0.55}
            strokeLinejoin="round"
          />
        </g>
      )

    // Two chains at different lengths.
    case 'layered':
      return (
        <g>
          <path d="M 48.6 89 Q 60 96.4 71.4 89" {...chain} strokeWidth={2} />
          <path d="M 45.6 89.4 Q 60 102.4 74.4 89.4" {...chain} strokeWidth={2} />
        </g>
      )

    // Sits high on the throat rather than on the collarbone.
    case 'choker':
      return (
        <g>
          <path d="M 52.6 87.4 Q 60 91.4 67.4 87.4" stroke={color} strokeWidth={3.4} fill="none" strokeLinecap="round" />
          <circle cx={60} cy={90.2} r={2.2} fill={color} {...edge} />
        </g>
      )

    // Crescents at the ear. A hilal reads instantly at this size and is the
    // one earring shape here that is neither a circle nor a teardrop. The
    // shape is one path: the outer arc, then a tighter inner arc back the
    // other way, which is what carves the bite out of it.
    case 'crescent':
      return pair((x, k) => (
        <path
          key={k}
          d={`M ${x - 3.2} 60.2 A 4.2 4.2 0 1 0 ${x + 3.2} 60.2 A 3 3 0 1 1 ${x - 3.2} 60.2 Z`}
          fill={color}
          {...edge}
        />
      ))

    default:
      return null
  }
}
