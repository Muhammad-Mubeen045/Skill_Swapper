import { useEffect, useRef, useState } from "react";
import type { Lesson } from "@/lib/pip/lessons";
import s from "./LessonRoom.module.css";

function Pizza({ n }: { n: number }) {
  const angle = 360 / n;
  const end = (angle * Math.PI) / 180;
  return (
    <div>
      <svg viewBox="-55 -55 110 110" width="112" aria-hidden="true">
        <circle r="51" fill="#efb66e" stroke="#583b2f" strokeWidth="2" />
        <circle r="45" fill="#ffe6a2" stroke="#ce633e" strokeWidth="3" />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={"rotate(" + (i * 45 + 22.5) + ")"}>
            <circle cx="0" cy="-33" r="6.8" fill="#d95236" />
            <path
              d="m-2-18 4-2"
              stroke="#458657"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        ))}
        <path
          d={
            "M0 0V-51A51 51 0 0 1 " +
            (51 * Math.sin(end)).toFixed(3) +
            " " +
            (-51 * Math.cos(end)).toFixed(3) +
            "Z"
          }
          fill="#ffb800"
          fillOpacity=".48"
          stroke="#142138"
          strokeWidth="2.8"
        />
        {Array.from({ length: n }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + angle * i + ")"}
            d="M0 0V-51"
            stroke="#392826"
            strokeWidth="1.4"
          />
        ))}
      </svg>
      <span>1/{n}</span>
    </div>
  );
}

function Listen({ frequency, louder }: { frequency: number; louder: boolean }) {
  const current = useRef<AudioContext | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    return () => {
      void current.current?.close();
      current.current = null;
    };
  }, [frequency, louder]);

  async function compare() {
    let context: AudioContext | undefined;
    try {
      if (current.current) return;
      context = new AudioContext();
      current.current = context;
      await context.resume();
      if (current.current !== context) return;
      const start = context.currentTime;
      // A short fade on both ends avoids clicks. Only play on explicit request.
      for (const [index, hz] of [220, frequency].entries()) {
        const tone = context.createOscillator();
        const volume = context.createGain();
        const at = start + index * 0.62;
        tone.frequency.value = hz;
        const peak = index === 1 && louder ? 0.08 : 0.04;
        volume.gain.setValueAtTime(0, at);
        volume.gain.linearRampToValueAtTime(peak, at + 0.025);
        volume.gain.setValueAtTime(peak, at + 0.4);
        volume.gain.linearRampToValueAtTime(0, at + 0.45);
        tone.connect(volume).connect(context.destination);
        if (index === 1)
          tone.onended = () => {
            if (current.current === context) {
              void current.current?.close();
              current.current = null;
            }
          };
        tone.start(at);
        tone.stop(at + 0.46);
      }
    } catch {
      if (context && current.current === context) {
        void context.close();
        current.current = null;
      }
      setUnavailable(true);
    }
  }
  return unavailable ? (
    <small>Audio unavailable. Compare the cycles on the graph.</small>
  ) : (
    <button className={s.listen} type="button" onClick={compare}>
      Hear the original and your wave
    </button>
  );
}

function Wave({ choice }: { choice: number }) {
  const cycles = [2, 4, 1][choice] ?? 2;
  const amplitude = choice === 0 ? 38 : 19;
  const points = Array.from(
    { length: 241 },
    (_, i) =>
      i +
      "," +
      (45 - amplitude * Math.sin((i * Math.PI * cycles) / 120)).toFixed(2),
  ).join(" ");
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 240 90" width="240">
        <path
          d="M0 45h240M0 26h240M0 64h240"
          stroke="#b5b9ca"
          strokeDasharray="3 3"
        />
        <polyline
          points={points}
          stroke="#4143a2"
          strokeWidth="3"
          fill="none"
        />
      </svg>
      {cycles * 110} Hz · {cycles} {cycles === 1 ? "cycle" : "cycles"} in the
      same time
      {choice >= 0 && <Listen frequency={cycles * 110} louder={choice === 0} />}
    </>
  );
}

export function Experiment({
  lesson,
  choice,
}: {
  lesson: Lesson;
  choice: number;
}) {
  const label = lesson.choices[choice];
  switch (lesson.id) {
    case "breakeven": {
      const cups = [11, 30, 45][choice];
      return (
        <>
          <div>Rs. 85 − Rs. 55 per cup</div>
          <progress
            aria-label="Rent covered"
            max={900}
            value={Math.min(900, (cups ?? 0) * 30)}
          />
          <div>
            {cups ? (
              <>
                {cups} cups · <mark>Rs. {cups * 30}</mark>
              </>
            ) : (
              "Rent target · Rs. 900"
            )}
          </div>
        </>
      );
    }
    case "proximity": {
      const inside = [10, 20, 2][choice] ?? 10;
      return (
        <div
          style={{
            display: "grid",
            lineHeight: 1.15,
            fontSize: "1rem",
            textAlign: "left",
            paddingInline: "1rem",
            borderLeft: "3px solid #1b6551",
          }}
        >
          <strong>Masala chai</strong>
          <span style={{ marginTop: inside }}>Rs. 85</span>
          <strong style={{ marginTop: 22 - inside }}>Kashmiri chai</strong>
          <span style={{ marginTop: inside }}>Rs. 120</span>
        </div>
      );
    }
    case "pizza":
      return (
        <div className={s.pizzas}>
          <Pizza n={8} />
          <b>→</b>
          <Pizza n={[2, 4, 8][choice] ?? 8} />
        </div>
      );
    case "loops": {
      const stop = [3, 4, 5][choice] ?? 4;
      return (
        <>
          <code>
            for i in range(1, <mark>{stop}</mark>){"\n    "}print(i)
          </code>
          <div className={s.output}>
            Output{" "}
            {Array.from({ length: stop - 1 }, (_, i) => (
              <b key={i}>{i + 1}</b>
            ))}
          </div>
        </>
      );
    }
    case "verbs":
      return (
        <div>
          The box{" "}
          <span className={choice === 0 ? s.fade : undefined}>of pencils</span>{" "}
          <mark>{label ?? "are"}</mark> blue.
        </div>
      );
    case "speed": {
      const hours = choice + 1 || 1;
      return (
        <>
          <div className={s.track}>
            {Array.from({ length: hours }, (_, i) => (
              <span key={i}>{12 / hours} km</span>
            ))}
          </div>
          <div>
            12 km ÷ {hours} h = <mark>{12 / hours} km/h</mark>
          </div>
        </>
      );
    }
    case "partials":
      return (
        <>
          <div>f = x² + 3xy + y²</div>
          <div>
            {["∂f/∂y = 3x + 2y", "∂f/∂x = 2x + 3y", "No variable can move."][
              choice
            ] ?? "Which variable can move?"}
          </div>
        </>
      );
    case "references":
      return (
        <>
          <code>
            int a = 3;{"\n"}
            <mark>{label ?? lesson.choices[0]}</mark>
            {"\n"}b = 9;
          </code>
          <div className={s.output}>
            {choice === 1 ? (
              <b>a, b → 9</b>
            ) : (
              <>
                <b>a → 3</b>
                <b>b → 9</b>
              </>
            )}
          </div>
        </>
      );
    case "apostrophes":
      return (
        <div>
          This is the <mark>{label ?? "players"}</mark> bat.
        </div>
      );
    case "waves":
      return <Wave choice={choice} />;
  }
}
