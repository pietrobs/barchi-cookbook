type SprigProps = {
  className?: string
}

type Point = [number, number]

// The stem: a quadratic curve from the centre knot out to the tip, rising
// gently so the two mirrored halves read as the base of a wreath.
const STEM: [Point, Point, Point] = [
  [0, 0],
  [-30, 1.5],
  [-60, -9]
]

/** Leaf with its base at the origin, pointing along +x, slightly curved. */
const LEAF = 'M0 0C2.2 -2.9 7 -3.3 10 0C6.6 1.5 2.6 1.7 0 0Z'

// Where leaves sprout along the stem (t in 0..1), which side, and how big.
// Pairs step down in size towards the tip, like a real laurel shoot.
const LEAVES: { t: number; side: 1 | -1; size: number }[] = [
  { t: 0.14, side: -1, size: 1.05 },
  { t: 0.24, side: 1, size: 1.1 },
  { t: 0.37, side: -1, size: 1 },
  { t: 0.48, side: 1, size: 1 },
  { t: 0.61, side: -1, size: 0.88 },
  { t: 0.71, side: 1, size: 0.86 },
  { t: 0.83, side: -1, size: 0.72 },
  { t: 0.91, side: 1, size: 0.66 }
]

const LEAF_SPREAD = 38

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

const leafTransform = (t: number, side: 1 | -1, size: number, spread = LEAF_SPREAD) => {
  const [x, y] = pointAt(t)
  const angle = angleAt(t) + side * spread
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(${size} ${side * size})`
}

const stemPath = `M${STEM[0].join(' ')}Q${STEM[1].join(' ')} ${STEM[2].join(' ')}`

/** One half of the sprig, growing leftwards from the centre. */
const Branch = () => (
  <g>
    <path d={stemPath} stroke="currentColor" strokeLinecap="round" strokeWidth="0.8" />
    {LEAVES.map(({ t, side, size }) => (
      <path d={LEAF} fill="currentColor" key={t} transform={leafTransform(t, side, size)} />
    ))}
    <path d={LEAF} fill="currentColor" transform={leafTransform(1, 1, 0.62, 0)} />
  </g>
)

/**
 * The botanical rule on the cover: one laurel shoot, drawn once and
 * mirrored, in whatever ink colour it inherits.
 */
const Sprig = ({ className }: SprigProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    viewBox="-68 -18 136 26"
    xmlns="http://www.w3.org/2000/svg"
  >
    <Branch />
    <g transform="scale(-1 1)">
      <Branch />
    </g>
    <circle cx="0" cy="0" fill="currentColor" r="1.4" />
  </svg>
)

export default Sprig
