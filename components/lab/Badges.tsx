import type { Space } from "@/lib/lab/catalog";
const icons: Record<Space, string> = {
  home: "M6 20 24 6l18 14v21H6z M19 41V28h10v13",
  match:
    "M9 13h16m-5-6 6 6-6 6M39 35H23m5-6-6 6 6 6 M7 25v12h8V25zM33 11h8v12h-8z",
  passport:
    "M10 7h30v34H10zM7 13h6M7 23h6M7 33h6 M17 32h16M17 20a8 8 0 1 0 16 0 8 8 0 1 0-16 0M17 20h16m-8-8q-7 8 0 16 7-8 0-16",
  museum:
    "M5 17 24 6l19 11z M7 41h34M9 36h30M12 21v11M20 21v11M28 21v11M36 21v11",
  mission:
    "M8 20h29v9a11 11 0 0 1-11 11h-7A11 11 0 0 1 8 29zM37 23q12-3 4 8l-5 1M16 14q-4-3 0-7m8 7q-4-3 0-7m8 7q-4-3 0-7",
  exam: "M8 7h32M8 41h32M13 8c0 10 7 12 11 16-8 5-11 8-11 17M35 8c0 10-7 12-11 16 8 5 11 8 11 17M16 15h16M19 36l5-5 5 5",
  rooms:
    "M24 41V29M18 41h12M18 22a6 6 0 1 0 12 0 6 6 0 1 0-12 0M15 13q-8 9 0 18m18-18q8 9 0 18M9 7q-13 15 0 30M39 7q13 15 0 30",
  studio: "M6 38l4-11L32 5l10 10-22 22-14 3zM10 27l10 10M27 10l10 10M29 41h14",
  review: "M24 5 40 11v12q-1 12-16 20Q9 35 8 23V11zM16 23l6 6 11-12",
};
export function Badge({ kind }: { kind: Space }) {
  return (
    <svg
      aria-hidden="true"
      width="38"
      height="38"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[kind]} />
    </svg>
  );
}
