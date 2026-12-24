/** Shared design tokens for the Dourous-Net character system. */

export const INK = '#05060A'

/** Outline weight. Tuned so characters stay legible down to 28px. */
export const STROKE = 3.1

export type Gender = 'boy' | 'girl'

export type Expression =
  | 'calm' | 'smile' | 'cheeky' | 'serious' | 'driven' | 'smileBig'
  | 'surprised' | 'thinking' | 'sleepy' | 'worried' | 'proud' | 'curious'

export type TopId =
  | 'tee' | 'sweater' | 'hoodie' | 'shirt' | 'polo' | 'jacket' | 'track'
  | 'turtleneck' | 'cardigan' | 'vest' | 'blazer' | 'denim'

/**
 * Glasses all sit on the face plane, never on the ears or the crown. That is
 * deliberate: it is the only way one set works with every haircut and with the
 * hijab, which covers both. Headphones are the exception, and clear the lot
 * from outside rather than splitting the difference. See accessories.tsx.
 *
 * 'sun', 'thick', 'cat' and 'sport' are retired — the blocky sunglasses, the
 * heavy rim, the cat-eye and the wrap-around visor. They stay in the union as
 * aliases of the pairs that replaced them, so a saved profile keeps rendering.
 */
export type AccessoryId =
  | '' | 'round' | 'square' | 'rimless' | 'oval' | 'browline'
  | 'aviator' | 'half' | 'headphones' | 'freckles' | 'dimples' | 'mole'
  | 'sun' | 'thick' | 'cat' | 'sport'

/** 'soul' is retired — an alias of the Van Dyke that replaced it. */
export type BeardId =
  | '' | 'stubble' | 'pencil' | 'moustache2' | 'vandyke' | 'chin'
  | 'chinstrap' | 'goatee1' | 'jaw' | 'full' | 'full3' | 'long'
  | 'soul'

/** Earrings and necklaces. See jewellery.tsx for where each one sits. */
export type JewelId =
  | '' | 'studs' | 'drops' | 'hoops' | 'bighoops' | 'teardrop' | 'crescent'
  | 'choker' | 'chain' | 'pendant' | 'khamsa' | 'layered'

/**
 * Warm range weighted toward North African tones rather than a generic global
 * spread. Fifteen steps, not seven: at seven the gaps between swatches were
 * wide enough that most people landed on one that was visibly not their skin,
 * which is the one part of the character where "close enough" is not.
 */
export const SKIN_TONES = [
  '#FBE7D2', '#F6DCC0', '#F0CDA8', '#EFC08F', '#E8B27C',
  '#E3A970', '#D99B62', '#CE8C58', '#C07C4B', '#B0703F',
  '#9E6236', '#8D542C', '#7A4826', '#6B3D22', '#55301B',
] as const

/**
 * Hair colours — natural only.
 *
 * Fifteen shades running black through the browns to blonde, then auburn and
 * ginger, then the greys. No pinks, blues or greens: hair is the one part of
 * the character where an invented colour stops it looking like a person, and
 * the eight-swatch row had no room for the browns that most of the people
 * using this actually have.
 */
export const HAIR_COLORS = [
  '#141014', '#241813', '#332017', '#3B2418', '#4A2E1E',
  '#5A3825', '#6E4529', '#8A5A2B', '#A97038', '#C9964B',
  '#D9B675', '#7A3520', '#A6431C', '#6B7078', '#C9C6C0',
] as const

/**
 * Fifteen colours for tops, spread round the wheel with a few neutrals, so
 * there is something to wear whatever the banner behind it.
 */
export const SHIRT_COLORS = [
  '#E01E1E', '#FF6B2C', '#FFA51F', '#FFD400', '#B6D63A',
  '#3FBF63', '#00A86B', '#00C2A8', '#00D4FF', '#0080D6',
  '#4B5BD6', '#9B5CFF', '#E0489A', '#F4EFE6', '#2A2E38',
] as const

/** Fifteen for headwear — hijab, kufi, beanie. Softer, cloth-like tones. */
export const HAT_COLORS = [
  '#1E2129', '#3A3F4A', '#5A6270', '#8A93A3', '#C9CDD6',
  '#F2E4C9', '#D9B98C', '#B08050', '#7A4A2B', '#8C2F3A',
  '#C04A5C', '#2F6D5A', '#0080D6', '#4B5BD6', '#7A5AA8',
] as const

/**
 * TWELVE IS LOAD-BEARING. Every picker list below — accessories, expressions,
 * tops, beards and jewels — is exactly twelve long, and the composer's grids
 * depend on it: twelve divides by 3, 4 and 6, so the phone, the tablet and the
 * desktop each lay out full rows and no panel ever ends in a short one. The
 * same holds for the sets it does not own: thirty haircuts (5/6/10), forty-five
 * banners (5/9/15), fifteen swatches (5 everywhere).
 *
 * Adding a thirteenth to any of these breaks that, so add two.
 */
