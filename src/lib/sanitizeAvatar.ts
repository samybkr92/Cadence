import type { AvatarConfig } from '../components/avatar/Avatar'

const HEX = /^#[0-9a-fA-F]{6}$/
const GENDERS = ['boy', 'girl'] as const

const EXPRESSIONS = [
  'calm', 'smile', 'cheeky', 'serious', 'driven', 'smileBig',
  'surprised', 'thinking', 'sleepy', 'worried', 'proud', 'curious',
]

const BEARDS = [
  '', 'stubble', 'pencil', 'moustache2', 'vandyke', 'chin',
  'chinstrap', 'goatee1', 'jaw', 'full', 'full3', 'long',
  'soul',
]

const JEWELS = [
  '', 'studs', 'drops', 'hoops', 'bighoops', 'teardrop', 'crescent',
  'choker', 'chain', 'pendant', 'khamsa', 'layered',
]

const TOPS = [
  'tee', 'sweater', 'hoodie', 'shirt', 'polo', 'jacket', 'track',
  'turtleneck', 'cardigan', 'vest', 'blazer', 'denim',
]

const ACCESSORIES = [
  '', 'round', 'oval', 'square', 'browline', 'rimless',
  'half', 'aviator', 'headphones', 'freckles', 'dimples', 'mole',
  'sun', 'thick', 'cat', 'sport',
]

const BANNERS = [
  'onyx', 'slate', 'pine', 'plum', 'umber', 'steel',
  'ivory', 'sand', 'wheat', 'camel', 'cocoa', 'crimson',
  'vermilion', 'tangerine', 'apricot', 'amber', 'gold', 'rust',
  'butter', 'chartreuse', 'lime', 'fern', 'emerald', 'jade',
  'teal', 'turquoise', 'aqua', 'sky', 'azure', 'cobalt',
  'navy', 'denim', 'indigo', 'violet', 'lilac', 'orchid',
  'magenta', 'hotpink', 'blush', 'wine', 'coral', 'salmon',
  'olive', 'moss', 'mauve',
  'slateStripe', 'slateGrid', 'inkDots', 'inkCheck', 'inkPlain', 'inkRays',
  'sandStripe', 'creamGrid', 'sandDots', 'creamPlain', 'clayStripe', 'sandWaves',
  'orangeStripe', 'amberDots', 'amberRays', 'amberPlain', 'coralStripe', 'roseDots',
  'rosePlain', 'roseCheck', 'magentaStripe', 'magentaRays', 'violetDots', 'violetGrid',
  'violetPlain', 'indigoStripe', 'skyRays', 'skyDots', 'tealGrid', 'mintStripe',
  'inkZigzag', 'slateColumns', 'inkWaves', 'charcoalPlain', 'sandZigzag', 'creamColumns',
  'clayCheck', 'mochaGrid', 'amberZigzag', 'coralColumns', 'roseWaves', 'violetZigzag',
  'indigoColumns', 'skyCheck', 'emeraldGrid',
]

/**
 * Rebuild and allow-list validate an AvatarConfig object before saving to Supabase `jsonb`.
 */
export function sanitizeAvatar(raw: unknown): AvatarConfig | null {
  if (!raw || typeof raw !== 'object') return null
  const a = raw as Record<string, unknown>

  const gender = String(a.gender ?? '')
  if (!GENDERS.includes(gender as (typeof GENDERS)[number])) return null

  const hairIdx = Number(a.hairIdx)
  if (!Number.isInteger(hairIdx) || hairIdx < 0 || hairIdx > 39) return null

  const expression = String(a.expression ?? '')
  if (!EXPRESSIONS.includes(expression)) return null

  const beard = String(a.beard ?? '')
  if (!BEARDS.includes(beard)) return null

  const top = String(a.top ?? 'tee')
  if (!TOPS.includes(top)) return null

  const accessory = String(a.accessory ?? '')
  if (!ACCESSORIES.includes(accessory)) return null

  const jewel = String(a.jewel ?? '')
  if (!JEWELS.includes(jewel)) return null

  const banner = String(a.banner ?? 'lilac')
  if (!BANNERS.includes(banner)) return null

  const colors: Record<string, string> = {}
  for (const k of ['skinC', 'hairC', 'shirtC', 'hatC']) {
    const v = String(a[k] ?? '')
    if (!HEX.test(v)) return null
    colors[k] = v
  }

  return {
    gender,
    hairIdx,
    expression,
    beard,
    top,
    accessory,
    jewel,
    banner,
    ...colors,
  } as AvatarConfig
}
