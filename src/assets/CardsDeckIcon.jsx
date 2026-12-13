const MAX_SIZE = 64;

/** Lighten a #rrggbb color. amount = 0 keeps it, 1 gives white. */
function tint(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  return (
    "#" +
    [n >> 16, (n >> 8) & 255, n & 255]
      .map((c) =>
        Math.round(c + (255 - c) * amount)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

export default function CardsDeckIcon({
  color = "#044895",
  size = MAX_SIZE,
  className,
}) {
  const px = Math.min(size, MAX_SIZE);
  const ring = tint(color, 0.4);

  // Painted in order: the last card is on top
  const cards = [
    { angle: 26, fill: tint(color, 0.72) },
    { angle: 0, fill: tint(color, 0.5) },
    { angle: -26, fill: color },
  ];

  return (
    <svg
      className={className}
      width={px}
      height={px}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="Card deck on a ring"
    >
      {/* ring, behind the cards */}
      <circle cx="32" cy="14" r="10" stroke={ring} strokeWidth="3.5" />

      {/* rotating around the ring center moves each card along the ring */}
      {cards.map(({ angle, fill }) => (
        <rect
          key={angle}
          x="20"
          y="19"
          width="24"
          height="41"
          rx="4"
          fill={fill}
          stroke="#fff"
          strokeWidth="1.5"
          transform={`rotate(${angle} 32 14)`}
        />
      ))}

      {/* hole in the top card and the ring passing through it */}
      <g transform="rotate(-26 32 14)">
        <circle cx="32" cy="24" r="3" fill="#fff" />
        <path
          d="M32 24A10 10 0 0 1 23.9 8.12"
          stroke={ring}
          strokeWidth="3.5"
        />
      </g>
    </svg>
  );
}
