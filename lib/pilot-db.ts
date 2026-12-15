import "server-only";

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

export type Role = "admin" | "learner" | "tutor";

export const reportCategories = ["Conduct or safety", "No-show", "Lesson quality", "Payment", "Other"];
export const reportStates = ["Open", "In review", "Resolved"];

export type Booking = {
  id: string;
  topic: string;
  status: string;
  price: number;
  payment: string;
  captured: number;
  reference: string | null;
};

export type Report = {
  id: number;
  booking_id: string;
  author: Role;
  category: string;
  details: string;
  status: string;
  created_at: string;
};

export type Review = {
  id: number;
  booking_id: string;
  stars: number;
  details: string;
  hidden: number;
};

export type Flag = {
  id: string;
  booking_id: string;
  reason: string;
  note: string | null;
};

export type Activity = {
  id: number;
  actor: string;
  event: string;
  subject: string;
  detail: string;
  created_at: string;
};

let database: DatabaseSync | undefined;

export function pilotDb() {
  if (database) return database;

  const folder = join(process.cwd(), ".pilot-data");
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(folder, "skill-swapper.sqlite"));
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      role TEXT NOT NULL CHECK(role IN ('admin','learner','tutor')),
      expires_at INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS failed_signins (
      role TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL,
      since INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      topic TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('Awaiting payment','Confirmed','Completed')),
      price INTEGER NOT NULL CHECK(price > 0),
      payment TEXT NOT NULL CHECK(payment IN ('Awaiting','Captured','Failed')),
      captured INTEGER NOT NULL DEFAULT 0 CHECK(captured >= 0),
      reference TEXT UNIQUE
    ) STRICT;
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY,
      booking_id TEXT NOT NULL REFERENCES bookings(id),
      author TEXT NOT NULL CHECK(author IN ('learner','tutor')),
      category TEXT NOT NULL,
      details TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open' CHECK(status IN ('Open','In review','Resolved')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY,
      booking_id TEXT NOT NULL UNIQUE REFERENCES bookings(id),
      stars INTEGER NOT NULL CHECK(stars BETWEEN 1 AND 5),
      details TEXT NOT NULL,
      hidden INTEGER NOT NULL DEFAULT 0 CHECK(hidden IN (0,1))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS flag_notes (
      id TEXT PRIMARY KEY,
      note TEXT NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS activity (
      id INTEGER PRIMARY KEY,
      actor TEXT NOT NULL,
      event TEXT NOT NULL,
      subject TEXT NOT NULL,
      detail TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    ) STRICT;
    CREATE VIEW IF NOT EXISTS payment_flags AS
      SELECT 'amount-' || id AS id, id AS booking_id,
        printf('Expected PKR %d, recorded PKR %d.', price, captured) AS reason
      FROM bookings WHERE payment = 'Captured' AND price <> captured
      UNION ALL
      SELECT 'missing-' || id, id, 'Confirmed booking has no captured payment.'
      FROM bookings WHERE status = 'Confirmed' AND payment <> 'Captured';
  `);
  transaction(db, () => {
    const seeded = db.prepare("SELECT 1 FROM bookings LIMIT 1").get();
    if (seeded) return;
    db.exec(`
      INSERT INTO bookings (id,topic,status,price,payment,captured,reference) VALUES
        ('SS-101','Python loops','Awaiting payment',300,'Awaiting',0,NULL),
        ('SS-102','Quadratic equations','Completed',250,'Captured',250,'DEMO-102'),
        ('SS-103','English conversation','Confirmed',350,'Captured',300,'DEMO-103'),
        ('SS-104','Introduction to chemistry','Confirmed',200,'Awaiting',0,NULL),
        ('SS-105','Essay structure','Completed',250,'Captured',250,'DEMO-105');
      INSERT INTO reports (booking_id,author,category,details) VALUES
        ('SS-103','tutor','Payment','The amount shown in the booking differs from the simulated payment.'),
        ('SS-105','learner','Lesson quality','I would like the team to review whether the lesson matched the topic.');
      INSERT INTO reviews (booking_id,stars,details) VALUES
        ('SS-105',4,'The example outline helped me plan my essay.');
      INSERT INTO activity (actor,event,subject,detail) VALUES
        ('system','Demo data created','Local pilot','Sample bookings, reports and reviews are ready.');
    `);
  });
  database = db;
  return db;
}

export function transaction<T>(db: DatabaseSync, operation: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = operation();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function logActivity(
  db: DatabaseSync,
  actor: Role | "system",
  event: string,
  subject: string,
  detail = "",
) {
  db.prepare("INSERT INTO activity (actor,event,subject,detail) VALUES (?,?,?,?)")
    .run(actor, event, subject, detail);
}
