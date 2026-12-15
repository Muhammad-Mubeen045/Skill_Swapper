import type { ReactNode } from "react";

const marks = {
  Mathematics: {
    tone: "maths",
    artwork: (
      <>
        <path d="M7 7v26h26M12 28l7-9 6 3 8-12" />
        <circle cx="19" cy="19" r="2" fill="var(--mark-background)" />
        <circle cx="25" cy="22" r="2" fill="var(--mark-background)" />
        <circle cx="33" cy="10" r="2" fill="var(--mark-background)" />
      </>
    ),
  },
  Programming: {
    tone: "code",
    artwork: <path d="m13 13-8 7 8 7m14-14 8 7-8 7m-4-17-6 20" />,
  },
  English: {
    tone: "english",
    artwork: (
      <>
        <path d="M11 21H7l3-4V9a3 3 0 0 1 3-3h17a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H11Z" />
        <path d="M15 12h13m-13 4h8m-9 10v3a3 3 0 0 0 3 3h12l6 3v-9a3 3 0 0 0-3-3" />
      </>
    ),
  },
  Science: {
    tone: "science",
    artwork: (
      <>
        <path d="M16 6h8m-7 0v10L9 29a3 3 0 0 0 3 5h16a3 3 0 0 0 3-5l-8-13V6M13 24c5-3 9 3 14 0" />
        <path d="M18 29h.1M24 30h.1" />
      </>
    ),
  },
} satisfies Record<string, { tone: string; artwork: ReactNode }>;

export type SubjectName = keyof typeof marks;

export function SubjectMark({ subject }: { subject: SubjectName }) {
  const { artwork, tone } = marks[subject];

  return (
    <span className={`subject-mark subject-mark-${tone}`} aria-hidden="true">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
      >
        {artwork}
      </svg>
    </span>
  );
}
