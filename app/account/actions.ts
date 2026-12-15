"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { accountConfig } from "@/lib/accounts/config";
import { clearRecovery, issueRecovery, validRecovery } from "@/lib/accounts/recovery";
import { accountClient, requireAccount, requireMarketplaceAdmin } from "@/lib/accounts/server";

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function passwordField(form: FormData) {
  const value = form.get("password");
  return typeof value === "string" ? value : "";
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const uuidPattern = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const validEmail = (email: string) => email.length <= 254 && emailPattern.test(email);
const validPassword = (password: string) => password.length >= 12 && Buffer.byteLength(password) <= 72;

export async function registerAccount(form: FormData) {
  const email = field(form, "email");
  const password = passwordField(form);
  const role = field(form, "role");
  if (!validEmail(email) || !validPassword(password) ||
      !["learner", "tutor"].includes(role) || form.get("adult") !== "yes") {
    redirect("/sign-in/?notice=invalid-signup#register");
  }

  const client = await accountClient(true);
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: { data: { account_role: role, adult_attested: true } },
  });
  if (data.session) {
    await client.auth.signOut({ scope: "local" });
    redirect("/sign-in/?notice=setup-error");
  }
  if (error && error.code !== "user_already_exists") redirect("/sign-in/?notice=signup-error#register");
  redirect("/sign-in/?notice=check-email");
}

export async function signInAccount(form: FormData) {
  const email = field(form, "email");
  const password = passwordField(form);
  if (!validEmail(email) || !password || Buffer.byteLength(password) > 72) {
    redirect("/sign-in/?notice=sign-in-failed");
  }
  const client = await accountClient(true);
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) redirect("/sign-in/?notice=sign-in-failed");
  await clearRecovery();
  redirect("/account/");
}

export async function signOutAccount() {
  const client = await accountClient(true);
  await client.auth.signOut({ scope: "local" });
  await clearRecovery();
  redirect("/sign-in/");
}

export async function emailPasswordReset(form: FormData) {
  const email = field(form, "email");
  const config = accountConfig();
  if (!config) notFound();
  if (!validEmail(email)) redirect("/account/reset/?notice=invalid-email");
  const client = await accountClient(true);
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: config.origin + "/account/reset/",
  });
  if (error && (error.status ?? 0) >= 500) redirect("/account/reset/?notice=send-failed");
  redirect("/account/reset/?notice=check-email");
}

export async function confirmAccountEmail(form: FormData) {
  const type = field(form, "type");
  const tokenHash = field(form, "token_hash");
  if (!["email", "recovery"].includes(type) || !/^[a-zA-Z0-9_-]{12,256}$/.test(tokenHash)) {
    redirect("/account/confirm/?notice=invalid-link");
  }
  const client = await accountClient(true);
  const { data, error } = await client.auth.verifyOtp({ type: type as "email" | "recovery", token_hash: tokenHash });
  if (error || !data.session) redirect("/account/confirm/?notice=invalid-link");
  await clearRecovery();

  if (type === "recovery") {
    const verified = await client.auth.getClaims(data.session.access_token);
    const id = verified.data?.claims.session_id;
    if (typeof id !== "string" || !(await issueRecovery(id))) {
      await client.auth.signOut({ scope: "local" });
      redirect("/account/reset/?notice=expired");
    }
    redirect("/account/reset/");
  }
  redirect("/account/?notice=email-confirmed");
}

export async function setRecoveredPassword(form: FormData) {
  const { client } = await requireAccount(true);
  const id = (await client.auth.getClaims()).data?.claims.session_id;
  if (typeof id !== "string" || !(await validRecovery(id))) redirect("/account/reset/?notice=expired");
  const password = passwordField(form);
  if (!validPassword(password) || password !== form.get("confirm_password")) {
    redirect("/account/reset/?notice=invalid-password");
  }
  const { error } = await client.auth.updateUser({ password });
  if (error) redirect("/account/reset/?notice=update-failed");
  await clearRecovery();
  await client.auth.signOut({ scope: "global" });
  redirect("/sign-in/?notice=password-updated");
}

