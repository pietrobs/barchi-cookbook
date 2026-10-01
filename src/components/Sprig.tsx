import type { ReactNode } from 'react'

/** Plants of the Italian table, drawn in the same hand as the cover laurel. */
export type SprigVariant = 'louro' | 'oliveira' | 'trigo' | 'alecrim' | 'limao'

export const sprigVariants: SprigVariant[] = [
  'oliveira',
  'trigo',
  'louro',
  'limao',
  'alecrim'
]

type SprigProps = {
  className?: string
  variant?: SprigVariant
}

type Point = [number, number]

type Leaf = { t: number; side: 1 | -1; size: number }

type Plant = {
  /** Leaf (or grain, or needle) with its base at the origin, pointing along +x. */
  leaf: string
  leaves: Leaf[]
  /** Angle between leaf and stem, in degrees. */
  spread: number
  /** Size of the leaf that closes the tip, straight along the stem. */
  tip: number
  /** Anything that grows beside the leaves: fruit, awns. */
  extras?: () => ReactNode
}

// The stem: a quadratic curve from the centre knot out to the tip, rising
// gently so the two mirrored halves read as the base of a wreath.
const STEM: [Point, Point, Point] = [
  [0, 0],
  [-30, 1.5],
  [-60, -9]
]

const pointAt = (t: number): Point => {
  const [p0, p1, p2] = STEM
  const a = (1 - t) ** 2
  const b = 2 * (1 - t) * t
  const c = t ** 2
  return [
    a * p0[0] + b * p1[0] + c * p2[0],
    a * p0[1] + b * p1[1] + c * p2[1]
  ]
}

const angleAt = (t: number) => {
  const [p0, p1, p2] = STEM
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0])
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])
  return (Math.atan2(dy, dx) * 180) / Math.PI
}

const leafTransform = (t: number, side: 1 | -1, size: number, spread: number) => {
  const [x, y] = pointAt(t)
  const angle = angleAt(t) + side * spread
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(${size} ${side * size})`
}

/** A point `offset` units below the stem at `t`, for fruit that hangs. */
const hangingAt = (t: number, offset: number): Point => {
  const [x, y] = pointAt(t)
  const angle = (angleAt(t) * Math.PI) / 180
  return [x + Math.sin(angle) * offset, y - Math.cos(angle) * offset]
}

/** Fruit hanging from the stem on a short stalk, turned with the stem. */
const Fruit = ({ t, offset, shape }: { t: number; offset: number; shape: string }) => {
  const [sx, sy] = pointAt(t)
  const [x, y] = hangingAt(t, offset)
  return (
    <g>
      <path d={`M${sx.toFixed(2)} ${sy.toFixed(2)}L${x.toFixed(2)} ${y.toFixed(2)}`} stroke="currentColor" strokeWidth="0.5" />
      <path d={shape} fill="currentColor" transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angleAt(t).toFixed(2)})`} />
    </g>
  )
}

/** Leaves in opposite pairs from `from` to `to`, shrinking towards the tip. */
const pairs = (from: number, to: number, count: number, large: number, small: number): Leaf[] =>
  Array.from({ length: count }, (_, index) => {
    const step = count > 1 ? index / (count - 1) : 0
    const t = from + (to - from) * step
    const size = large + (small - large) * step
    return [
      { t, side: -1 as const, size },
      { t: t + 0.02, side: 1 as const, size }
    ]
  }).flat()

const OLIVE = 'M-2 0C-2 -1.3 -1 -1.5 0 -1.5C1.2 -1.5 2.2 -1.1 2.2 0C2.2 1.1 1.2 1.5 0 1.5C-1 1.5 -2 1.3 -2 0Z'

const LEMON = 'M-4.8 0L-4.1 -0.7C-3.6 -2.9 3.6 -2.9 4.1 -0.7L4.8 0L4.1 0.7C3.6 2.9 -3.6 2.9 -4.1 0.7Z'

