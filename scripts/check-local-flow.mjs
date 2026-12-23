// Run against an isolated, fresh project copy. Only synthetic demo identities are used.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { lessons } from "../lib/pip/lessons.ts";
import { spaces } from "../lib/lab/catalog.ts";

const origin = "http://127.0.0.1:3000";
const passwords = {};
let output = "";
const server = spawn(process.execPath, ["scripts/demo.mjs"], { stdio: ["ignore", "pipe", "pipe"], detached: process.platform !== "win32" });
server.stdout.on("data", chunk => {
  output += chunk.toString();
  for (const [, role, password] of output.matchAll(/^(LEARNER|TUTOR|ADMIN)\s+(\S+)$/gm)) passwords[role.toLowerCase()] = password;
});
server.stderr.on("data", chunk => { output += chunk.toString(); });
const request = (path, options = {}) => fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(45_000), ...options });
let checks = 0;
function passed(message) { checks++; console.log("PASS", message); }
async function page(path, status = 200, cookie = "") {
  const response = await request(path, { headers: cookie ? { cookie } : {} });
  const html = await response.text();
  assert.equal(response.status, status, `${path} unexpected status`);
  assert.match(response.headers.get("cache-control") || "", /no-store/, path);
  assert.match(response.headers.get("content-security-policy") || "", /frame-ancestors 'none'/, path);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff", path);
  assert.doesNotMatch(html, /Application error: a server-side exception/);
  passed(`${path} → ${status}`);
  return { html, response };
}
function formAction(html, marker) {
  const forms = [...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/g)].map(x=>x[0]);
  const form = forms.find(x=>x.includes(marker));
  assert.ok(form, `Form missing: ${marker}`);
  const id = form.match(/name="(\$ACTION_ID_[^"]+)"/);
  assert.ok(id, `Action missing: ${marker}`);
  return id[1];
}
async function post(path, action, fields, cookie = "", from = origin) {
  const body = new FormData();
  body.set(action, "");
  for (const [k,v] of Object.entries(fields)) body.set(k,v);
  return request(path, { method: "POST", body, headers: { origin: from, ...(cookie ? { cookie } : {}) } });
}
try {
  for (let attempt=0; attempt<60; attempt++) {
    if (server.exitCode !== null) throw Error("Demo server exited");
    if (Object.keys(passwords).length === 3 && output.includes("Ready")) break;
    await delay(500);
  }
  assert.equal(Object.keys(passwords).length, 3, "Demo startup");
  const home = await page("/"); assert.match(home.html, /Find your next step/); assert.match(home.html, /aria-label="Teach Pip/);
  await page("/subjects/"); await page("/explore/"); await page("/request/");
  const qs = await page("/questions/");
  const thread = qs.html.match(/href="(\/questions\/[a-f0-9-]{36}\/+)"/);
  assert.ok(thread, "No seeded discussion found"); await page(thread[1]);
  await page("/questions/ask/"); await page("/questions/?sort=mine");
  await page("/sign-in/");
  for (const lesson of lessons) await page(`/teach/${lesson.id}/`);
  for (const [key] of spaces) if (key !== "review") await page(key === "home" ? "/lab/" : `/lab/${key}/`);
  for (const path of ["/account/", "/account/verify/", "/account/confirm/", "/account/reset/", "/account/security/", "/not-a-page/", "/teach/not-a-lesson/", "/lab/unknown/", "/questions/not-a-question/"]) await page(path,404);
  await page("/takeoveradmin/",307); await page("/takeoveradmin/questions/",307); await page("/lab/review/",307);
  const pilot = await page("/pilot/");
  const signIn = formAction(pilot.html,'name="password"');
  const csrf = await post("/pilot/",signIn,{role:"learner",password:passwords.learner},"","https://untrusted.example");
  assert.equal(csrf.status,403); passed("cross-origin sign-in rejected");
  const wrong = await post("/pilot/",signIn,{role:"learner",password:"invalid-test-password"});
  assert.match(wrong.headers.get("location") || "", /sign-in-failed/); passed("incorrect password rejected");
  for (const role of ["learner","tutor","admin"]) {
    const login = await post("/pilot/",signIn,{role,password:passwords[role]});
    assert.equal(login.status,303,role);
    const session = login.headers.getSetCookie().find(x=>x.startsWith("skill-swapper-local-session"));
    assert.ok(session,role); assert.match(session,/HttpOnly/i); assert.match(session,/SameSite=strict/i);
    const cookie = session.split(";")[0];
    const workspace = await page(role === "admin" ? "/takeoveradmin/" : "/pilot/",200,cookie);
    assert.match(workspace.html,role === "admin" ? /Admin dashboard/ : new RegExp(role + " workspace","i"));
    await page("/takeoveradmin/questions/",role === "admin" ? 200 : 307,cookie);
    await page("/lab/review/",role === "admin" ? 200 : 307,cookie);
    if (role !== "admin") await page("/takeoveradmin/",307,cookie);
    const signOut = formAction(workspace.html,"Sign out");
    const logout = await post(role === "admin" ? "/takeoveradmin/" : "/pilot/",signOut,{},cookie);
    assert.equal(logout.status,303); const after = await page("/pilot/",200,cookie);
    assert.match(after.html,/name="password"/); passed(`${role} session revoked on sign-out`);
  }
  console.log(`All ${checks} local HTTP checks passed.`);
} finally {
  if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(server.pid), "/T", "/F"], { stdio: "ignore" });
  else try { process.kill(-server.pid,"SIGTERM"); } catch {}
}
