/** Decorative navigation arrow that does not depend on a font's glyph coverage. */
export default function ArrowUpRight() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="1em"
      height="1em"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: "inline-block", verticalAlign: "-0.15em", flexShrink: 0 }}
    >
      <path d="M4 12 12 4M4 4h8v8" />
    </svg>
  );
}