export const ACCESSORIES: { v: AccessoryId; label: string }[] = [
  { v: '', label: 'None' },
  { v: 'round', label: 'Round' },
  { v: 'oval', label: 'Oval' },
  { v: 'square', label: 'Square' },
  { v: 'browline', label: 'Browline' },
  { v: 'rimless', label: 'Rimless' },
  { v: 'half', label: 'Reading' },
  { v: 'aviator', label: 'Aviator' },
  { v: 'headphones', label: 'Headphones' },
  { v: 'freckles', label: 'Freckles' },
  { v: 'dimples', label: 'Dimples' },
  { v: 'mole', label: 'Beauty spot' },
]

/**
 * Twelve moods. The first six were all pleasant or neutral, so every character
 * built here came out agreeable; the rest give the set some range without
 * reaching for anything a student would not want as their own face.
 */
export const EXPRESSIONS: { v: Expression; label: string }[] = [
  { v: 'calm', label: 'Calm' },
  { v: 'smile', label: 'Smile' },
  { v: 'smileBig', label: 'Big smile' },
  { v: 'cheeky', label: 'Cheeky' },
  { v: 'driven', label: 'Focused' },
  { v: 'serious', label: 'Serious' },
  { v: 'thinking', label: 'Thinking' },
  { v: 'surprised', label: 'Surprised' },
  { v: 'sleepy', label: 'Sleepy' },
  { v: 'worried', label: 'Worried' },
  { v: 'proud', label: 'Proud' },
  { v: 'curious', label: 'Curious' },
]

/**
 * Banners — the patterned tile behind the character.
 *
 * These were thirty flat colours, which was the wrong idea entirely: a banner
 * is a pattern, not a swatch. Stripes, grids, dots, waves, checks and
 * sunbursts, built from CSS gradients rather than images so they cost nothing
 * to load, stay sharp at any size, and tile correctly behind both the profile
 * cover and the portrait itself.
 *
 * `bg` is the flat colour under the pattern; `img` is the pattern painted on
 * top; `size` is its tile. Kept as plain strings so they can go straight into
 * a style object or a CSS variable.
 */
export type Banner = { id: string; bg: string; img: string; size: string }

const stripe = (id: string, bg: string, ink: string, w = 14): Banner => ({
  id, bg,
  img: `repeating-linear-gradient(45deg, ${ink} 0 ${w / 2}px, transparent ${w / 2}px ${w}px)`,
  size: 'auto',
})
const grid = (id: string, bg: string, ink: string, w = 16): Banner => ({
  id, bg,
  img: `linear-gradient(${ink} 1px, transparent 1px), linear-gradient(90deg, ${ink} 1px, transparent 1px)`,
  size: `${w}px ${w}px`,
})
const dots = (id: string, bg: string, ink: string, w = 16, r = 3): Banner => ({
  id, bg,
  img: `radial-gradient(${ink} ${r}px, transparent ${r}px)`,
  size: `${w}px ${w}px`,
})
const rays = (id: string, bg: string, ink: string): Banner => ({
  id, bg,
  img: `repeating-conic-gradient(from 0deg at 50% 120%, ${ink} 0deg 6deg, transparent 6deg 12deg)`,
  size: 'auto',
})
const waves = (id: string, bg: string, ink: string): Banner => ({
  id, bg,
  img: `radial-gradient(circle at 50% 100%, transparent 9px, ${ink} 9px 11px, transparent 11px)`,
  size: '24px 14px',
})
const check = (id: string, bg: string, ink: string, w = 18): Banner => ({
  id, bg,
  img: `repeating-linear-gradient(45deg, ${ink} 0 ${w / 2}px, transparent ${w / 2}px ${w}px), repeating-linear-gradient(-45deg, ${ink} 0 ${w / 2}px, transparent ${w / 2}px ${w}px)`,
  size: 'auto',
})
const plain = (id: string, bg: string): Banner => ({ id, bg, img: 'none', size: 'auto' })

/** Interlocking chevrons — the zellige-tile feel, without an image. */
const zigzag = (id: string, bg: string, ink: string, w = 18): Banner => ({
  id, bg,
  img:
    `linear-gradient(135deg, ${ink} 25%, transparent 25%), ` +
    `linear-gradient(225deg, ${ink} 25%, transparent 25%)`,
  size: `${w}px ${w}px`,
})

