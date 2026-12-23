import styles from './circuit.module.css'

export function Circuit() {
  return (
    <div className={styles.board} aria-hidden="true">
      <span className={styles.react} />
      <span className={styles.vite} />
      <svg
        className={styles.traces}
        viewBox="-370 -120 740 240"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <defs>
          <g id="wires">
            <path d="M60 -28H122Q126 -28 130 -32L166 -68Q170 -72 174 -72H222" pathLength="1" />
            <path d="M72 -12H150Q154 -12 158 -16L178 -36Q182 -40 186 -40H356" pathLength="1" />
            <path d="M75 4H282" pathLength="1" />
            <path d="M72 20H176Q180 20 184 24L208 48Q212 52 216 52H340" pathLength="1" />
            <path d="M60 36H124Q128 36 132 40L164 72Q168 76 172 76H194" pathLength="1" />
          </g>
          <g id="circuit">
            <use href="#wires" opacity=".36" />
            <circle cx="222" cy="-72" r="4" />
            <circle cx="282" cy="4" r="4" />
            <circle cx="194" cy="76" r="4" />
            <g fill="currentColor" stroke="none">
              <circle cx="246" cy="-40" r="3" />
              <circle cx="230" cy="52" r="3" />
              <path d="M152 -88q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M264 23q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7" />
            </g>
          </g>
        </defs>
        <g className={styles.left} transform="rotate(180)">
          <use href="#circuit" />
          <use href="#wires" className={styles.pulse} />
        </g>
        <g className={styles.right}>
          <use href="#circuit" />
          <use href="#wires" className={styles.pulse} />
        </g>
      </svg>
    </div>
  )
}
