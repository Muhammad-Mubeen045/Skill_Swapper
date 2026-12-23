"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

export function SubmitButton({ children, pendingText = "Saving…" }: { children: ReactNode; pendingText?: string }) {
  const { pending } = useFormStatus();
  return <button className="button button-dark" type="submit" disabled={pending} aria-busy={pending}>{pending ? pendingText : children}</button>;
}