export async function sendTutorApplication(form: FormData) {
  const { client, user } = await requireAccount(true);
  const subject = field(form, "subject");
  const introduction = field(form, "introduction");
  if (subject.length < 2 || subject.length > 80 || introduction.length < 20 || introduction.length > 800) {
    redirect("/account/?notice=invalid-application");
  }
  const { error } = await client.from("marketplace_tutor_applications").insert({
    user_id: user.id, subject, introduction,
  });
  if (error) redirect("/account/?notice=application-failed");
  revalidatePath("/account/");
  redirect("/account/?notice=application-sent");
}

export async function createLearningRequest(form: FormData) {
  const { client } = await requireAccount(true);
  const subject = field(form, "subject");
  const topic = field(form, "topic");
  const goal = field(form, "goal");
  const duration = field(form, "duration");
  const budget = field(form, "budget");
  if (subject.length < 2 || subject.length > 80 || topic.length < 3 || topic.length > 100 ||
      goal.length < 10 || goal.length > 600 || !["15", "30", "60"].includes(duration) ||
      !/^[1-9]\d{0,5}$/.test(budget) || Number(budget) > 100000) {
    redirect("/account/?notice=invalid-request");
  }
  const { error } = await client.from("marketplace_learning_requests").insert({
    subject, topic, goal, duration_minutes: Number(duration), budget_pkr: Number(budget),
  });
  if (error) redirect("/account/?notice=request-failed");
  revalidatePath("/account/");
  redirect("/account/?notice=request-saved");
}

export async function decideTutorApplication(form: FormData) {
  const { client } = await requireMarketplaceAdmin(true);
  const id = field(form, "user_id");
  const decision = field(form, "decision");
  const note = field(form, "note");
  if (!uuidPattern.test(id) || !["approved", "declined"].includes(decision) ||
      note.length < 5 || note.length > 300) redirect("/takeoveradmin/?notice=invalid-decision");

  const assurance = await client.auth.mfa.getAuthenticatorAssuranceLevel();
  if (assurance.error || assurance.data.currentLevel !== "aal2" || assurance.data.nextLevel !== "aal2") {
    redirect("/account/security/");
  }

  const { data, error } = await client.rpc("decide_marketplace_tutor", {
    applicant: id, new_status: decision, decision_note: note,
  });
  if (error || data !== true) redirect("/takeoveradmin/?notice=decision-failed");
  revalidatePath("/takeoveradmin/");
  redirect("/takeoveradmin/?notice=decision-saved");
}

export type AuthenticatorSetup = { factorId?: string; secret?: string; failed?: boolean };

export async function startAuthenticatorSetup(): Promise<AuthenticatorSetup> {
  const { client } = await requireMarketplaceAdmin(true);
  const factors = await client.auth.mfa.listFactors();
  if (factors.error || factors.data.totp.length) return { failed: true };
  for (const factor of factors.data.all) {
    if (factor.factor_type === "totp" && factor.status === "unverified") {
      const result = await client.auth.mfa.unenroll({ factorId: factor.id });
      if (result.error) return { failed: true };
    }
  }
  const result = await client.auth.mfa.enroll({ factorType: "totp", issuer: "Skill Swapper" });
  if (result.error) return { failed: true };
  return { factorId: result.data.id, secret: result.data.totp.secret };
}

export async function verifyAuthenticator(form: FormData) {
  const { client } = await requireMarketplaceAdmin(true);
  const factorId = field(form, "factor_id");
  const code = field(form, "code");
  if (!uuidPattern.test(factorId) || !/^\d{6}$/.test(code)) redirect("/account/security/?notice=invalid-code");

  const result = await client.auth.mfa.challengeAndVerify({ factorId, code });
  if (result.error) redirect("/account/security/?notice=invalid-code");
  redirect("/takeoveradmin/");
}