const PLANTS: Record<SprigVariant, Plant> = {
  // Pairs step down in size towards the tip, like a real laurel shoot.
  louro: {
    leaf: 'M0 0C2.2 -2.9 7 -3.3 10 0C6.6 1.5 2.6 1.7 0 0Z',
    leaves: [
      { t: 0.14, side: -1, size: 1.05 },
      { t: 0.24, side: 1, size: 1.1 },
      { t: 0.37, side: -1, size: 1 },
      { t: 0.48, side: 1, size: 1 },
      { t: 0.61, side: -1, size: 0.88 },
      { t: 0.71, side: 1, size: 0.86 },
      { t: 0.83, side: -1, size: 0.72 },
      { t: 0.91, side: 1, size: 0.66 }
    ],
    spread: 38,
    tip: 0.62
  },
  // Long, narrow leaves and a couple of olives hanging under the stem.
  oliveira: {
    leaf: 'M0 0C3 -1.7 9.5 -1.9 13 0C9.5 1.6 3 1.5 0 0Z',
    leaves: [
      { t: 0.12, side: 1, size: 0.95 },
      { t: 0.22, side: -1, size: 0.95 },
      { t: 0.4, side: -1, size: 0.9 },
      { t: 0.5, side: 1, size: 0.85 },
      { t: 0.62, side: -1, size: 0.8 },
      { t: 0.78, side: 1, size: 0.7 },
      { t: 0.86, side: -1, size: 0.62 }
    ],
    spread: 30,
    tip: 0.55,
    extras: () => (
      <>
        <Fruit offset={3.6} shape={OLIVE} t={0.31} />
        <Fruit offset={3.2} shape={OLIVE} t={0.7} />
      </>
    )
  },
  // A bare stalk that ends in an ear of grains, each one with its awn.
  trigo: {
    leaf: 'M0 0C1.2 -1.9 4.6 -2.2 6.5 0C4.6 2.2 1.2 1.9 0 0Z',
    leaves: pairs(0.44, 0.92, 7, 1, 0.8),
    spread: 24,
    tip: 0.8,
    extras: () => (
      <>
        {pairs(0.44, 0.92, 7, 1, 0.8).map(({ t, side, size }) => (
          <path
            d="M6.5 0L12.5 -0.4"
            key={`${t}-${side}`}
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="0.35"
            transform={leafTransform(t, side, size, 24)}
          />
        ))}
      </>
    )
  },
  // Short needles packed all along the stem.
  alecrim: {
    leaf: 'M0 0C1.6 -0.8 5.6 -0.9 8 0C5.6 0.9 1.6 0.8 0 0Z',
    leaves: pairs(0.06, 0.94, 15, 1, 0.6),
    spread: 52,
    tip: 0.55
  },
  // Broad leaves and one lemon, as in the groves of the south.
  limao: {
    leaf: 'M0 0C2.8 -3.6 8.6 -4 12 0C8.4 2 3 2.1 0 0Z',
    leaves: [
      { t: 0.18, side: -1, size: 0.9 },
      { t: 0.36, side: 1, size: 0.95 },
      { t: 0.62, side: -1, size: 0.85 },
      { t: 0.8, side: 1, size: 0.75 }
    ],
    spread: 36,
    tip: 0.6,
    extras: () => <Fruit offset={4.4} shape={LEMON} t={0.5} />
  }
}

const stemPath = `M${STEM[0].join(' ')}Q${STEM[1].join(' ')} ${STEM[2].join(' ')}`

/** One half of the sprig, growing leftwards from the centre. */
const Branch = ({ plant }: { plant: Plant }) => (
  <g>
    <path d={stemPath} stroke="currentColor" strokeLinecap="round" strokeWidth="0.8" />
    {plant.leaves.map(({ t, side, size }) => (
      <path d={plant.leaf} fill="currentColor" key={`${t}-${side}`} transform={leafTransform(t, side, size, plant.spread)} />
    ))}
    <path d={plant.leaf} fill="currentColor" transform={leafTransform(1, 1, plant.tip, 0)} />
    {plant.extras?.()}
  </g>
)

/**
 * A botanical rule: one shoot, drawn once and mirrored, in whatever ink colour
 * it inherits. The cover carries the laurel; the recipes take turns with the
 * other plants.
 */
const Sprig = ({ className, variant = 'louro' }: SprigProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    viewBox="-68 -18 136 26"
    xmlns="http://www.w3.org/2000/svg"
  >
    <Branch plant={PLANTS[variant]} />
    <g transform="scale(-1 1)">
      <Branch plant={PLANTS[variant]} />
    </g>
    <circle cx="0" cy="0" fill="currentColor" r="1.4" />
  </svg>
)

export default Sprig
