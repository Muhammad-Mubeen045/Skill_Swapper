import type { Lesson } from "@/lib/pip/lessons";

type Name = Lesson["subject"];

// The same drawings scale from the catalogue to an individual subject.
const art = {
  Mathematics: (
    <>
      <path
        d="M28 86H291M144 9v98M67 42h137M204 42v44"
        strokeDasharray="3 5"
        opacity=".55"
      />
      <path d="M63 6Q144 166 225 6" strokeWidth="3.3" />
      <path d="M144 86L204 42V86Z" fill="currentColor" fillOpacity=".13" />
      <path d="M193 86v-11h11" />
      <circle cx="204" cy="42" r="5" fill="#fffaf1" />
      <circle cx="144" cy="86" r="4" fill="currentColor" />
      <path d="M248 28h15m-7.5-7v14m-205 31 9 9m0-9-9 9" />
    </>
  ),
  Programming: (
    <>
      <rect
        x="88"
        y="24"
        width="136"
        height="76"
        rx="8"
        strokeDasharray="4 5"
      />
      <rect
        x="100"
        y="13"
        width="136"
        height="76"
        rx="8"
        fill="var(--wash)"
        strokeWidth="2.4"
      />
      <path d="M100 31h136m-123-9h1m7 0h1m7 0h1" strokeWidth="2.6" />
      <path
        d="m149 47-16 12 16 12m38-24 16 12-16 12m-13-29-12 34"
        strokeWidth="3.5"
      />
      <path d="M55 47h13l7 7-7 7H55M254 52h18m-9-9v18" />
    </>
  ),
  Science: (
    <>
      <path d="M18 56h284M160 12v88" strokeDasharray="4 5" opacity=".6" />
      <path d="M28 56Q61 -27 94 56T160 56T226 56T292 56" strokeWidth="3.1" />
      <path
        d="M28 56Q44 23 61 56T94 56T127 56T160 56T193 56T226 56T259 56T292 56"
        opacity=".7"
      />
      {[94, 160, 226].map((x) => (
        <circle key={x} cx={x} cy="56" r="4" fill="#fffdf6" />
      ))}
      <path d="M61 15h132m-132-4v8m132-8v8" opacity=".7" />
    </>
  ),
  English: (
    <>
      <path
        d="M44 84h232M68 26h185M68 57h185"
        strokeDasharray="3 6"
        opacity=".5"
      />
      <g
        fill="currentColor"
        stroke="none"
        fontFamily="var(--serif)"
        fontSize="91"
      >
        <text x="103" y="85">
          Aa
        </text>
        <text x="55" y="73" fontSize="55">
          “
        </text>
        <text x="229" y="73" fontSize="55">
          ”
        </text>
      </g>
      <path d="M107 94q48-7 109-3m-42 6q21-3 36-2" strokeWidth="2.2" />
    </>
  ),
  Business: (
    <>
      <path
        d="M62 94h196M80 17v77M80 33h166M80 63h166"
        strokeDasharray="3 5"
        opacity=".6"
      />
      {[23, 34, 51, 70].map((h, i) => (
        <rect
          key={h}
          x={97 + i * 34}
          width="22"
          height={h}
          y={94 - h}
          rx="1.5"
          fill="currentColor"
          fillOpacity={0.08 + i * 0.1}
        />
      ))}
      <path d="M69 67 121 44 141 48 191 14m-17 1 17-1-6 16" strokeWidth="3" />
      <path d="m248 40 14 0m-7-7v14" />
    </>
  ),
  Design: (
    <>
      <path
        d="M63 87 106 8M257 25l-43 79M70 14h180v84H70Z"
        strokeDasharray="3 5"
        opacity=".6"
      />
      <path d="M63 87C106 8 214 104 257 25" strokeWidth="3.5" />
      <path d="M63 87 106 8M257 25l-43 79" />
      {[
        [63, 87],
        [257, 25],
        [160, 56],
      ].map(([x, y]) => (
        <rect
          key={x}
          x={x - 5}
          y={y - 5}
          width="10"
          height="10"
          fill="#fffaf7"
        />
      ))}
      <circle cx="106" cy="8" r="4" fill="currentColor" />
      <circle cx="214" cy="104" r="4" fill="currentColor" />
      <path d="m170 66 27 11-11 4-4 12Z" fill="#fffcf5" strokeWidth="2.5" />
    </>
  ),
} satisfies Record<Name, React.ReactNode>;

export function Diagram({ subject }: { subject: Name }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 112"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {art[subject]}
    </svg>
  );
}
