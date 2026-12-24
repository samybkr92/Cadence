import { INK, STROKE, type Expression } from './palette'

/**
 * Facial features for each expression.
 *
 * Feature anchors on the 120x120 grid: eyes sit at y=54 (x=50.5 / 69.5),
 * brows at y=43, nose at y=61, mouth at y=70. Keeping these fixed across
 * expressions is what makes the customiser feel like one character changing
 * mood rather than six unrelated faces.
 */

const line = {
  stroke: INK,
  strokeWidth: STROKE,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none',
}

/** Open eye with a catchlight — the highlight is what stops them reading as dead dots. */
function EyeOpen({ x, ry = 4.4 }: { x: number; ry?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={54} rx={3.5} ry={ry} fill={INK} />
      <circle cx={x + 1.2} cy={52.2} r={1.15} fill="#FFFFFF" />
    </g>
  )
}

/** Happy closed eye — upward arc. */
function EyeArc({ x }: { x: number }) {
  return <path d={`M ${x - 4.2} 55.4 Q ${x} 50.2 ${x + 4.2} 55.4`} {...line} />
}

/** Winking eye — downward arc. */
function EyeWink({ x }: { x: number }) {
  return <path d={`M ${x - 4.2} 53.2 Q ${x} 57.6 ${x + 4.2} 53.2`} {...line} />
}

function Brow({ x, d }: { x: number; d: string }) {
  return <path d={d} {...line} strokeWidth={STROKE * 0.92} />
}

/** Soft nose tick, shared by every expression. */
function Nose() {
  return <path d="M 58.4 58.6 Q 56.6 62.4 59.9 62.9" {...line} strokeWidth={STROKE * 0.8} />
}

/** Cheek blush, used on the warmer expressions. */
function Blush() {
  return (
    <g opacity={0.28}>
      <ellipse cx={43.5} cy={63} rx={5.2} ry={3.1} fill="#FF6B6B" />
      <ellipse cx={76.5} cy={63} rx={5.2} ry={3.1} fill="#FF6B6B" />
    </g>
  )
}

/**
 * Open mouth with teeth and tongue.
 *
 * The first version was a half-lens — a straight line across the top, one arc
 * bulging under it — with a single 2.6px white bar laid over it for teeth. The
 * bar ran the full width, so it met the dark shape's curve at both corners and
 * poked out of the mouth: a smile with a white stripe through it rather than a
 * smile with teeth in it.
 *
 * Now the top edge arches UP slightly, the way a parted lip does, and the
 * teeth are a band that follows that arch and stops well inside the corners,
 * so the dark of the mouth still frames them. The tongue sits at the bottom,
 * small enough to read as depth rather than as a third colour.
 */
function OpenSmile({ w, h }: { w: number; h: number }) {
  const l = 60 - w
  const r = 60 + w
  const top = 68
  const bottom = top + h
  return (
    <g>
      <path
        d={`M ${l} ${top} Q 60 ${top - 1.6} ${r} ${top} Q ${r} ${top + h * 0.74} 60 ${bottom} Q ${l} ${top + h * 0.74} ${l} ${top} Z`}
        fill="#3A1220"
        stroke={INK}
        strokeWidth={STROKE}
        strokeLinejoin="round"
      />
      {/* The tongue is drawn before the teeth: it is further back. */}
      <path
        d={`M ${60 - w * 0.44} ${top + h * 0.6} Q 60 ${top + h * 0.5} ${60 + w * 0.44} ${top + h * 0.6} Q ${60 + w * 0.3} ${bottom - 0.9} 60 ${bottom - 0.9} Q ${60 - w * 0.3} ${bottom - 0.9} ${60 - w * 0.44} ${top + h * 0.6} Z`}
        fill="#FF6B7A"
      />
      <path
        d={`M ${l + 2} ${top + 0.5} Q 60 ${top - 0.9} ${r - 2} ${top + 0.5} Q ${r - 2.6} ${top + h * 0.36} 60 ${top + h * 0.42} Q ${l + 2.6} ${top + h * 0.36} ${l + 2} ${top + 0.5} Z`}
        fill="#FFFFFF"
      />
    </g>
  )
}

