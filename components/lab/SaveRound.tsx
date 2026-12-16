"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Lesson } from "@/lib/pip/lessons";
import { labAction } from "@/app/lab/actions";
export function SaveRound({
  lesson,
  variant,
  steps,
}: {
  lesson: Lesson;
  variant: number;
  steps: number[];
}) {
  const [status, setStatus] = useState("Checking passport…");
  // Development can remount effects for the same completed round.
  // Reuse the pending save while attaching the current listener.
  const saved = useRef<{
    key: string;
    request: ReturnType<typeof labAction>;
  } | null>(null);
  useEffect(() => {
    let active = true;
    const key = lesson.id + ":" + variant;
    if (saved.current?.key !== key) {
      saved.current = {
        key,
        request: labAction({
          op: "finish",
          topic: lesson.id,
          round: variant,
          steps,
        }),
      };
    }
    saved.current.request
      .then((result) => {
        if (active)
          setStatus(
            result.ok
              ? "Check your 48-hour challenge in your passport."
              : result.message,
          );
      })
      .catch(() => {
        if (active) setStatus("Account progress unavailable.");
      });
    return () => {
      active = false;
    };
  }, [lesson, variant, steps]);
  return (
    <p style={{ fontSize: 14 }}>
      {status}{" "}
      <Link style={{ textDecoration: "underline" }} href="/lab/passport/">
        Open passport →
      </Link>
    </p>
  );
}
