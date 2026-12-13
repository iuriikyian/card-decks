import { useId } from "react";

// Ring geometry, in viewBox units
const CX = 250;
const CY = 90;
const R = 60;
const HOLE_Y = CY + R; // every card is punched exactly on the ring

// Card geometry
const W = 164;
const H = 250;
const X = CX - W / 2;
const Y = HOLE_Y - 24;
const HOLE_R = 10;

/** Blend two #rrggbb colors. amount = 0 gives `a`, amount = 1 gives `b`. */
function mix(a, b, amount) {
  const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return (
    "#" +
    [0, 1, 2]
      .map((i) =>
        Math.round(channel(a, i) * (1 - amount) + channel(b, i) * amount)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

/** Rounded rectangle with a real hole in it (needs fillRule="evenodd"). */
function cardPath(r = 18) {
  return [
    `M${X + r},${Y}`,
    `h${W - 2 * r} a${r},${r} 0 0 1 ${r},${r}`,
    `v${H - 2 * r} a${r},${r} 0 0 1 ${-r},${r}`,
    `h${-(W - 2 * r)} a${r},${r} 0 0 1 ${-r},${-r}`,
    `v${-(H - 2 * r)} a${r},${r} 0 0 1 ${r},${-r} z`,
    `M${CX - HOLE_R},${HOLE_Y}`,
    `a${HOLE_R},${HOLE_R} 0 1 0 ${2 * HOLE_R},0`,
    `a${HOLE_R},${HOLE_R} 0 1 0 ${-2 * HOLE_R},0 z`,
  ].join(" ");
}

/** The part of the ring that passes IN FRONT of a card: from its hole, up and left. */
function frontArc(sweep = 65) {
  const t = (sweep * Math.PI) / 180;
  return `M${CX},${HOLE_Y} A${R},${R} 0 0 1 ${CX - R * Math.sin(t)},${
    CY + R * Math.cos(t)
  }`;
}

function Ring({ d, color }) {
  // Without `d` the full ring is drawn, with `d` only that segment
  const Shape = d ? "path" : "circle";
  const geometry = d ? { d } : { cx: CX, cy: CY, r: R };
  return (
    <g fill="none" strokeLinecap={d ? "butt" : "round"}>
      <Shape
        {...geometry}
        stroke={mix(color, "#000000", 0.35)}
        strokeWidth="10"
      />
      <Shape
        {...geometry}
        stroke={mix(color, "#ffffff", 0.45)}
        strokeWidth="7"
      />
      <Shape {...geometry} stroke="#ffffff" strokeWidth="2" opacity="0.8" />
    </g>
  );
}

function Card({ angle, fill, ink, edge, label, shadowId, ringColor }) {
  return (
    <g className="cd-card" style={{ "--angle": `${angle}deg` }}>
      <path
        d={cardPath()}
        fill={fill}
        fillRule="evenodd"
        stroke={edge}
        strokeWidth="2"
        filter={`url(#${shadowId})`}
      />
      {/* grommet around the hole */}
      <circle
        cx={CX}
        cy={HOLE_Y}
        r={HOLE_R + 2}
        fill="none"
        stroke={edge}
        strokeWidth="4"
      />

      {/* card artwork */}
      <g fill={ink}>
        <rect
          x={X + 18}
          y={Y + 52}
          width={W - 36}
          height="86"
          rx="12"
          opacity="0.12"
        />
        <circle cx={CX} cy={Y + 95} r="24" opacity="0.9" />
        <path
          d={`M${CX},${Y + 81} l4,10 10,4 -10,4 -4,10 -4,-10 -10,-4 10,-4z`}
          fill={fill}
        />
        <text
          x={X + 18}
          y={Y + 170}
          fontFamily="system-ui, sans-serif"
          fontSize="20"
          fontWeight="700"
        >
          {label}
        </text>
        <rect
          x={X + 18}
          y={Y + 185}
          width={W - 36}
          height="8"
          rx="4"
          opacity="0.35"
        />
        <rect
          x={X + 18}
          y={Y + 201}
          width={W - 64}
          height="8"
          rx="4"
          opacity="0.25"
        />
        <rect
          x={X + 18}
          y={Y + 217}
          width={W - 90}
          height="8"
          rx="4"
          opacity="0.18"
        />
      </g>

      {/* ring going through this card's hole */}
      <Ring d={frontArc()} color={ringColor} />
    </g>
  );
}

export default function CardsDeckLargeIcon({
  color = "#044895",
  labels = ["Learn", "Practice", "Master"],
  spread = 28,
  width = 500,
  animated = true,
  className,
}) {
  const shadowId = `cd-shadow-${useId().replace(/:/g, "")}`;

  // Painted in order: the last card is on top
  const cards = [
    {
      angle: spread,
      fill: mix(color, "#ffffff", 0.82),
      ink: color,
      edge: mix(color, "#ffffff", 0.55),
    },
    { angle: 0, fill: "#ffffff", ink: color, edge: color },
    {
      angle: -spread,
      fill: color,
      ink: "#ffffff",
      edge: mix(color, "#000000", 0.25),
    },
  ];

  return (
    <svg
      className={[animated && "cd-animated", className]
        .filter(Boolean)
        .join(" ")}
      viewBox="0 0 500 420"
      width={width}
      style={{ maxWidth: "100%", height: "auto" }}
      role="img"
      aria-label={`Deck of three cards on a ring: ${labels.join(", ")}`}
    >
      <style>{`
        .cd-card {
          transform-box: view-box;
          transform-origin: ${CX}px ${CY}px; /* ring center, so cards slide on the ring */
          transform: rotate(var(--angle));
          transition: transform .45s cubic-bezier(.34, 1.56, .64, 1);
        }
        .cd-animated:hover .cd-card { transform: rotate(calc(var(--angle) * 1.25)); }
        @media (prefers-reduced-motion: reduce) { .cd-card { transition: none; } }
      `}</style>

      <defs>
        <filter id={shadowId} x="-30%" y="-20%" width="160%" height="150%">
          <feDropShadow
            dx="0"
            dy="6"
            stdDeviation="8"
            floodColor={color}
            floodOpacity="0.25"
          />
        </filter>
      </defs>

      {/* whole ring, behind the cards */}
      <Ring color={color} />

      {cards.map((card, i) => (
        <Card
          key={i}
          {...card}
          label={labels[i]}
          shadowId={shadowId}
          ringColor={color}
        />
      ))}
    </svg>
  );
}
