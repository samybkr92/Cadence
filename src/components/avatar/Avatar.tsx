import { hairSet } from './hair'
import { Beard } from './beards'
import { Top } from './tops'
import { Face } from './faces'
import { Accessory } from './accessories'
import { Jewellery } from './jewellery'
import {
  INK,
  STROKE,
  shade,
  hashSeed,
  SKIN_TONES,
  HAIR_COLORS,
  SHIRT_COLORS,
  HAT_COLORS,
  EXPRESSIONS,
  BEARDS,
  TOPS,
  ACCESSORIES,
  JEWELS,
  BANNERS,
  bannerById,
  type Gender,
  type Expression,
  type BeardId,
  type TopId,
  type AccessoryId,
  type JewelId,
} from './palette'

export type AvatarConfig = {
  gender: Gender
  /** Index into the gender's hair set. */
  hairIdx: number
  expression: Expression
  beard: BeardId
  /** What they are wearing; the shoulders are no longer one fixed shape. */
  top: TopId
  /** Glasses or a face detail. Drawn last, so it clears every haircut. */
  accessory: AccessoryId
  /** Earrings or a necklace. Drawn under the hairline, so a hijab covers it. */
  jewel: JewelId
  /** The patterned banner behind the character. An id from BANNERS. */
  banner: string
  skinC: string
  hairC: string
  shirtC: string
  hatC: string
}

export const DEFAULT_AVATAR: AvatarConfig = {
  gender: 'boy',
  hairIdx: 0,
  expression: 'calm',
  beard: '',
  top: 'tee',
  accessory: '',
  jewel: '',
  banner: 'lilac',
  skinC: '#EFC08F',
  hairC: '#241813',
  shirtC: '#0080D6',
  hatC: '#0080D6',
}

/**
 * Derive a stable character from any string (user id, teacher name, seed).
 * Same input always yields the same face, so lists don't reshuffle on re-render.
 */
export function seedAvatar(seed: string, gender?: Gender): AvatarConfig {
  const h = hashSeed(seed)
  const g: Gender = gender ?? (h % 2 === 0 ? 'boy' : 'girl')
  const styles = hairSet(g)
  return {
    gender: g,
    hairIdx: Math.floor(h / 7) % styles.length,
    expression: EXPRESSIONS[Math.floor(h / 13) % EXPRESSIONS.length].v,
    // Only men get facial hair, and only some of them.
    beard: g === 'boy' && h % 5 < 2 ? BEARDS[1 + (Math.floor(h / 17) % (BEARDS.length - 1))].v : '',
    top: TOPS[Math.floor(h / 19) % TOPS.length].v,
    // Most faces wear nothing; a seeded crowd in glasses looks like a costume.
    accessory: h % 3 === 0 ? ACCESSORIES[1 + (Math.floor(h / 43) % (ACCESSORIES.length - 1))].v : '',
    jewel: g === 'girl' && h % 3 !== 1 ? JEWELS[1 + (Math.floor(h / 47) % (JEWELS.length - 1))].v : '',
    banner: BANNERS[Math.floor(h / 41) % BANNERS.length].id,
    skinC: SKIN_TONES[Math.floor(h / 23) % SKIN_TONES.length],
    hairC: HAIR_COLORS[Math.floor(h / 29) % HAIR_COLORS.length],
    shirtC: SHIRT_COLORS[Math.floor(h / 31) % SHIRT_COLORS.length],
    hatC: HAT_COLORS[Math.floor(h / 37) % HAT_COLORS.length],
  }
}

/** The shared head silhouette every other part is aligned against. */
const HEAD_PATH =
  'M 60 22.4 C 74.2 22.4 85 33.6 85 50.6 C 85 68.4 74.2 81.6 60 81.6 C 45.8 81.6 35 68.4 35 50.6 C 35 33.6 45.8 22.4 60 22.4 Z'

export type AvatarProps = Partial<AvatarConfig> & {
  size?: number
  /** Circular background disc behind the character. */
  bg?: string
  className?: string
  /** Accessible label; falls back to decorative when omitted. */
  title?: string
}

export function Avatar({
  size = 96,
  bg,
  className,
  title,
  ...cfgIn
}: AvatarProps) {
  const cfg: AvatarConfig = { ...DEFAULT_AVATAR, ...cfgIn }
  const styles = hairSet(cfg.gender)
  const style = styles[Math.min(Math.max(cfg.hairIdx, 0), styles.length - 1)]

  // Covered styles (turban / hijab / beanie) take the hat colour.
  const hairFill = style.usesHat ? cfg.hatC : cfg.hairC
  const hairDark = shade(hairFill, 0.32)
  const skinDark = shade(cfg.skinC, 0.16)

  const edge = { stroke: INK, strokeWidth: STROKE, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
      role={title ? 'img' : 'presentation'}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      shapeRendering="geometricPrecision"
    >
      {/* The banner's flat colour, unless the caller overrides it. The
          pattern itself is painted by whatever frames the portrait, since SVG
          cannot carry a CSS gradient. */}
      {(bg ?? bannerById(cfg.banner).bg) && (
        <circle cx={60} cy={60} r={60} fill={bg ?? bannerById(cfg.banner).bg} />
      )}

      {/* 1 — hair that falls behind the head and shoulders */}
      {style.back?.(hairFill, hairDark, cfg.hairC)}

      {/* 2 — neck, tucked under the jaw */}
      <path d="M 52.6 68 H 67.4 V 88 Q 60 93 52.6 88 Z" fill={cfg.skinC} {...edge} />
      <path d="M 53.4 71 Q 60 78 66.6 71" stroke={skinDark} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.75} />

      {/* 3 — what they are wearing */}
      <Top id={cfg.top} color={cfg.shirtC} />

      {/* 4 — long hair falling in front of the shirt, so length actually reads */}
      {style.overShoulder?.(hairFill, hairDark, cfg.hairC)}

      {/* 5 — ears (behind hair, so covered styles hide them naturally) */}
      <g fill={cfg.skinC} {...edge}>
        <ellipse cx={34.6} cy={55} rx={4.6} ry={6} />
        <ellipse cx={85.4} cy={55} rx={4.6} ry={6} />
      </g>

      {/* 6 — head */}
      <path d={HEAD_PATH} fill={cfg.skinC} {...edge} />

      {/* 7 — facial hair, under the face so the mouth stays readable.
          Gated on gender here rather than trusting the stored id: switching a
          boy with a beard over to girl leaves that beard sitting in the field,
          and every profile saved before this gate existed can still hold the
          mismatched pair. Same for the jewellery at layer 9. */}
      {cfg.gender === 'boy' && <Beard id={cfg.beard} color={hairDark} />}

      {/* 8 — features */}
      <Face expression={cfg.expression} />

      {/* 9 — earrings and necklaces, BEFORE the hairline: a covered style is
          painted over them and the earrings vanish under the fabric, which is
          what happens in life and saves hiding them by hand. */}
      {cfg.gender === 'girl' && <Jewellery id={cfg.jewel} color={cfg.hatC} />}

      {/* 10 — hairline and headwear, over the forehead */}
      {style.front(hairFill, hairDark, cfg.hairC)}

      {/* 11 — glasses, above everything.
          Above the hairline on purpose: a fringe reaching y 38-42 would cross
          the top rim otherwise. Everything in this layer sits on the face
          plane and never touches the ears or the crown, which is what lets one
          set work with all forty cuts and with the hijab. */}
      <Accessory id={cfg.accessory} color={INK} hatColor={cfg.hatC} />
    </svg>
  )
}

export { hairSet }
export * from './palette'
