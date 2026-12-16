import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Skill Swapper | Questions, lessons and live practice",
  description:
    "Ask questions, compare explanations from tutors and practise with Pip.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
