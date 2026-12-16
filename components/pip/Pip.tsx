import styles from "./Pip.module.css";

type Mood = "curious" | "thinking" | "happy";

export function Pip({
  mood = "curious",
  portrait = false,
}: {
  mood?: Mood;
  portrait?: boolean;
}) {
  return (
    <svg
      className={styles.pip}
      viewBox={portrait ? "140 46 320 291" : "0 0 600 490"}
      fill="none"
      stroke="#172735"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {!portrait && (
        <>
          <path
            fill="#dbd7ff"
            stroke="none"
            d="M87 359C14 247 111 176 200 155C282 136 350 51 457 99C537 135 506 215 539 266C608 374 469 449 326 450S128 424 87 359Z"
          />
          <ellipse
            fill="#242345"
            opacity=".16"
            stroke="none"
            cx="310"
            cy="437"
            rx="205"
            ry="18"
          />
          <g className={styles.marks}>
            <path
              fill="#ffc353"
              d="M497 70q-2 31-37 35 33 7 36 38 8-33 38-36-31-7-37-37Z"
            />
            <path
              d="M535 53v23m-12-11h24M79 288v33m-16-17h33"
              strokeWidth="5"
            />
            <path
              d="m505 375 14-14m-4 29 23-1m-30 14 11 11M116 157l15 12m-31 8 21 7"
              strokeWidth="5"
            />
            <path
              stroke="#ee673f"
              strokeWidth="7"
              d="M402 62c12-32 53-18 35 4-7 7-19 6-20 19m-1 16v1"
            />
            <circle cx="556" cy="312" r="7" fill="#fffdf6" />
            <circle cx="232" cy="108" r="4" fill="#172735" />
            <path
              d="M94 211q3 21 24 26-23 2-26 26-4-22-25-26 23-6 27-26Z"
              fill="#fffdf6"
            />
          </g>
        </>
      )}
      <g className={styles.body}>
        <g className={styles.leaves}>
          <path d="M303 159Q305 116 330 93" strokeWidth="8" />
          <path fill="#63bf83" d="M313 121Q301 64 384 68q-2 66-71 53Z" />
          <path d="M313 121q16-21 45-35" />
          <path fill="#c2eb74" d="M311 123q-7-45-62-44 2 47 62 44Z" />
          <path d="M311 123q-16-16-38-24" />
        </g>
        <path
          d="M152 302C157 219 202 135 295 136C377 136 418 201 442 291C467 389 398 408 305 406C194 410 141 387 152 302Z"
          fill="#bdec74"
        />
        <path
          d="M174 354C265 400 447 380 417 228Q455 305 439 347Q411 412 284 401Q185 399 174 354Z"
          stroke="none"
          fill="#95d664"
        />
        <path
          d="M206 195q15-21 41-31m-51 47 2-3"
          stroke="#edffb9"
          strokeWidth="9"
        />
        <g
          transform={
            mood === "thinking" ? "rotate(6 292 257)" : "rotate(-6 292 257)"
          }
        >
          <g fill="#fffdf5" strokeWidth="8">
            <path d="m150 271 29-12m112 1q10-12 20 0m109 1 20 7" />
            <circle cx="231" cy="255" r="55" />
            <circle cx="364" cy="255" r="55" />
          </g>
          <g className={styles.eyes} fill="#172735" stroke="none">
            {mood === "happy" ? (
              <path
                d="M209 262q16-32 35 0m94 0q16-32 35 0"
                fill="none"
                stroke="#172735"
                strokeWidth="10"
              />
            ) : (
              [222, 355].map((x) => (
                <g key={x}>
                  <ellipse cx={x} cy="249" rx="14" ry="22" />
                  <circle cx={x - 4} cy="240" r="5" fill="white" />
                </g>
              ))
            )}
          </g>
          <path
            d={
              mood === "thinking"
                ? "M204 199l30-11M348 190l23 10"
                : "M202 190q8-10 22-10m120 3q15-3 24 6"
            }
            strokeWidth="6"
          />
          {mood === "thinking" ? (
            <path d="M287 300q12-9 24-2" strokeWidth="5" />
          ) : mood === "happy" ? (
            <path fill="#f88f72" d="M275 292h45q-21 50-45 0Z" />
          ) : (
            <path
              fill="#172735"
              d="M287 299q1-22 15-16 9 5 5 17-4 6-11 5-8 0-9-6Z"
            />
          )}
          <g fill="#ff9574" stroke="none">
            <ellipse cx="195" cy="312" rx="21" ry="10" />
            <ellipse cx="398" cy="312" rx="21" ry="10" />
          </g>
          <path
            strokeWidth="2.5"
            d="m188 308-4 7m14-7-4 7m205-7-4 7m14-7-4 7"
          />
        </g>
      </g>
      {!portrait && (
        <>
          <path
            d="m113 353 175 33 159-28-22 81-136 12-149-12Z"
            fill="#6264cb"
          />
          <path
            d="M117 342q83-15 172 30 81-44 154-24l-25 79q-62-12-128 13-80-21-144-11Z"
            fill="#fffaf0"
          />
          <path
            d="M124 322q100-3 165 50 63-48 144-45l-19 85q-63-5-124 28-70-34-143-30Z"
            fill="#fffef9"
          />
          <path d="m289 372 1 68m-144-14q73-5 142 16m4-1q57-23 125-18" />
          <path
            d="M189 362q33 3 73 23m-68-6q34 5 60 18m68-7q17-10 54-18m-52 32q21-10 34-12"
            strokeWidth="3"
            stroke="#bcc0da"
          />
          <path d="m176 413 10 38 11-12 17 9-13-32Z" fill="#ff8157" />
          <path
            d="M153 325c-18-10-44 8-43 28 2 29 54 37 63 14 4-9-3-13-6-14 16-7 7-22-2-20 3-9-3-13-12-8Z"
            fill="#bdec74"
          />
          <path
            d="M449 300c20-5 41 18 31 42s-29 36-63 23l4-38Z"
            fill="#91d35e"
          />
          <g className={styles.pencil}>
            <g transform="rotate(38 448 303)">
              <path
                d="M427 177q0-12 12-12h18q12 0 12 12v193l-21 49-21-49Z"
                fill="#ffc348"
              />
              <path
                d="M428 177q0-11 12-11h16q12 0 12 11v19h-40Z"
                fill="#ff8a79"
              />
              <path d="m455 213 1 155 11 3V213Z" stroke="none" fill="#f28c38" />
              <path d="M435 216v143" stroke="#fff3b3" strokeWidth="5" />
              <path d="M425 193h46v20h-46Z" fill="#b6bee5" />
              <path
                d="M427 370q7-10 14 0 7-10 14 0 7-10 14 0l-21 49Z"
                fill="#ffe1b2"
              />
              <path d="M440 401h16l-8 18Z" fill="#172735" />
            </g>
          </g>
          <path
            d="M445 355c-21-1-39-22-38-34q1-10 10-9-1-12 12-11 5-13 18-6 26 12 21 34"
            fill="#bdec74"
          />
          <path d="m417 312 5 9m7-20 5 10" />
          <path d="M67 445h54m328 0h77m13 0h9" strokeWidth="3" />
          <path
            d="m97 398 3 11 12 3-10 5-2 10-5-10-11-2 10-5Z"
            fill="#ffc348"
            strokeWidth="3"
          />
        </>
      )}
    </svg>
  );
}
