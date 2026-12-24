import { INK, STROKE, shade } from './palette'
import type { TopId } from './palette'

/**
 * What the character is wearing.
 *
 * The shoulders used to be one fixed path with a collar curve, identical for
 * everyone, so a character could change hair, face and colour but never their
 * clothes. Each top below replaces that block entirely.
 *
 * All of them are built on the same shoulder line — from (15.5, 120) up over
 * the neck at y 87.5 and down to (104.5, 120) — so the head, neck and hair
 * that falls over the shoulders keep sitting correctly whichever is chosen.
 * They differ at the neckline and in what is layered on top: a collar, a hood,
 * a zip, buttons, a placket.
 */

const SHOULDERS =
  'M 15.5 120 C 15.5 101.5 29.5 90.5 44 87.5 L 76 87.5 C 90.5 90.5 104.5 101.5 104.5 120 Z'

export function Top({ id, color }: { id: TopId; color: string }) {
  const edge = { stroke: INK, strokeWidth: STROKE, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  const dark = shade(color, 0.22)
  const darker = shade(color, 0.38)

  const body = <path d={SHOULDERS} fill={color} {...edge} />

  switch (id) {
    // Round neck, nothing else. The plain baseline.
    case 'tee':
      return (
        <g>
          {body}
          <path d="M 47.5 88.4 Q 60 99.5 72.5 88.4" fill={dark} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
        </g>
      )

    // Sleeves and a wider ribbed neck; the seams are what read at small size.
    case 'sweater':
      return (
        <g>
          {body}
          <path d="M 45 89.4 Q 60 102 75 89.4" fill={dark} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
          <path d="M 44.5 90 C 40 99 37.5 109 37 120" stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <path d="M 75.5 90 C 80 99 82.5 109 83 120" stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        </g>
      )

    // A hood bunched behind the neck, plus the drawstrings and pocket seam.
    case 'hoodie':
      return (
        <g>
          {/* The hood sits behind the shoulders, so it is drawn first. */}
          <path
            d="M 40 92 C 34 100 32 110 33 120 L 87 120 C 88 110 86 100 80 92 C 74 86 46 86 40 92 Z"
            fill={darker}
            {...edge}
          />
          {body}
          <path
            d="M 46 87.8 C 44 95 48 103 53 107 L 60 100 L 67 107 C 72 103 76 95 74 87.8 C 66 92 54 92 46 87.8 Z"
            fill={darker}
            {...edge}
          />
          <path d="M 55 104 L 56.5 114" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M 65 104 L 63.5 114" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={56.8} cy={115.4} r={2.2} fill={INK} />
          <circle cx={63.2} cy={115.4} r={2.2} fill={INK} />
        </g>
      )

    // Collar and a buttoned placket down the middle.
    case 'shirt':
      return (
        <g>
          {body}
          {/* The opening, showing what is worn underneath. */}
          <path d="M 51.5 88 L 60 102 L 68.5 88 Z" fill={shade(color, 0.5)} {...edge} />
          {/* Two collar flaps folding down towards the placket. */}
          <path d="M 45 88 L 60 102 L 51.5 88 Z" fill={dark} {...edge} />
          <path d="M 75 88 L 60 102 L 68.5 88 Z" fill={dark} {...edge} />
          {/* Placket and buttons. */}
          <path d="M 60 102 L 60 120" stroke={dark} strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={60} cy={108} r={1.8} fill={INK} />
          <circle cx={60} cy={115.5} r={1.8} fill={INK} />
        </g>
      )

    // Short placket with two buttons and a soft collar.
    case 'polo':
      return (
        <g>
          {body}
          <path d="M 51 88 L 60 97 L 69 88 L 73 90.4 L 60 103 L 47 90.4 Z" fill={dark} {...edge} />
          <path d="M 60 97 L 60 110" stroke={dark} strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={60} cy={101.5} r={1.7} fill={INK} />
          <circle cx={60} cy={107.5} r={1.7} fill={INK} />
        </g>
      )

    // Open jacket over a lighter tee, with a zip pull.
    case 'jacket':
      return (
        <g>
          {/* A lighter layer underneath, visible down the open front. */}
          <path d={SHOULDERS} fill={shade(color, 0.55)} {...edge} />
          {/* Two symmetric panels, left open over the centre. */}
          <path d="M 44 87.6 C 34 91.4 21.6 102 15.5 120 L 54 120 L 54 97 Z" fill={color} {...edge} />
          <path d="M 76 87.6 C 86 91.4 98.4 102 104.5 120 L 66 120 L 66 97 Z" fill={color} {...edge} />
          {/* The front edges, and the zip pull sitting between them. */}
          <path d="M 54 97 L 54 120 M 66 97 L 66 120" stroke={dark} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M 60 99 L 60 109" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={60} cy={110.6} r={2.4} fill={INK} />
        </g>
      )

    // An open cardigan over a lighter layer. Two front panels and a button
    // band, which is what separates it from the jacket: no zip, no collar.
    case 'cardigan':
      return (
        <g>
          <path d={SHOULDERS} fill={shade(color, 0.55)} {...edge} />
          <path d="M 44 87.6 C 35 91.6 22.6 102.4 15.5 120 L 52 120 L 52 94 Z" fill={color} {...edge} />
          <path d="M 76 87.6 C 85 91.6 97.4 102.4 104.5 120 L 68 120 L 68 94 Z" fill={color} {...edge} />
          {/* The button band down the right panel, and the buttons on it. */}
          <path d="M 68 94 L 68 120" stroke={darker} strokeWidth={2.6} strokeLinecap="round" />
          <circle cx={64.4} cy={101} r={1.7} fill={INK} />
          <circle cx={64.4} cy={109} r={1.7} fill={INK} />
          <circle cx={64.4} cy={117} r={1.7} fill={INK} />
          {/* Ribbed cuff lines, so the knit reads at small sizes. */}
          <path d="M 30 106 C 28 111 26.8 115.6 26.4 120" stroke={dark} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d="M 90 106 C 92 111 93.2 115.6 93.6 120" stroke={dark} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>
      )

    // A sleeveless vest over a shirt: the armholes are the whole silhouette,
    // so the sleeves are drawn in the lighter under-layer and the vest stops
    // short of them.
    case 'vest':
      return (
        <g>
          <path d={SHOULDERS} fill={shade(color, 0.5)} {...edge} />
          <path
            d="M 47 88.4 C 40 92 35.6 100 34.4 120 L 85.6 120 C 84.4 100 80 92 73 88.4 C 68 93.6 52 93.6 47 88.4 Z"
            fill={color}
            {...edge}
          />
          {/* The V of the neckline, and the seam down the middle. */}
          <path d="M 49.6 89.4 L 60 100 L 70.4 89.4" stroke={darker} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <path d="M 60 100 L 60 120" stroke={darker} strokeWidth={2} strokeLinecap="round" opacity={0.75} />
        </g>
      )

    // Zip all the way up, so the neckline is high and straight.
    case 'track':
      return (
        <g>
          {body}
          <path d="M 46 87.5 C 44.6 92 44.6 96 46 100 L 74 100 C 75.4 96 75.4 92 74 87.5 Z" fill={darker} {...edge} />
          <path d="M 60 88 L 60 120" stroke={darker} strokeWidth={2.6} strokeLinecap="round" />
          <path d="M 38 92 C 36.6 102 36 111 36 120" stroke="#F3F1EA" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
          <path d="M 82 92 C 83.4 102 84 111 84 120" stroke="#F3F1EA" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
        </g>
      )

    // A folded collar standing up the neck. The fold line is what separates it
    // from a plain high neckline — without it this is just a tee drawn taller.
    case 'turtleneck':
      return (
        <g>
          {body}
          {/* The roll sits on the neck, between the jaw at y 81 and the
              shoulders at y 87.5. Drawn any higher it disappears behind the
              head and the garment reads as a tee with a thick collar. */}
          <path d="M 46.4 89 C 45.2 84 45.6 80.4 47.4 77.6 C 53 80.4 67 80.4 72.6 77.6 C 74.4 80.4 74.8 84 73.6 89 Z" fill={color} {...edge} />
          <path d="M 47.2 83.4 C 53.4 86 66.6 86 72.8 83.4" stroke={darker} strokeWidth={2.2} fill="none" strokeLinecap="round" />
          {/* Ribbing, so the collar reads as knitted rather than as a band. */}
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M ${50.6 + i * 4.7} 80.2 L ${50.3 + i * 4.7} 84.6`} stroke={dark} strokeWidth={1.4} strokeLinecap="round" opacity={0.65} />
          ))}
        </g>
      )

    // A tailored jacket over a shirt: notched lapels and one button. The
    // lapels are what separate it from the cardigan — a cardigan has a band,
    // a blazer has a fold with a notch cut into it.
    case 'blazer':
      return (
        <g>
          <path d={SHOULDERS} fill={shade(color, 0.52)} {...edge} />
          <path d="M 44 87.6 C 34.6 91.4 22 102 15.5 120 L 53 120 L 53 96 Z" fill={color} {...edge} />
          <path d="M 76 87.6 C 85.4 91.4 98 102 104.5 120 L 67 120 L 67 96 Z" fill={color} {...edge} />
          {/* The lapels, folding back off the opening. */}
          <path d="M 47.4 88 L 60 101 L 53 96 L 53 120 L 48.6 120 C 46.6 106 46 96 47.4 88 Z" fill={dark} {...edge} strokeWidth={2.2} />
          <path d="M 72.6 88 L 60 101 L 67 96 L 67 120 L 71.4 120 C 73.4 106 74 96 72.6 88 Z" fill={dark} {...edge} strokeWidth={2.2} />
          <circle cx={60} cy={110} r={2} fill={INK} />
        </g>
      )

    // Denim jacket: the yoke seam across the chest and two chest pockets are
    // the whole signature, and both read at 40px where a texture would not.
    case 'denim':
      return (
        <g>
          {body}
          <path d="M 47.5 88.4 Q 60 99.5 72.5 88.4" fill={dark} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
          {/* The yoke. */}
          <path d="M 33 100 C 43.4 105 76.6 105 87 100" stroke={darker} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          <rect x={41} y={106} width={11} height={9} rx={1.6} fill="none" stroke={darker} strokeWidth={2.2} />
          <rect x={68} y={106} width={11} height={9} rx={1.6} fill="none" stroke={darker} strokeWidth={2.2} />
          <path d="M 60 100 L 60 120" stroke={darker} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      )

    default:
      return (
        <g>
          {body}
          <path d="M 47.5 88.4 Q 60 99.5 72.5 88.4" fill={dark} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
        </g>
      )
  }
}
