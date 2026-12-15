"use client";

import { useState } from "react";

const sessions = [
  { minutes: 15, amount: 150 },
  { minutes: 30, amount: 250 },
  { minutes: 60, amount: 450 },
];

const monthlySessions = [50, 100, 300, 500];
const commissionPercent = 15;
const formatAmount = new Intl.NumberFormat("en-PK", {
  maximumFractionDigits: 2,
});

export function PricingLab() {
  const [selected, setSelected] = useState(1);
  const session = sessions[selected];
  const commission = (session.amount * commissionPercent) / 100;

  return (
    <section className="pricing-section" id="pricing">
      <div className="shell pricing-grid">
        <div className="pricing-copy">
          <p className="eyebrow">
            <span className="eyebrow-line" /> Clear from the start
          </p>
          <h2>
            See the numbers
            <br />
            <em>before you book.</em>
          </h2>
          <p>
            Tutors set their rates. These sample amounts show how lesson pricing
            and the proposed platform commission could work.
          </p>
          <div
            className="duration-tabs"
            role="group"
            aria-label="Example lesson length"
          >
            {sessions.map((option, index) => (
              <button
                key={option.minutes}
                className={selected === index ? "selected" : ""}
                onClick={() => setSelected(index)}
                aria-pressed={selected === index}
              >
                {option.minutes} min
              </button>
            ))}
          </div>
          <div
            className="price-breakdown"
            aria-live="polite"
            aria-atomic="true"
          >
            <div className="price-statement">
              <span>Example lesson price</span>
              <strong>PKR {formatAmount.format(session.amount)}</strong>
            </div>
            <div className="price-statement secondary">
              <span>Platform commission at {commissionPercent}%</span>
              <strong>PKR {formatAmount.format(commission)}</strong>
            </div>
            <div className="price-statement secondary">
              <span>Tutor share before fees</span>
              <strong>
                PKR {formatAmount.format(session.amount - commission)}
              </strong>
            </div>
          </div>
          <p className="pricing-note">
            Illustrative prices. Actual tutor rates and the full checkout total
            will be shown before payment.
          </p>
        </div>
        <div className="data-panel">
          <div className="data-panel-head">
            <span>PRICE EXPLORER</span>
          </div>
          <div className="chart-title">Example cost by lesson length</div>
          <div
            className="bar-chart"
            role="group"
            aria-label="Interactive lesson prices"
          >
            {sessions.map((option, index) => (
              <button
                key={option.minutes}
                className={`bar-column ${selected === index ? "bar-column-selected" : ""}`}
                onClick={() => setSelected(index)}
                aria-label={`${option.minutes} minute example, PKR ${option.amount}`}
                aria-pressed={selected === index}
              >
                <span className="bar-value">{option.amount}</span>
                <span className="bar-track">
                  <span
                    className="bar-fill"
                    style={{ height: `${(option.amount / 450) * 100}%` }}
                  />
                </span>
                <span className="bar-label">{option.minutes} min</span>
              </button>
            ))}
          </div>
          <div className="chart-caption">
            <span>PKR</span>
            <span>Sample lesson prices</span>
          </div>
        </div>
      </div>
      <details className="shell model-details">
        <summary>Explore platform commission examples</summary>
        <div className="model-strip">
          <div className="model-intro">
            <span>THE BUSINESS MODEL</span>
            <p>
              What 15% commission could produce at different booking volumes.
            </p>
          </div>
          <div
            className="model-bars"
            role="img"
            aria-label="Gross commission examples at PKR 250 per lesson: 50 lessons PKR 1,875; 100 lessons PKR 3,750; 300 lessons PKR 11,250; 500 lessons PKR 18,750"
          >
            {monthlySessions.map((count) => (
              <div className="model-item" key={count}>
                <span className="model-value">
                  {formatAmount.format((count * 250 * commissionPercent) / 100)}
                </span>
                <span className="model-track">
                  <span style={{ width: `${(count / 500) * 100}%` }} />
                </span>
                <span className="model-label">{count} lessons</span>
              </div>
            ))}
          </div>
          <p className="model-disclaimer">
            Planning scenarios in PKR, based on a PKR 250 average lesson. Gross
            commission excludes costs and is not a forecast.
          </p>
        </div>
      </details>
    </section>
  );
}
