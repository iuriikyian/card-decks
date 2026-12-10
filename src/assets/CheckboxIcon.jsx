export function CheckboxIcon({ checked, size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="4"
        style={{
          fill: checked ? "var(--color-accent)" : "var(--card-front-bg)",
          stroke: "var(--color-accent)",
        }}
        strokeWidth="2"
      />
      {checked && (
        <path
          d="M7.5 12.5l3 3 6-7"
          style={{ stroke: "var(--card-back-color)" }}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
