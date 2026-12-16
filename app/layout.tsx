import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Skill Swapper — learn exactly what you need",
  description:
    "Find focused live lessons with a tutor who fits your topic, schedule, and budget.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
