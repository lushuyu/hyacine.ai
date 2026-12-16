export function Pansy() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" width="36" height="36">
      {['#6456e7', '#ed82b4', '#a570e1', '#7769f4', '#62a8f5'].map((fill, i) => (
        <path key={fill} fill={fill} fillOpacity=".94" transform={`rotate(${i * 72 - 31} 20 20)`}
          d="M20 22C16 18 9 10 13 5C17 0 26 0 28 6C30 13 23 19 20 22Z" />
      ))}
      <circle cx="20" cy="20" r="3.2" fill="#ffce63" />
    </svg>
  )
}

export function Arrow({ direction = 'right' }: { direction?: 'right' | 'out' | 'down' | 'up' | 'left' }) {
  const angle = { right: 0, out: -45, down: 90, up: -90, left: 180 }[direction]
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path transform={`rotate(${angle} 12 12)`} d="M3 12h18m-7-7 7 7-7 7" />
    </svg>
  )
}

export function GitHub() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.11.79-.25.79-.56v-2.16c-3.23.7-3.9-1.37-3.9-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.05-.72.08-.7.08-.7 1.17.08 1.78 1.2 1.78 1.2 1.03 1.77 2.72 1.26 3.38.97.1-.75.4-1.26.74-1.55-2.58-.3-5.29-1.29-5.29-5.74 0-1.27.45-2.31 1.2-3.12-.12-.29-.52-1.47.11-3.07 0 0 .98-.31 3.2 1.19a11.09 11.09 0 0 1 5.81 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.78.12 3.07.75.81 1.19 1.85 1.19 3.12 0 4.46-2.72 5.44-5.3 5.73.42.36.79 1.06.79 2.15v3.17c0 .31.21.68.8.56A11.6 11.6 0 0 0 12 .7Z" />
    </svg>
  )
}

// Small line drawings for the project index, on the same grid as the wordmark.
export function ProjectMark({ project }: { project: 'daily' | 'bench' | 'cerydra' }) {
  return (
    <svg aria-hidden="true" className="project-mark" viewBox="0 0 64 64" fill="none" strokeWidth="1.6" strokeLinecap="round">
      {project === 'daily' && (
        <g stroke="#dc557e">
          {Array.from({ length: 17 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 11.25 - 90} 32 37)`} d="M32 10V23" />
          ))}
          <path d="M5 42H59M11 47H53M20 52H44" />
        </g>
      )}
      {project === 'bench' && (
        <g stroke="#6651cf">
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} transform={`translate(${i * 2} ${i * -3})`} d="M4 54C15 54 21 28 31 28S40 45 48 45" />
          ))}
        </g>
      )}
      {project === 'cerydra' && (
        <g stroke="#3568d7">
          {Array.from({ length: 9 }, (_, i) => (
            <ellipse key={i} transform={`rotate(${i * 20} 32 32)`} cx="32" cy="32" rx="13" ry="26" />
          ))}
        </g>
      )}
    </svg>
  )
}
