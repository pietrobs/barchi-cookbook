type SprigProps = {
  className?: string
}

/**
 * The botanical rule on the cover: one branch, drawn once and mirrored, in
 * whatever ink colour it inherits.
 */
const Sprig = ({ className }: SprigProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    viewBox="0 0 120 26"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <g id="sprig-branch">
        <path
          d="M0 -1C-12 -2.6 -26 -6.4 -43 -12.6"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1"
        />
        <ellipse
          cx="0"
          cy="0"
          fill="currentColor"
          rx="6"
          ry="2.6"
          transform="translate(-11 -5.6) rotate(-26)"
        />
        <ellipse
          cx="0"
          cy="0"
          fill="currentColor"
          rx="5.6"
          ry="2.4"
          transform="translate(-21.5 -8.6) rotate(-28)"
        />
        <ellipse
          cx="0"
          cy="0"
          fill="currentColor"
          rx="4.8"
          ry="2.1"
          transform="translate(-31.5 -12.4) rotate(-30)"
        />
        <ellipse
          cx="0"
          cy="0"
          fill="currentColor"
          rx="5.6"
          ry="2.4"
          transform="translate(-16 -1.2) rotate(11)"
        />
        <ellipse
          cx="0"
          cy="0"
          fill="currentColor"
          rx="4.8"
          ry="2.1"
          transform="translate(-26.5 -4.2) rotate(9)"
        />
        <ellipse
          cx="0"
          cy="0"
          fill="currentColor"
          rx="3.8"
          ry="1.7"
          transform="translate(-36 -8) rotate(7)"
        />
        <ellipse
          cx="0"
          cy="0"
          fill="currentColor"
          rx="3.4"
          ry="1.5"
          transform="translate(-45.5 -14.6) rotate(-38)"
        />
      </g>
    </defs>

    <g transform="translate(60 18)">
      <use href="#sprig-branch" />
      <use href="#sprig-branch" transform="scale(-1 1)" />
      <circle cx="0" cy="-1" fill="currentColor" r="1.6" />
    </g>
  </svg>
)

export default Sprig