/** Straight verticals. Reads as a curtain behind the character. */
const columns = (id: string, bg: string, ink: string, w = 15): Banner => ({
  id, bg,
  img: `repeating-linear-gradient(90deg, ${ink} 0 ${w / 3}px, transparent ${w / 3}px ${w}px)`,
  size: 'auto',
})

/**
 * Forty-five colours, no two of which read as the same colour.
 *
 * The first set was built by family — six greys, four creams, four roses,
 * three violets — so it was technically forty-five hexes and visibly about
 * nine swatches shown five times each, which is what it looked like in the
 * picker. These are spread across the wheel instead and checked by distance:
 * the closest pair is 28 units apart in RGB, where the old set had pairs
 * five apart.
 *
 * Each is named for its colour rather than for its family and pattern, and
 * the pattern cycles through all nine so no two neighbours share one.
 *
 * The old ids are gone; BANNER_ALIASES below maps every one of them to its
 * nearest replacement so a saved profile keeps a background it recognises.
 */
export const BANNERS: Banner[] = [
  // Darks and neutrals.
  stripe('onyx', '#12141A', 'rgba(255,255,255,.16)'),
  grid('slate', '#3E4A63', 'rgba(255,255,255,.16)'),
  dots('pine', '#1E3A34', 'rgba(255,255,255,.16)'),
  check('plum', '#3A2A46', 'rgba(255,255,255,.16)'),
  plain('umber', '#56422A'),
  rays('steel', '#5A6470', 'rgba(255,255,255,.16)'),

  // Warm neutrals, light to dark.
  zigzag('ivory', '#FBF3E4', 'rgba(0,0,0,.22)'),
  columns('sand', '#E8D5B7', 'rgba(0,0,0,.22)'),
  waves('wheat', '#D9B98C', 'rgba(0,0,0,.22)'),
  stripe('camel', '#B98A5E', 'rgba(0,0,0,.22)'),
  grid('cocoa', '#7A5236', 'rgba(255,255,255,.16)'),

  // Reds through gold.
  dots('crimson', '#D91E36', 'rgba(255,255,255,.16)'),
  check('vermilion', '#F0533A', 'rgba(255,255,255,.16)'),
  plain('tangerine', '#F58A2E'),
  rays('apricot', '#FFAE6B', 'rgba(0,0,0,.22)'),
  zigzag('amber', '#FFC02E', 'rgba(0,0,0,.22)'),
  columns('gold', '#E0A81A', 'rgba(0,0,0,.22)'),
  waves('rust', '#A8532A', 'rgba(255,255,255,.16)'),

  // Yellows into the greens.
  stripe('butter', '#FFE066', 'rgba(0,0,0,.22)'),
  grid('chartreuse', '#B6D63A', 'rgba(0,0,0,.22)'),
  dots('lime', '#7FBF3F', 'rgba(0,0,0,.22)'),
  check('fern', '#4E9E4A', 'rgba(255,255,255,.16)'),
  plain('emerald', '#1F7A46'),
  rays('jade', '#16A57A', 'rgba(255,255,255,.16)'),
  zigzag('teal', '#0E6E78', 'rgba(255,255,255,.16)'),

  // Cyans and blues.
  columns('turquoise', '#1FBFC4', 'rgba(0,0,0,.22)'),
  waves('aqua', '#7FD6F5', 'rgba(0,0,0,.22)'),
  stripe('sky', '#3E9AD8', 'rgba(255,255,255,.16)'),
  grid('azure', '#1F6FC4', 'rgba(255,255,255,.16)'),
  dots('cobalt', '#2A4BB8', 'rgba(255,255,255,.16)'),
  check('navy', '#22306E', 'rgba(255,255,255,.16)'),
  plain('denim', '#5A7FB8'),

  // Purples and pinks.
  rays('indigo', '#5560D8', 'rgba(255,255,255,.16)'),
  zigzag('violet', '#8B5CF0', 'rgba(255,255,255,.16)'),
  columns('lilac', '#C9A0FF', 'rgba(0,0,0,.22)'),
  waves('orchid', '#A8459E', 'rgba(255,255,255,.16)'),
  stripe('magenta', '#E0489A', 'rgba(255,255,255,.16)'),
  grid('hotpink', '#FF77C4', 'rgba(0,0,0,.22)'),
  dots('blush', '#F58AA6', 'rgba(0,0,0,.22)'),
  check('wine', '#8C2F4A', 'rgba(255,255,255,.16)'),

  // The last five, filling the gaps left between the families above.
  plain('coral', '#FF7A5C'),
  rays('salmon', '#E8836A', 'rgba(0,0,0,.22)'),
  zigzag('olive', '#8A8F4A', 'rgba(255,255,255,.16)'),
  columns('moss', '#5E7346', 'rgba(255,255,255,.16)'),
  waves('mauve', '#9E7B8C', 'rgba(255,255,255,.16)'),
]