export function Face({ expression }: { expression: Expression }) {
  switch (expression) {
    case 'smile':
      return (
        <g>
          <Brow x={50.5} d="M 45.6 44.6 Q 50.5 41.9 55.4 44.4" />
          <Brow x={69.5} d="M 64.6 44.4 Q 69.5 41.9 74.4 44.6" />
          <EyeOpen x={50.5} />
          <EyeOpen x={69.5} />
          <Nose />
          <Blush />
          <path d="M 52.6 69.4 Q 60 76.4 67.4 69.4" {...line} />
        </g>
      )

    case 'cheeky':
      return (
        <g>
          <Brow x={50.5} d="M 45.6 45.2 Q 50.5 43.2 55.4 44.8" />
          {/* Raised right brow does the heavy lifting for the cheeky read. */}
          <Brow x={69.5} d="M 64.6 42.6 Q 69.5 38.6 74.4 42.2" />
          <EyeWink x={50.5} />
          <EyeOpen x={69.5} />
          <Nose />
          <Blush />
          {/* Asymmetric smirk. */}
          <path d="M 52.4 70.2 Q 59.4 75.8 68.2 68.4" {...line} />
          <path d="M 68.2 68.4 q 1.6 1.5 0.4 3.1" {...line} strokeWidth={STROKE * 0.8} />
        </g>
      )

    case 'serious':
      return (
        <g>
          {/* Brows angled toward the nose. */}
          <Brow x={50.5} d="M 45.4 42.6 L 55.6 45.4" />
          <Brow x={69.5} d="M 74.6 42.6 L 64.4 45.4" />
          <EyeOpen x={50.5} ry={3.8} />
          <EyeOpen x={69.5} ry={3.8} />
          <Nose />
          <path d="M 53.4 71 H 66.6" {...line} />
        </g>
      )

    case 'driven':
      return (
        <g>
          <Brow x={50.5} d="M 45.2 43 L 55.8 45.2" />
          <Brow x={69.5} d="M 74.8 43 L 64.2 45.2" />
          <EyeOpen x={50.5} ry={4.9} />
          <EyeOpen x={69.5} ry={4.9} />
          <Nose />
          {/* Set jaw: slight open mouth, teeth showing. */}
          <path d="M 53.8 68.8 Q 60 67.9 66.2 68.8 Q 66.2 73.4 60 74.2 Q 53.8 73.4 53.8 68.8 Z" fill="#3A1220" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
          <path d="M 55.2 69.3 Q 60 68.5 64.8 69.3 Q 64.6 71.3 60 71.7 Q 55.4 71.3 55.2 69.3 Z" fill="#FFFFFF" />
        </g>
      )

    case 'smileBig':
      return (
        <g>
          <Brow x={50.5} d="M 45.4 43.4 Q 50.5 40.4 55.6 43.2" />
          <Brow x={69.5} d="M 64.4 43.2 Q 69.5 40.4 74.6 43.4" />
          <EyeArc x={50.5} />
          <EyeArc x={69.5} />
          <Nose />
          <Blush />
          <OpenSmile w={9.2} h={9.6} />
        </g>
      )

    // Brows up, eyes wide, mouth a small round O. The three move together —
    // raising only the brows reads as a question, not as surprise.
    case 'surprised':
      return (
        <g>
          <Brow x={50.5} d="M 45.4 40.6 Q 50.5 37.4 55.6 40.4" />
          <Brow x={69.5} d="M 64.4 40.4 Q 69.5 37.4 74.6 40.6" />
          <EyeOpen x={50.5} ry={5.6} />
          <EyeOpen x={69.5} ry={5.6} />
          <Nose />
          <ellipse cx={60} cy={71.2} rx={3.2} ry={3.9} fill="#3A1220" stroke={INK} strokeWidth={STROKE * 0.92} />
        </g>
      )

    // Looking up and away, one brow higher than the other, mouth pushed to one
    // side. The offset catchlights are what sell it; a centred gaze reads blank.
    case 'thinking':
      return (
        <g>
          <Brow x={50.5} d="M 45.4 44.8 Q 50.5 43 55.4 44" />
          <Brow x={69.5} d="M 64.6 41.6 Q 69.5 38.4 74.6 41.8" />
          <g>
            <ellipse cx={50.5} cy={54} rx={3.5} ry={4.4} fill={INK} />
            <circle cx={52.4} cy={51.6} r={1.15} fill="#FFFFFF" />
          </g>
          <g>
            <ellipse cx={69.5} cy={54} rx={3.5} ry={4.4} fill={INK} />
            <circle cx={71.4} cy={51.6} r={1.15} fill="#FFFFFF" />
          </g>
          <Nose />
          {/* Mouth pursed off to one side. */}
          <path d="M 55 71 Q 60.5 69.2 65.4 70.4" {...line} />
        </g>
      )

    // Half-lidded: the lids come down over the eyes rather than the eyes
    // shrinking, so it reads as tired instead of squinting.
    case 'sleepy':
      return (
        <g>
          <Brow x={50.5} d="M 45.6 45 Q 50.5 44 55.4 44.8" />
          <Brow x={69.5} d="M 64.6 44.8 Q 69.5 44 74.4 45" />
          <path d="M 46.3 53.4 Q 50.5 57.6 54.7 53.4" {...line} />
          <path d="M 65.3 53.4 Q 69.5 57.6 73.7 53.4" {...line} />
          <Nose />
          <path d="M 55.4 71 Q 60 69.6 64.6 71" {...line} />
        </g>
      )

    // Inner ends of the brows lifted, and a small wavy mouth. Both are needed:
    // the brows alone read as sad, the mouth alone as unsure.
    case 'worried':
      return (
        <g>
          <Brow x={50.5} d="M 45.4 45.6 L 55.6 41.8" />
          <Brow x={69.5} d="M 74.6 45.6 L 64.4 41.8" />
          <EyeOpen x={50.5} ry={4.8} />
          <EyeOpen x={69.5} ry={4.8} />
          <Nose />
          <path d="M 53.6 71.6 Q 56.4 68.8 60 71 Q 63.6 73.2 66.4 70.4" {...line} />
        </g>
      )

    // Chin up, eyes a little narrowed, a wide closed smile. Narrowing the
    // eyes is what separates it from 'smile': pride is not just a bigger
    // mouth, it is a settled one.
    case 'proud':
      return (
        <g>
          <Brow x={50.5} d="M 45.4 43.6 Q 50.5 42 55.6 43.4" />
          <Brow x={69.5} d="M 64.4 43.4 Q 69.5 42 74.6 43.6" />
          <EyeOpen x={50.5} ry={3.6} />
          <EyeOpen x={69.5} ry={3.6} />
          <Nose />
          <Blush />
          <path d="M 51.6 69 Q 60 76.6 68.4 69" {...line} />
        </g>
      )

    // One brow well up, both eyes level, and a small pursed mouth. It sits
    // between 'surprised' (both brows up, round open mouth) and 'thinking'
    // (gaze off to one side) and needs to differ from each: the asymmetric
    // brow with a straight-ahead gaze is the whole read.
    case 'curious':
      return (
        <g>
          <Brow x={50.5} d="M 45.4 44.4 Q 50.5 43 55.4 43.8" />
          <Brow x={69.5} d="M 64.4 41 Q 69.5 36.8 74.8 40.6" />
          <EyeOpen x={50.5} ry={4.6} />
          <EyeOpen x={69.5} ry={5.2} />
          <Nose />
          <path d="M 56.4 69.9 Q 60 72.9 63.6 69.9" {...line} />
        </g>
      )

    case 'calm':
    default:
      return (
        <g>
          <Brow x={50.5} d="M 45.6 44.2 Q 50.5 42.6 55.4 44.2" />
          <Brow x={69.5} d="M 64.6 44.2 Q 69.5 42.6 74.4 44.2" />
          <EyeOpen x={50.5} />
          <EyeOpen x={69.5} />
          <Nose />
          <path d="M 54.4 70.2 Q 60 73.4 65.6 70.2" {...line} />
        </g>
      )
  }
}
