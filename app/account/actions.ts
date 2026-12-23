"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { emailCodeValue } from "@/lib/accounts/code-value";
import { accountConfig } from "@/lib/accounts/config";
import { clearEmailCode, pendingEmailCode, registrationRole, rememberEmailCode, validEmail } from "@/lib/accounts/email-code";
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

const uuidPattern = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const validPassword = (password: string) => password.length >= 12 && Buffer.byteLength(password) <= 72;

async function sendEmailCode(email: string, role?: ReturnType<typeof registrationRole>) {
  const pending = await pendingEmailCode();
  const requestedAt = Date.now();
  if (pending?.email === email && requestedAt - pending.requestedAt < 60_000) {
    redirect("/account/verify/?notice=wait");
  }
  const client = await accountClient(true);
  // Use the same response for every address. Supabase logs provide delivery details.
  const { error } = await client.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: Boolean(role), data: role ? { account_role: role } : undefined },
  });
  if (error && process.env.NODE_ENV === "development") {
    console.warn("Email code request failed", { status: error.status, code: error.code });
  }
  await rememberEmailCode(email, role, requestedAt);
  if (error && (error.status === 429 || (error.status ?? 0) >= 500 || !error.status)) {
    redirect(error.status === 429 ? "/account/verify/?notice=too-many-attempts" : "/account/verify/?notice=send-failed");
  }
  redirect("/account/verify/?notice=sent");
}

export async function registerAccount(form: FormData) {
  const email = field(form, "email").toLowerCase();
  const role = registrationRole(form.get("role"));
  if (!validEmail(email) || !role) redirect("/sign-in/?notice=invalid-signup#register");
  await sendEmailCode(email, role);
}

export async function requestSignInCode(form: FormData) {
  const email = field(form, "email").toLowerCase();
  if (!validEmail(email)) redirect("/sign-in/?method=code&notice=invalid-email");
  await sendEmailCode(email);
}

export async function resendEmailCode() {
  const pending = await pendingEmailCode();
  if (!pending) redirect("/sign-in/?method=code");
  await sendEmailCode(pending.email, pending.role);
}

export async function verifyEmailCode(form: FormData) {
  const pending = await pendingEmailCode();
  if (!pending) redirect("/sign-in/?method=code");
  if (form.get("challenge") !== pending.challenge) redirect("/account/verify/?notice=changed");
  const token = emailCodeValue(field(form, "code"));
  if (!token) redirect("/account/verify/?notice=code-format");

  const client = await accountClient(true);
  const { data, error } = await client.auth.verifyOtp({ email: pending.email, token, type: "email" });
  if (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("Skill Swapper email verification failed", { status: error.status, code: error.code });
    }
    if (error.status === 429) redirect("/account/verify/?notice=too-many-attempts");
    if (error.code === "otp_expired" || (!error.code && error.status === 403)) {
      redirect("/account/verify/?notice=invalid-code");
    }
    redirect("/account/verify/?notice=verification-failed");
  }
  if (!data.session || !data.user?.email_confirmed_at) {
    if (data.session) await client.auth.signOut({ scope: "local" });
    if (process.env.NODE_ENV === "development") {
      console.warn("Skill Swapper email verification returned without a confirmed session");
    }
    redirect("/account/verify/?notice=verification-failed");
  }
  if (pending.role) {
    const profile = await client
      .from("marketplace_profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();
    if (profile.data?.role !== pending.role) {
      const onboarding = await client.rpc("complete_marketplace_onboarding", {
        account_role: pending.role,
      });
      if (onboarding.error || onboarding.data !== true) {
        await clearEmailCode();
        await clearRecovery();
        redirect("/account/?notice=account-type-review");
      }
    }
  }
  await clearEmailCode();
  await clearRecovery();
  redirect("/account/?notice=email-confirmed");
}

export async function signInAccount(form: FormData) {
  const email = field(form, "email");
  const password = passwordField(form);
  if (!validEmail(email) || !password || Buffer.byteLength(password) > 72) {
    redirect("/sign-in/?method=password&notice=sign-in-failed");
  }
  const client = await accountClient(true);
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error?.status === 429) redirect("/sign-in/?method=password&notice=too-many-attempts");
  if (error || !data.session || !data.user?.email_confirmed_at) {
    if (data.session) await client.auth.signOut({ scope: "local" });
    redirect("/sign-in/?method=password&notice=sign-in-failed");
  }
  await clearEmailCode();
  await clearRecovery();
  redirect("/account/");
}

export async function signOutAccount() {
  const client = await accountClient(true);
  await client.auth.signOut({ scope: "local" });
  await clearEmailCode();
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

export async function changeAccountType(form: FormData) {
  const role = registrationRole(form.get("role"));
  if (!role) redirect("/account/?notice=role-failed");
  const { client } = await requireAccount(true);
  const { data, error } = await client.rpc("complete_marketplace_onboarding", {
    account_role: role,
  });
  if (error) redirect("/account/?notice=role-failed");
  if (data !== true) redirect("/account/?notice=role-locked");
  revalidatePath("/account/");
  redirect("/account/?notice=role-updated");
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
  const { client, user } = await requireMarketplaceAdmin(true);
  const id = field(form, "user_id");
  if (id.toLowerCase() === user.id) redirect("/takeoveradmin/?notice=independent-review");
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

