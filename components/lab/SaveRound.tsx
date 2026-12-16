"use client";
import { useEffect, useState } from "react";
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
  useEffect(() => {
    let active = true;
    labAction({ op: "finish", topic: lesson.id, round: variant, steps })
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
