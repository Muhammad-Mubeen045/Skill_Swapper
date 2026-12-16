import { DatabaseSync } from "node:sqlite";
import { randomUUID, randomInt } from "node:crypto";
import type { Lesson } from "../pip/lessons";

export type Member = {
  id: string;
  role: "learner" | "tutor" | "admin";
  teacher: boolean;
  moderator: boolean;
};
export type Task = {
  op: string;
  topic?: string;
  id?: string;
  kind?: string;
  title?: string;
  prompt?: string;
  other?: string;
  answer?: string;
  detail?: string;
  part?: number;
  choice?: number;
  round?: number;
  steps?: number[];
};
type Work = {
  id: string;
  kind: string;
  topic: string;
  title: string;
  prompt: string;
  detail: string;
  part: number;
  alias: string;
  mine: number;
  opened: number;
};
type RecordRow = {
  topic: string;
  round: number;
  due: number;
  passed: number;
  tries: number;
};
type Classroom = {
  id: string;
  topic: string;
  phase: number;
  until: number;
  host: number;
  joined: number;
  seats: number;
  votes: number;
  score: number;
  choice: number | null;
};
type Impact = {
  id: string;
  kind: string;
  title: string;
  state: string;
  learners: number;
  solved: number;
  returned: number;
  remembered: number;
};
type Review = {
  id: string;
  kind: string;
  title: string;
  prompt: string;
  detail: string;
  topic: string;
  state: string;
  part: number;
  answer: string;
  other: string;
  flags: number;
};
type Log = { event: string; at: number; item: string };
const hour = 3600000;
export class RuleError extends Error {}
function check(
  valid: unknown,
  message = "This action isn’t available. Refresh and try again.",
): asserts valid {
  if (!valid) throw new RuleError(message);
}
function clean(value: unknown, min: number, max: number) {
  check(typeof value === "string", "Please fill in every field.");
  const text = value.trim().normalize("NFKC");
  check(
    text.length >= min && text.length <= max,
    "Check the length of each field.",
  );
  check(
    !/[@<>\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]|https?:|www\.|(?:\d[ .()+-]*){8}/iu.test(
      text,
    ),
    "Leave out links, contact details, angle brackets and control characters.",
  );
  return text;
}
export const groups = ["Finance", "Programming", "Design", "Writing"] as const;
export class LabStore {
  db: DatabaseSync;
  catalog: Lesson[];
  constructor(filename: string, catalog: Lesson[]) {
    this.catalog = catalog;
    this.db = new DatabaseSync(filename);
    this.db.exec(`
 PRAGMA busy_timeout=5000;
 PRAGMA foreign_keys=ON;
 PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS members(id TEXT PRIMARY KEY,alias TEXT UNIQUE NOT NULL,credits INTEGER NOT NULL DEFAULT 2 CHECK(credits>=0),window INTEGER DEFAULT 0,used INTEGER DEFAULT 0) STRICT;
 CREATE TABLE IF NOT EXISTS work(id TEXT PRIMARY KEY,owner TEXT NOT NULL REFERENCES members(id),kind TEXT NOT NULL,topic TEXT NOT NULL,title TEXT NOT NULL,prompt TEXT NOT NULL,answer TEXT NOT NULL,other TEXT NOT NULL,detail TEXT NOT NULL,part INTEGER NOT NULL,state TEXT NOT NULL DEFAULT 'pending',created INTEGER NOT NULL) STRICT;
 CREATE UNIQUE INDEX IF NOT EXISTS one_role ON work(part) WHERE kind='mission' AND state='published';
 CREATE TABLE IF NOT EXISTS reports(item TEXT REFERENCES work(id),viewer TEXT,PRIMARY KEY(item,viewer)) STRICT;
 CREATE TABLE IF NOT EXISTS attempts(item TEXT REFERENCES work(id),viewer TEXT,flip INTEGER NOT NULL CHECK(flip IN(0,1)),first INTEGER,solved INTEGER DEFAULT 0,paid INTEGER NOT NULL,PRIMARY KEY(item,viewer)) STRICT;
 CREATE TABLE IF NOT EXISTS audit(event TEXT,at INTEGER,item TEXT,actor TEXT) STRICT;
 CREATE TABLE IF NOT EXISTS followups(viewer TEXT,topic TEXT,item TEXT REFERENCES work(id),started INTEGER,first INTEGER,PRIMARY KEY(viewer,topic)) STRICT;
 CREATE INDEX IF NOT EXISTS followups_item ON followups(item);
 CREATE TABLE IF NOT EXISTS progress(owner TEXT,topic TEXT,round INTEGER,due INTEGER,tries INTEGER DEFAULT 0,passed INTEGER DEFAULT 0,PRIMARY KEY(owner,topic)) STRICT;
 CREATE TABLE IF NOT EXISTS needs(owner TEXT,topic TEXT,created INTEGER,PRIMARY KEY(owner,topic)) STRICT;
 CREATE TABLE IF NOT EXISTS rooms(id TEXT PRIMARY KEY,owner TEXT,topic TEXT,phase INTEGER DEFAULT 0,until INTEGER) STRICT;
 CREATE TABLE IF NOT EXISTS seats(room TEXT REFERENCES rooms(id),owner TEXT,PRIMARY KEY(room,owner)) STRICT;
 CREATE TABLE IF NOT EXISTS votes(room TEXT,owner TEXT,phase INTEGER,choice INTEGER,correct INTEGER,PRIMARY KEY(room,owner,phase),FOREIGN KEY(room,owner) REFERENCES seats(room,owner)) STRICT;
 CREATE INDEX IF NOT EXISTS work_owner ON work(owner,created);
 CREATE INDEX IF NOT EXISTS work_state ON work(state,created);
 CREATE INDEX IF NOT EXISTS rooms_time ON rooms(until);
 CREATE INDEX IF NOT EXISTS needs_time ON needs(created);
 `);
  }
  one(sql: string, ...args: (string | number)[]) {
    return this.db.prepare(sql).get(...args);
  }
  run(sql: string, ...args: (string | number)[]) {
    return this.db.prepare(sql).run(...args);
  }
  list<T>(sql: string, ...args: (string | number)[]) {
    return this.db
      .prepare(sql)
      .all(...args)
      .map((row) => ({ ...row })) as T[];
  }
  act(member: Member, task: Task, now = Date.now()) {
    const db = this.db;
    const id = member.id;
    this.run(
      "INSERT OR IGNORE INTO members(id,alias) VALUES (?,?)",
      id,
      "Pip " + randomUUID().slice(0, 8),
    );
    const budget = this.run(
      "UPDATE members SET used=CASE WHEN window<=? THEN 1 ELSE used+1 END,window=CASE WHEN window<=? THEN ? ELSE window END WHERE id=? AND (used<60 OR window<=?)",
      now,
      now,
      now + 60000,
      id,
      now,
    );
    check(budget.changes, "Take a short break and try again in a minute.");
    // Failed rule checks also consume a request. Business changes still commit together.
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = this.change(member, task, now);
      db.exec("COMMIT");
      return result;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
  change(member: Member, t: Task, now: number) {
    const user = member.id;
    const topic = this.catalog.find((l) => l.id === t.topic);
    const id = typeof t.id === "string" && t.id.length <= 40 ? t.id : "";
    const audit = (event: string, item: string) =>
      this.run("INSERT INTO audit VALUES(?,?,?,?)", event, now, item, user);
    const ok = (message: string) => ({ message });
    switch (t.op) {
      case "finish": {
        check(
          topic &&
            typeof t.round === "number" &&
            Number.isInteger(t.round) &&
            topic.tests[t.round] &&
            Array.isArray(t.steps) &&
            t.steps.length === 3,
        );
        check(
          t.steps[0] === topic.correct &&
            t.steps[1] === topic.reason &&
            t.steps[2] === topic.tests[t.round].correct,
        );
        this.run(
          "INSERT OR IGNORE INTO progress(owner,topic,round,due) VALUES(?,?,?,?)",
          user,
          topic.id,
          (t.round + 1) % topic.tests.length,
          now + 48 * hour,
        );
        return ok("Practice saved to your passport.");
      }
      case "recall": {
        check(topic);
        const mark = this.one(
          "SELECT * FROM progress WHERE owner=? AND topic=?",
          user,
          topic.id,
        );
        check(
          mark && Number(mark.due) <= now && !mark.passed,
          "This return challenge isn’t due.",
        );
        const test = topic.tests[Number(mark.round)];
        check(
          typeof t.choice === "number" &&
            Number.isInteger(t.choice) &&
            test.answers[t.choice],
        );
        const correct = t.choice === test.correct;
        if (!mark.tries)
          this.run(
            "UPDATE followups SET first=? WHERE viewer=? AND topic=? AND first IS NULL",
            +correct,
            user,
            topic.id,
          );
        this.run(
          "UPDATE progress SET tries=tries+1,passed=?,round=?,due=? WHERE owner=? AND topic=?",
          +correct,
          (Number(mark.round) + 1) % topic.tests.length,
          now + hour,
          user,
          topic.id,
        );
        return ok(
          (correct ? "Remembered! " : "Revisit this in an hour. ") +
            test.explain,
        );
      }
      case "need":
      case "withdraw": {
        check(topic);
        if (t.op === "need")
          this.run(
            "INSERT OR REPLACE INTO needs VALUES(?,?,?)",
            user,
            topic.id,
            now,
          );
        else
          this.run(
            "DELETE FROM needs WHERE owner=? AND topic=?",
            user,
            topic.id,
          );
        return ok(
          t.op === "need"
            ? "Added to this week’s topic requests."
            : "Request withdrawn.",
        );
      }
      case "submit": {
        check(
          t.kind === "mistake" || t.kind === "mission" || t.kind === "lesson",
        );
        const mission = t.kind === "mission";
        check(
          t.kind !== "lesson" || member.teacher,
          "Teacher approval is required to publish lessons.",
        );
        check(
          mission
            ? typeof t.part === "number" &&
                Number.isInteger(t.part) &&
                groups[t.part]
            : topic,
        );
        check(
          Number(
            this.one(
              "SELECT count(*) n FROM work WHERE owner=? AND created>?",
              user,
              now - 24 * hour,
            )?.n,
          ) < 8,
          "You can submit eight pieces per day.",
        );
        const title = clean(t.title, 4, 64),
          prompt = clean(t.prompt, 10, 260),
          detail = clean(t.detail, 15, 600);
        const answer = mission ? "" : clean(t.answer, 1, 95),
          other = mission ? "" : clean(t.other, 1, 95);
        check(
          mission || answer.toLowerCase() !== other.toLowerCase(),
          "Give two different answers.",
        );
        check(
          !this.one(
            "SELECT 1 FROM work WHERE owner=? AND prompt=? AND state!='declined'",
            user,
            prompt,
          ),
          "You already submitted this one.",
        );
        if (mission)
          check(
            !this.one(
              "SELECT 1 FROM work WHERE kind='mission' AND part=? AND state='published'",
              t.part!,
            ),
            "This role is already complete.",
          );
        const item = randomUUID();
        this.run(
          "INSERT INTO work(id,owner,kind,topic,title,prompt,answer,other,detail,part,created) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
          item,
          user,
          t.kind,
          mission ? "cafe" : topic!.id,
          title,
          prompt,
          answer,
          other,
          detail,
          mission ? t.part! : -1,
          now,
        );
        audit("Submitted " + t.kind, item);
        return ok("Sent for review. Track it in your passport.");
      }
      case "report": {
        check(
          this.one(
            "SELECT 1 FROM work WHERE id=? AND owner!=? AND state='published'",
            id,
            user,
          ),
        );
        check(
          this.run("INSERT OR IGNORE INTO reports VALUES(?,?)", id, user)
            .changes,
          "Already reported.",
        );
        audit("Flagged for review", id);
        return ok("Hidden for you and sent to a reviewer.");
      }
      case "publish":
      case "decline":
      case "hide":
      case "dismiss": {
        check(member.moderator);
        const w = this.one("SELECT * FROM work WHERE id=?", id);
        check(w && w.owner !== user, "Another reviewer is required.");
        if (t.op === "dismiss") {
          check(
            w.state === "published" &&
              this.run("DELETE FROM reports WHERE item=?", id).changes,
          );
        } else if (t.op === "hide") {
          check(w.state === "published");
          this.run("UPDATE work SET state='hidden' WHERE id=?", id);
        } else {
          check(
            w.state === "pending",
            "This submission has already been reviewed.",
          );
          if (t.op === "publish" && w.kind === "mission")
            check(
              !this.one(
                "SELECT 1 FROM work WHERE kind='mission' AND part=? AND state='published'",
                Number(w.part),
              ),
              "A contribution for this role has already been approved.",
            );
          this.run(
            "UPDATE work SET state=? WHERE id=?",
            t.op === "publish" ? "published" : "declined",
            id,
          );
          if (t.op === "publish")
            this.run(
              "UPDATE members SET credits=credits+1 WHERE id=?",
              String(w.owner),
            );
        }
        audit(t.op, id);
        return ok("Decision recorded.");
      }
      case "open":
      case "solve": {
        const w = this.one(
          "SELECT * FROM work WHERE id=? AND state='published' AND kind!='mission' AND owner!=? AND NOT EXISTS(SELECT 1 FROM reports WHERE item=? AND viewer=?)",
          id,
          user,
          id,
          user,
        );
        check(w);
        let attempt = this.one(
          "SELECT * FROM attempts WHERE item=? AND viewer=?",
          id,
          user,
        );
        if (!attempt) {
          check(t.op === "open", "Open this challenge first.");
          const cost = w.kind === "lesson" ? 1 : 0;
          if (cost) {
            check(
              this.run(
                "UPDATE members SET credits=credits-1 WHERE id=? AND credits>=1",
                user,
              ).changes,
              "Earn a credit by sharing approved work first.",
            );
            this.run(
              "UPDATE members SET credits=credits+1 WHERE id=?",
              String(w.owner),
            );
            audit("Transferred 1 lesson credit", id);
          }
          this.run(
            "INSERT INTO attempts(item,viewer,flip,paid) VALUES(?,?,?,?)",
            id,
            user,
            randomInt(2),
            cost,
          );
          attempt = this.one(
            "SELECT * FROM attempts WHERE item=? AND viewer=?",
            id,
            user,
          );
        }
        check(attempt);
        if (t.op === "solve") {
          check(t.choice === 0 || t.choice === 1);
          const correct = Number(t.choice === attempt.flip);
          this.run(
            "UPDATE attempts SET first=coalesce(first,?),solved=max(solved,?) WHERE item=? AND viewer=?",
            correct,
            correct,
            id,
            user,
          );
          // Attribute the first delayed answer to just one lesson, solved before practice.
          if (
            correct &&
            !attempt.solved &&
            w.kind === "lesson" &&
            member.role === "learner"
          ) {
            this.run(
              `INSERT OR IGNORE INTO followups(viewer,topic,item,started)
        SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM progress WHERE owner=? AND topic=?)`,
              user,
              String(w.topic),
              id,
              now,
              user,
              String(w.topic),
            );
          }
          if (correct || attempt.solved)
            return { message: "You got it.", explanation: String(w.detail) };
        }
        const options = [String(w.answer), String(w.other)];
        if (attempt.flip) options.reverse();
        return {
          message:
            t.op === "open"
              ? "Pick an answer."
              : "Try the other answer and check your reasoning.",
          options,
        };
      }
      case "host": {
        check(member.teacher && topic);
        check(
          Number(
            this.one(
              "SELECT count(*) n FROM rooms WHERE owner=? AND until>?",
              user,
              now - hour / 2,
            )?.n,
          ) < 8,
          "You can start eight rooms per hour.",
        );
        check(
          !this.one(
            "SELECT 1 FROM rooms WHERE owner=? AND until>? AND phase<3",
            user,
            now,
          ),
          "You already have an open room.",
        );
        const room = randomUUID();
        this.run(
          "INSERT INTO rooms(id,owner,topic,until) VALUES(?,?,?,?)",
          room,
          user,
          topic.id,
          now + hour / 2,
        );
        audit("Opened practice room", room);
        return ok("Room open for 30 minutes.");
      }
      case "join":
      case "vote":
      case "advance":
      case "end": {
        const room = this.one(
          "SELECT * FROM rooms WHERE id=? AND phase<3 AND until>?",
          id,
          now,
        );
        check(room, "This room has closed.");
        const phase = Number(room.phase);
        if (t.op === "advance" || t.op === "end") {
          check(member.teacher && room.owner === user && phase === t.part);
          this.run(
            "UPDATE rooms SET phase=? WHERE id=?",
            t.op === "end" ? 3 : phase + 1,
            id,
          );
          return ok(
            t.op === "end" || phase === 2
              ? "Room complete."
              : "Next question is live.",
          );
        }
        check(room.owner !== user);
        if (t.op === "join") {
          check(
            Number(
              this.one("SELECT count(*) n FROM seats WHERE room=?", id)?.n,
            ) < 12,
            "Room full.",
          );
          this.run("INSERT OR IGNORE INTO seats VALUES(?,?)", id, user);
          return ok("You're in. Choose an answer when ready.");
        }
        const question = this.catalog.find((l) => l.id === room.topic)?.tests[
          phase
        ];
        check(
          question &&
            t.part === phase &&
            typeof t.choice === "number" &&
            Number.isInteger(t.choice) &&
            question.answers[t.choice] &&
            this.one("SELECT 1 FROM seats WHERE room=? AND owner=?", id, user),
        );
        check(
          this.run(
            "INSERT OR IGNORE INTO votes VALUES(?,?,?,?,?)",
            id,
            user,
            phase,
            t.choice,
            Number(t.choice === question.correct),
          ).changes,
        );
        return ok(question.explain);
      }
      default:
        throw new RuleError("Unknown action.");
    }
  }
  snapshot(member: Member | null, demo = false, now = Date.now()) {
    const user = member?.id ?? "";
    // Only send public fields, counts and the viewer’s own records to the browser.
    const work = this.list<Work>(
      `SELECT w.id,w.kind,w.topic,w.title,w.prompt,w.part,m.alias,
   CASE WHEN w.kind IN ('lesson','mission') OR a.solved=1 THEN w.detail ELSE '' END AS detail,
   w.owner=? AS mine, a.viewer IS NOT NULL AS opened
   FROM work w JOIN members m ON m.id=w.owner LEFT JOIN attempts a ON a.item=w.id AND a.viewer=?
   WHERE w.state='published' AND NOT EXISTS(SELECT 1 FROM reports WHERE viewer=? AND item=w.id)
   ORDER BY w.kind='mission' DESC,w.created DESC LIMIT 120`,
      user,
      user,
      user,
    );
    const privateWork = this.list<Impact>(
      `SELECT w.id,w.kind,w.title,w.state,count(a.viewer) learners,coalesce(sum(a.first),0) solved,
 count(f.first) returned,coalesce(sum(f.first),0) remembered
 FROM work w LEFT JOIN attempts a ON w.id=a.item
 LEFT JOIN followups f ON f.item=w.id AND f.viewer=a.viewer
 WHERE w.owner=? GROUP BY w.id ORDER BY w.created DESC LIMIT 60`,
      user,
    ).map((row) => ({
      ...row,
      // Withhold outcome counts for small groups. Demo identities are synthetic.
      solved: demo || row.learners >= 3 ? row.solved : -1,
      returned: demo || row.returned >= 3 ? row.returned : -1,
      remembered: demo || row.returned >= 3 ? row.remembered : -1,
    }));
    return {
      account: member
        ? {
            role: member.role,
            teacher: member.teacher,
            moderator: member.moderator,
            credits: Number(
              this.one("SELECT credits FROM members WHERE id=?", user)
                ?.credits ?? 2,
            ),
          }
        : null,
      demo,
      work,
      privateWork,
      progress: this.list<RecordRow>(
        "SELECT topic,round,due,tries,passed FROM progress WHERE owner=?",
        user,
      ),
      wants: this.list<{ topic: string }>(
        "SELECT topic FROM needs WHERE owner=? AND created>?",
        user,
        now - 168 * hour,
      ).map((x) => x.topic),
      demand: member?.teacher
        ? this.list<{ topic: string; n: number }>(
            "SELECT topic,count(*) n FROM needs WHERE created>? GROUP BY topic HAVING count(*)>=? ORDER BY n DESC",
            now - 168 * hour,
            demo ? 1 : 3,
          )
        : [],
      rooms: this.list<Classroom>(
        `SELECT r.id,r.topic,r.phase,r.until,r.owner=? host,EXISTS(SELECT 1 FROM seats WHERE room=r.id AND owner=?) joined,
   (SELECT count(*) FROM seats WHERE room=r.id) seats,
   (SELECT count(*) FROM votes WHERE room=r.id AND phase=r.phase) votes,
   (SELECT count(*) FROM votes WHERE room=r.id AND phase=r.phase AND correct=1) score,
   (SELECT choice FROM votes WHERE room=r.id AND phase=r.phase AND owner=?) choice FROM rooms r
   WHERE r.phase<3 AND r.until>? ORDER BY r.until DESC LIMIT 40`,
        user,
        user,
        user,
        now,
      ).map((row) => ({ ...row, score: row.host ? row.score : 0 })),
      queue: member?.moderator
        ? this.list<Review>(
            `SELECT w.id,w.kind,w.title,w.prompt,w.detail,w.answer,w.other,w.topic,w.state,w.part,
   (SELECT count(*) FROM reports WHERE item=w.id) flags FROM work w
   WHERE w.owner!=? AND w.state IN ('published','pending') ORDER BY flags DESC,w.state,w.created DESC LIMIT 100`,
            user,
          )
        : [],
      events: member?.moderator
        ? this.list<Log>(
            "SELECT event,at,item FROM audit ORDER BY rowid DESC LIMIT 25",
          )
        : [],
    };
  }
}
export type Snapshot = ReturnType<LabStore["snapshot"]>;
