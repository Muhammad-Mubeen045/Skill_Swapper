import Link from "next/link";

type BrandProps = {
  animated?: boolean;
  light?: boolean;
};

export function Brand({ animated = false, light = false }: BrandProps) {
  return (
    <Link
      className={`brand ${light ? "brand-light" : ""}`}
      href="/"
      aria-label="Skill Swapper home"
    >
      <svg
        aria-hidden="true"
        className={`brand-symbol ${animated ? "brand-symbol-animated" : ""}`}
        width="46"
        height="46"
        viewBox="0 0 46 46"
        fill="none"
      >
        <path
          className="symbol-left"
          d="M21.8 7.5C12.9 7.5 7.5 13.3 7.5 21.8C7.5 30.9 13.5 37.5 21.6 37.5"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          className="symbol-right"
          d="M24.2 38.5C33.1 38.5 38.5 32.7 38.5 24.2C38.5 15.1 32.5 8.5 24.4 8.5"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          className="symbol-bridge"
          d="M13.5 29L32.5 17"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle
          className="symbol-dot"
          cx="23"
          cy="23"
          r="3.5"
          fill="var(--accent)"
        />
      </svg>
      <span className="brand-name">
        skill<span>swapper</span>
        <i>.</i>
      </span>
    </Link>
  );
}
