import { INK, STROKE, shade, type BeardId } from './palette'

/**
 * Facial hair.
 *
 * THE RULE THAT SHAPES ALL OF THESE. The mouth must stay completely visible.
 * The deepest mouth any expression draws is the open smile, which reaches
 * y 77.8; the widest spans x 50.6-69.4. So nothing here fills the box
 * x 50-70, y 64-79. A moustache sits ABOVE it, in the 4-unit band from y 63.5
 * to 67.5. Chin pieces sit BELOW it, from y 78.5. Jaw beards follow the head's
 * lower arc and are cut away on the inside before they reach it.
 *
 * The head is an oval spanning x 35-85, y 23-81, centred on 60/52: at y 62 it
 * is roughly x 39-81, at y 72 about x 45-75, closing to the chin at 81.
 *
 * The moustache used to run x 49.8-70.2 and stand 5.6 tall — wider than the
 * mouth and thicker than the lip under it, which is what made every beard
 * containing it read as a costume. It is 3.2 tall and x 53-67 now: present at
 * 40px, not the subject of the face.
 *
 * Beards render UNDER <Face>, so the mouth always draws on top of them.
 */
export function Beard({ id, color }: { id: BeardId; color: string }) {
  if (!id) return null

  const fill = color
  const edge = { stroke: INK, strokeWidth: STROKE, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  const inner = shade(color, 0.24)

  /** Natural moustache: follows the lip, thins at the corners. */
  const moustache = (
    <path
      d="M 60 66.8 C 57.6 64.9 54.8 64.8 53.2 66 C 52.2 66.8 52.8 67.9 54.4 67.8 C 56.6 67.6 58.6 67.4 60 66.8 C 61.4 67.4 63.4 67.6 65.6 67.8 C 67.2 67.9 67.8 66.8 66.8 66 C 65.2 64.8 62.4 64.9 60 66.8 Z"
      fill={fill}
      {...edge}
      strokeWidth={STROKE * 0.85}
    />
  )

  switch (id) {
    // Shadow along the jaw. Changes nothing about the silhouette.
    case 'stubble':
      return (
        <path
          d="M 41.4 62 C 43.6 73 50.6 81 60 81 C 69.4 81 76.4 73 78.6 62 C 75.4 67.4 70.6 70 65.4 70.6 C 61.8 71 58.2 71 54.6 70.6 C 49.4 70 44.6 67.4 41.4 62 Z"
          fill={fill}
          opacity={0.42}
        />
      )

    // A drawn line, not a mass. The thinnest thing in the set.
    case 'pencil':
      return (
        <path
          d="M 53.6 66.6 C 56 65.4 58.4 65.6 60 66.4 C 61.6 65.6 64 65.4 66.4 66.6"
          stroke={fill}
          strokeWidth={2.2}
          fill="none"
          strokeLinecap="round"
        />
      )

    case 'moustache2':
      return moustache

    // The pencil line above the mouth and the chin puff below it, worn
    // together and never joined at the corners — which is the Van Dyke, and
    // the reason it has a name of its own rather than being a soul patch.
    // 'soul' was the lone patch under the lip; it is kept as an alias so a
    // profile saved with it renders this instead of nothing.
    case 'soul':
    case 'vandyke':
      return (
        <g>
          <path
            d="M 53.6 66.6 C 56 65.4 58.4 65.6 60 66.4 C 61.6 65.6 64 65.4 66.4 66.6"
            stroke={fill}
            strokeWidth={2.2}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 54.2 79 C 56 77.8 64 77.8 65.8 79 C 66.9 82.6 64.4 85.6 60 85.6 C 55.6 85.6 53.1 82.6 54.2 79 Z"
            fill={fill}
            {...edge}
          />
        </g>
      )

    // A chin puff, clear of the mouth above it.
    case 'chin':
      return (
        <path
          d="M 54.2 79 C 56 77.8 64 77.8 65.8 79 C 66.9 82.6 64.4 85.6 60 85.6 C 55.6 85.6 53.1 82.6 54.2 79 Z"
          fill={fill}
          {...edge}
        />
      )

    // A thin line along the jaw only — no moustache, no chin mass.
    case 'chinstrap':
      return (
        <path
          d="M 39.6 60.4 C 41.4 72.4 48.8 82.6 60 82.6 C 71.2 82.6 78.6 72.4 80.4 60.4 C 79 69.4 71.6 78.4 60 78.4 C 48.4 78.4 41 69.4 39.6 60.4 Z"
          fill={fill}
          {...edge}
          strokeWidth={STROKE * 0.85}
        />
      )

    // Moustache, two straps past the corners of the mouth, and a chin piece.
    // The straps are stroked lines rather than the sides of a filled ring: as
    // one out-and-back subpath that ring never cut a hole, so it filled solid
    // and read as a black cup clamped over the mouth. They bow out to x 49 and
    // x 71 on the way down, clear of the mouth at its widest (x 50.6-69.4).
    case 'goatee1':
      return (
        <g>
          <path
            d="M 53.2 67.2 C 50.2 69.4 48.8 73.6 49.6 77 C 50.4 79.8 52.4 81.6 55 82.2"
            stroke={fill}
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 66.8 67.2 C 69.8 69.4 71.2 73.6 70.4 77 C 69.6 79.8 67.6 81.6 65 82.2"
            stroke={fill}
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 54.4 79 C 56.2 77.9 63.8 77.9 65.6 79 C 66.8 82.6 64.3 85.6 60 85.6 C 55.7 85.6 53.2 82.6 54.4 79 Z"
            fill={fill}
            {...edge}
            strokeWidth={STROKE * 0.85}
          />
          {moustache}
        </g>
      )

    // A short beard on the jaw, tapering out of the cheeks by y 60.
    case 'full':
      return (
        <g>
          <path
            d="M 40 60 C 41.4 72 48.6 81.6 60 81.6 C 71.4 81.6 78.6 72 80 60 C 77.6 65 73.4 67.6 68.6 68.6 C 65.4 69.2 62.6 69.4 60 69.4 C 57.4 69.4 54.6 69.2 51.4 68.6 C 46.6 67.6 42.4 65 40 60 Z"
            fill={fill}
            {...edge}
          />
          <path d="M 47.4 73 Q 60 79 72.6 73" stroke={inner} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.55} />
          {moustache}
        </g>
      )

    // Fuller, and a little higher, but still short of the cheekbones.
    case 'full3':
      return (
        <g>
          <path
            d="M 38.8 56.6 C 39 70 46.8 83.4 60 83.4 C 73.2 83.4 81 70 81.2 56.6 C 79.4 64 74.6 67.4 68.8 68.4 C 65.4 69 62.6 69.2 60 69.2 C 57.4 69.2 54.6 69 51.2 68.4 C 45.4 67.4 40.6 64 38.8 56.6 Z"
            fill={fill}
            {...edge}
          />
          <path d="M 45.8 73.6 Q 60 80.4 74.2 73.6" stroke={inner} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.5} />
          {moustache}
        </g>
      )

    // Reaches past the chin and narrows to a point, rather than hanging as a
    // slab: the old one was as wide at the bottom as it was at the jaw.
    case 'long':
      return (
        <g>
          <path
            d="M 39.6 58.6 C 40.4 71 45.6 81.4 51.6 88.6 C 54.4 92 57.2 94 60 94 C 62.8 94 65.6 92 68.4 88.6 C 74.4 81.4 79.6 71 80.4 58.6 C 78 65.4 73.4 67.8 68.6 68.8 C 65.4 69.4 62.6 69.6 60 69.6 C 57.4 69.6 54.6 69.4 51.4 68.8 C 46.6 67.8 42 65.4 39.6 58.6 Z"
            fill={fill}
            {...edge}
          />
          <path d="M 48.4 74.4 Q 60 80.4 71.6 74.4" stroke={inner} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.45} />
          <path d="M 55.4 84.6 Q 60 88.4 64.6 84.6" stroke={inner} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.4} />
          {moustache}
        </g>
      )

    // Jaw beard with no moustache — a common way to wear it, and the only
    // full-jaw option that leaves the upper lip bare.
    case 'jaw':
      return (
        <g>
          <path
            d="M 39.8 59.4 C 41.2 71.6 48.6 81.8 60 81.8 C 71.4 81.8 78.8 71.6 80.2 59.4 C 77.8 64.8 73.4 67.4 68.6 68.4 C 65.4 69 62.6 69.2 60 69.2 C 57.4 69.2 54.6 69 51.4 68.4 C 46.6 67.4 42.2 64.8 39.8 59.4 Z"
            fill={fill}
            {...edge}
          />
          <path d="M 47.4 73.4 Q 60 79.4 72.6 73.4" stroke={inner} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.5} />
        </g>
      )

    default:
      return null
  }
}
