"use server";
import { labSession } from "@/lib/lab/server";
import { RuleError, type Task } from "@/lib/lab/store";

export async function labAction(task: Task): Promise<{
  ok: boolean;
  message: string;
  options?: string[];
  explanation?: string;
}> {
  try {
    const session = await labSession();
    if (!session)
      return {
        ok: false,
        message: "Your device record is available in the passport.",
      };
    if (!session.member)
      return { ok: false, message: "Sign in to save or share work." };
    if (!task || typeof task !== "object" || JSON.stringify(task).length > 6000)
      throw new RuleError("Invalid submission.");
    return { ok: true, ...session.store.act(session.member, task) };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof RuleError
          ? error.message
          : "Couldn’t save this change. Refresh and try again.",
    };
  }
}