/**
 * The ids the first two sets used, each pointing at its nearest replacement.
 * Without this every profile saved before the recolour would fall back to the
 * first banner — silently swapping a background the wearer chose for a dark
 * blue-grey they did not.
 */
const BANNER_ALIASES: Record<string, string> = {
  slateStripe: 'slate', slateGrid: 'steel', inkDots: 'onyx', inkCheck: 'plum',
  inkPlain: 'umber', inkRays: 'pine', sandStripe: 'sand', creamGrid: 'ivory',
  sandDots: 'wheat', creamPlain: 'ivory', clayStripe: 'camel', sandWaves: 'cocoa',
  orangeStripe: 'tangerine', amberDots: 'amber', amberRays: 'gold',
  amberPlain: 'butter', coralStripe: 'coral', roseDots: 'salmon',
  rosePlain: 'blush', roseCheck: 'blush', magentaStripe: 'magenta',
  magentaRays: 'orchid', violetDots: 'lilac', violetGrid: 'violet',
  violetPlain: 'violet', indigoStripe: 'indigo', skyRays: 'sky',
  skyDots: 'aqua', tealGrid: 'teal', mintStripe: 'jade',
  inkZigzag: 'plum', slateColumns: 'steel', inkWaves: 'pine',
  charcoalPlain: 'onyx', sandZigzag: 'wheat', creamColumns: 'ivory',
  clayCheck: 'cocoa', mochaGrid: 'rust', amberZigzag: 'gold',
  coralColumns: 'coral', roseWaves: 'hotpink', violetZigzag: 'violet',
  indigoColumns: 'cobalt', skyCheck: 'turquoise', emeraldGrid: 'emerald',
}

/** Falls back through the alias table, then to the first banner. */
export function bannerById(id: string | undefined): Banner {
  const direct = BANNERS.find((b) => b.id === id)
  if (direct) return direct
  const alias = id ? BANNER_ALIASES[id] : undefined
  return BANNERS.find((b) => b.id === alias) ?? BANNERS[0]
}

export const TOPS: { v: TopId; label: string }[] = [
  { v: 'tee', label: 'T-shirt' },
  { v: 'sweater', label: 'Sweater' },
  { v: 'hoodie', label: 'Hoodie' },
  { v: 'shirt', label: 'Shirt' },
  { v: 'polo', label: 'Polo' },
  { v: 'jacket', label: 'Jacket' },
  { v: 'cardigan', label: 'Cardigan' },
  { v: 'vest', label: 'Vest' },
  { v: 'blazer', label: 'Blazer' },
  { v: 'denim', label: 'Denim' },
  { v: 'track', label: 'Tracksuit' },
  { v: 'turtleneck', label: 'Turtleneck' },
]

export const BEARDS: { v: BeardId; label: string }[] = [
  { v: '', label: 'None' },
  { v: 'stubble', label: 'Stubble' },
  { v: 'pencil', label: 'Pencil' },
  { v: 'moustache2', label: 'Moustache' },
  { v: 'vandyke', label: 'Van Dyke' },
  { v: 'chin', label: 'Chin' },
  { v: 'chinstrap', label: 'Chinstrap' },
  { v: 'goatee1', label: 'Goatee' },
  { v: 'jaw', label: 'Jawline' },
  { v: 'full', label: 'Short beard' },
  { v: 'full3', label: 'Full beard' },
  { v: 'long', label: 'Long' },
]

export const JEWELS: { v: JewelId; label: string }[] = [
  { v: '', label: 'None' },
  { v: 'studs', label: 'Studs' },
  { v: 'drops', label: 'Drops' },
  { v: 'hoops', label: 'Hoops' },
  { v: 'bighoops', label: 'Big hoops' },
  { v: 'teardrop', label: 'Teardrop' },
  { v: 'crescent', label: 'Crescent' },
  { v: 'choker', label: 'Choker' },
  { v: 'chain', label: 'Chain' },
  { v: 'pendant', label: 'Pendant' },
  { v: 'khamsa', label: 'Khamsa' },
  { v: 'layered', label: 'Layered' },
]

/** Darken a hex colour by `amount` (0–1). Used for hair shadow and skin shading. */
export function shade(hex: string, amount: number): string {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  const r = Math.max(0, Math.round(((n >> 16) & 255) * (1 - amount)))
  const g = Math.max(0, Math.round(((n >> 8) & 255) * (1 - amount)))
  const b = Math.max(0, Math.round((n & 255) * (1 - amount)))
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')
}

/** Deterministic 32-bit hash so a seed always yields the same character. */
export function hashSeed(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}
