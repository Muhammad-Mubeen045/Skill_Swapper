"use client";
import Link from "next/link";
import { useState } from "react";
import { lessons, lessonPath } from "@/lib/pip/lessons";
import { SubjectMark } from "../SubjectMark";
import s from "./lab.module.css";

const skills = [
  ["Mathematics", "Rent calculator"],
  ["Programming", "Receipt loop"],
  ["English", "Pickup sign"],
  ["Science", "Delivery clock"],
  ["Business", "Daily profit"],
  ["Design", "Menu spacing"],
] as const;
export function Cafe({ done }: { done: string[] }) {
  const [price, setPrice] = useState(85);
  const [cups, setCups] = useState(3);
  const [speed, setSpeed] = useState(6);
  const [orders, setOrders] = useState(10);
  const [gap, setGap] = useState(4);
  const [index, setIndex] = useState(0);
  const available = skills.map(([subject]) =>
    lessons.some((l) => l.subject === subject && done.includes(l.id)),
  );
  const [subject, title] = skills[index];
  const next = lessons.find((l) => l.subject === subject)!;
  const margin = price - 55;
  const even = Math.ceil(900 / margin);
  return (
    <section className={s.panel} id="toolkit">
      <span className={s.kicker}>
        Pip’s toolkit · {available.filter(Boolean).length}/{skills.length}{" "}
        unlocked
      </span>
      <h2>Can you make the café work?</h2>
      <p>
        Teach Pip one topic in a subject to unlock its tool. Change the order
        and watch the same numbers travel between subjects.
      </p>
      <div className={s.two}>
        {skills.map(([name, label], i) => (
          <button
            key={name}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            <SubjectMark subject={name} />
            <span>
              {label}
              <small>{available[i] ? "Ready" : name + " lesson needed"}</small>
            </span>
          </button>
        ))}
      </div>
      <div className={s.order}>
        <label>
          Chai price · Rs. {price}
          <input
            type="range"
            min={60}
            max={120}
            step={5}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
          />
        </label>
        <label>
          Cups per order · {cups}
          <input
            type="range"
            min={1}
            max={8}
            value={cups}
            onChange={(e) => setCups(Number(e.target.value))}
          />
        </label>
      </div>
      <div className={s.receipt}>
        <div className={s.between}>
          <b>CHAI &amp; CO.</b>
          <span>Rs. {price * cups}</span>
        </div>
        <div className={s.cups} aria-hidden="true">
          {Array.from({ length: cups }, (_, i) => (
            <svg
              viewBox="0 0 40 46"
              width="36"
              key={i}
              fill="#fff"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
            >
              <path
                d="M27 18h5c8 0 6 13-4 13M4 15h24v14a12 11 0 0 1-24 0Z"
                fill={i % 2 ? "#bdec74" : "#ffbc8f"}
              />
              <path d="M9 10c5-4-2-4 3-8m7 8c5-4-2-4 3-8M3 41h26" fill="none" />
            </svg>
          ))}
        </div>
        <h3>{title}</h3>
        {!available[index] ? (
          <>
            <p>
              Pip needs your help with {subject.toLowerCase()}. Complete a
              lesson, then return here to use the tool.
            </p>
            <Link className={s.text} href={lessonPath(next)}>
              Teach Pip · {next.title} →
            </Link>
          </>
        ) : index === 0 ? (
          <>
            <p>
              Each cup leaves Rs. {margin} after the Rs. 55 cost. This order
              contributes Rs. {margin * cups} toward rent.
            </p>
            <progress
              aria-label="One order toward rent"
              value={Math.min(900, margin * cups)}
              max={900}
            />
            <b>
              Rs. 900 ÷ {margin} → {even} cups to cover rent.
            </b>
            <p>
              That’s {Math.ceil(even / cups)} whole orders. Try a price that
              covers rent in 20 cups or fewer.
            </p>
          </>
        ) : index === 1 ? (
          <>
            <code>
              {"total = 0\nfor cup in range(1, " +
                (cups + 1) +
                "):\n    total += " +
                price +
                "\n    print(cup, total)"}
            </code>
            <p>
              Running total ·{" "}
              {Array.from({ length: cups }, (_, i) => price * (i + 1)).join(
                " → ",
              )}
            </p>
            <p>
              The loop stops before {cups + 1}, so it charges for exactly {cups}{" "}
              {cups === 1 ? "cup" : "cups"}.
            </p>
          </>
        ) : index === 2 ? (
          <>
            <h2>“{cups === 1 ? "One cup is" : cups + " cups are"} ready!”</h2>
            <p>
              “Your order of {cups} {cups === 1 ? "cup" : "cups"} is ready.”
            </p>
            <p>
              Switch the quantity between one and two. Which verb stays the
              same? The second sign describes one order, however many cups it
              holds.
            </p>
          </>
        ) : subject === "Business" ? (
          <>
            <label>
              Orders per day · {orders}
              <input
                type="range"
                min={1}
                max={180}
                value={orders}
                onChange={(e) => setOrders(Number(e.target.value))}
              />
            </label>
            <p>
              After ingredients, {orders * cups} cups contribute Rs.{" "}
              {margin * orders * cups}. Daily rent costs Rs. 900.
            </p>
            <b>
              {margin * orders * cups === 900
                ? "Break-even"
                : (margin * orders * cups > 900 ? "Profit" : "Loss") +
                  " · Rs. " +
                  Math.abs(margin * orders * cups - 900)}
            </b>
          </>
        ) : subject === "Design" ? (
          <>
            <label>
              Gap before each price · {gap} px
              <input
                type="range"
                min={1}
                max={23}
                value={gap}
                onChange={(e) => setGap(Number(e.target.value))}
              />
            </label>
            <div style={{ display: "grid", lineHeight: 1.25 }}>
              <strong>Single chai</strong>
              <span style={{ marginTop: gap }}>Rs. {price}</span>
              <strong style={{ marginTop: 24 - gap }}>Order of {cups}</strong>
              <span style={{ marginTop: gap }}>Rs. {price * cups}</span>
            </div>
            <p>
              {gap < 12
                ? "Prices sit closer to their own labels."
                : gap === 12
                  ? "Equal gaps make the groups ambiguous."
                  : "The first price is closer to the second label. Try reducing the gap."}
            </p>
          </>
        ) : (
          <>
            <label>
              Delivery speed · {speed} km/h
              <input
                type="range"
                min={3}
                max={12}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
              />
            </label>
            <p>
              The library is 2 km away. At a steady {speed} km/h the trip takes
              about {Math.round(120 / speed)} minutes. Add one minute per cup
              for preparation.
            </p>
            <b>
              Ready at the library in about {cups + Math.round(120 / speed)}{" "}
              minutes.
            </b>
          </>
        )}
      </div>
    </section>
  );
}
