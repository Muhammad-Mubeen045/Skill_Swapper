"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSession, createSession, requireRole, roles } from "@/lib/pilot-auth";
import {
  logActivity,
  pilotDb,
  reportCategories,
  reportStates,
  transaction,
  type Role,
} from "@/lib/pilot-db";

const pilotPath = "/pilot/";
const adminPath = "/takeoveradmin/";

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function complete(path: string, message: string) {
  revalidatePath(pilotPath);
  revalidatePath(adminPath);
  redirect(`${path}?notice=${message}`);
}

export async function signIn(form: FormData) {
  const role = field(form, "role") as Role;
  if (!roles.includes(role) || !(await createSession(role, field(form, "password")))) {
    redirect(`${pilotPath}?notice=sign-in-failed`);
  }
  redirect(role === "admin" ? adminPath : pilotPath);
}

export async function signOut() {
  await clearSession();
  redirect(pilotPath);
}

export async function submitReport(form: FormData) {
  const role = await requireRole("learner", "tutor");
  const booking = field(form, "booking");
  const category = field(form, "category");
  const details = field(form, "details");
  if (!reportCategories.includes(category) || details.length < 10 || details.length > 700) {
    redirect(`${pilotPath}?notice=invalid-report`);
  }
  const db = pilotDb();
  const outcome = transaction(db, () => {
    if (!db.prepare("SELECT 1 FROM bookings WHERE id = ?").get(booking)) return "invalid-report";
    const duplicate = db.prepare(`
      SELECT 1 FROM reports WHERE booking_id = ? AND author = ? AND category = ?
      AND details = ? AND status <> 'Resolved'
    `).get(booking, role, category, details);
    if (duplicate) return "duplicate-report";
    const result = db.prepare("INSERT INTO reports (booking_id,author,category,details) VALUES (?,?,?,?)")
      .run(booking, role, category, details);
    logActivity(db, role, "Submitted report", `Report #${result.lastInsertRowid}`, booking);
    return "report-sent";
  });
  complete(pilotPath, outcome);
}

export async function submitReview(form: FormData) {
  const role = await requireRole("learner");
  const booking = field(form, "booking");
  const stars = field(form, "stars");
  const details = field(form, "details");
  if (!/^[1-5]$/.test(stars) || details.length > 500) {
    redirect(`${pilotPath}?notice=invalid-review`);
  }
  const db = pilotDb();
  const added = transaction(db, () => {
    const bookingDone = db.prepare("SELECT 1 FROM bookings WHERE id = ? AND status = 'Completed'").get(booking);
    if (!bookingDone) return false;
    const result = db.prepare(`
      INSERT INTO reviews (booking_id,stars,details) VALUES (?,?,?)
      ON CONFLICT(booking_id) DO NOTHING
    `).run(booking, Number(stars), details);
    if (result.changes === 0) return false;
    logActivity(db, role, "Submitted review", booking, `${stars}/5`);
    return true;
  });
  complete(pilotPath, added ? "review-sent" : "invalid-review");
}

export async function simulatePayment(form: FormData) {
  const role = await requireRole("learner");
  const booking = field(form, "booking");
  const outcome = field(form, "outcome");
  if (outcome !== "success" && outcome !== "failure") redirect(`${pilotPath}?notice=payment-unavailable`);
  const db = pilotDb();
  const simulated = transaction(db, () => {
    const result = outcome === "success"
      ? db.prepare(`
          UPDATE bookings SET status = 'Confirmed', payment = 'Captured', captured = price, reference = ?
          WHERE id = ? AND status = 'Awaiting payment' AND payment IN ('Awaiting','Failed')
        `).run(`DEMO-${randomBytes(8).toString("hex")}`, booking)
      : db.prepare(`
          UPDATE bookings SET payment = 'Failed'
          WHERE id = ? AND status = 'Awaiting payment' AND payment = 'Awaiting'
        `).run(booking);
    if (result.changes === 0) return false;
    logActivity(db, role, outcome === "success" ? "Simulated payment captured" : "Simulated payment failed", booking);
    return true;
  });
  complete(pilotPath, simulated ? `payment-${outcome}` : "payment-unavailable");
}

export async function moderateReport(form: FormData) {
  const actor = await requireRole("admin");
  const id = field(form, "id");
  const status = field(form, "status");
  const previous = field(form, "previous");
  const note = field(form, "note");
  if (!reportStates.includes(status) || !reportStates.includes(previous) || note.length < 5 || note.length > 300) {
    redirect(`${adminPath}?notice=invalid-change`);
  }
  const db = pilotDb();
  const changed = transaction(db, () => {
    const result = db.prepare("UPDATE reports SET status = ? WHERE id = ? AND status = ? AND status <> ?")
      .run(status, id, previous, status);
    if (result.changes === 0) return false;
    logActivity(db, actor, `Report moved to ${status.toLowerCase()}`, `Report #${id}`, note);
    return true;
  });
  complete(adminPath, changed ? "report-updated" : "no-change");
}

export async function moderateReview(form: FormData) {
  const actor = await requireRole("admin");
  const id = field(form, "id");
  const visibility = field(form, "visibility");
  const note = field(form, "note");
  if (!["hide", "restore"].includes(visibility) || note.length < 5 || note.length > 300) {
    redirect(`${adminPath}?notice=invalid-change`);
  }
  const hidden = visibility === "hide" ? 1 : 0;
  const db = pilotDb();
  const changed = transaction(db, () => {
    const result = db.prepare("UPDATE reviews SET hidden = ? WHERE id = ? AND hidden <> ?")
      .run(hidden, id, hidden);
    if (result.changes === 0) return false;
    logActivity(db, actor, hidden ? "Review hidden" : "Review restored", `Review #${id}`, note);
    return true;
  });
  complete(adminPath, changed ? "review-updated" : "no-change");
}

export async function reviewFlag(form: FormData) {
  const actor = await requireRole("admin");
  const id = field(form, "id");
  const note = field(form, "note");
  if (note.length < 5 || note.length > 300) redirect(`${adminPath}?notice=invalid-change`);
  const db = pilotDb();
  const recorded = transaction(db, () => {
    if (!db.prepare("SELECT 1 FROM payment_flags WHERE id = ?").get(id)) return false;
    const result = db.prepare("INSERT INTO flag_notes (id,note) VALUES (?,?) ON CONFLICT(id) DO NOTHING").run(id, note);
    if (result.changes === 0) return false;
    logActivity(db, actor, "Mismatch acknowledged", id, note);
    return true;
  });
  complete(adminPath, recorded ? "flag-reviewed" : "no-change");
}
