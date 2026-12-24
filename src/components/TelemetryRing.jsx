import { TELEMETRY_CIRCUMFERENCE } from "../lib/constants";

const TICK_MARKS = Array.from({ length: 84 }, (_, index) => {
  const angle = (index / 84) * Math.PI * 2 - Math.PI / 2;
  const major = index % 7 === 0;
  const outer = 198;
  const inner = major ? 184 : 190;
  return {
    x1: (200 + Math.cos(angle) * inner).toFixed(3),
    y1: (200 + Math.sin(angle) * inner).toFixed(3),
    x2: (200 + Math.cos(angle) * outer).toFixed(3),
    y2: (200 + Math.sin(angle) * outer).toFixed(3),
    major,
  };
});

export function TelemetryRing({ progress }) {
  const dashOffset = TELEMETRY_CIRCUMFERENCE * (1 - progress);
  return (
    <svg className="telemetry-ring" viewBox="0 0 400 400" aria-hidden="true">
      <circle className="ring-hairline" cx="200" cy="200" r="199" />
      <circle className="ring-hairline ring-inner" cx="200" cy="200" r="174" />
      <circle className="orbit orbit-one" cx="200" cy="200" r="186" />
      <circle className="orbit orbit-two" cx="200" cy="200" r="178" />
      {TICK_MARKS.map((tick, index) => (
        <line
          key={index}
          className={tick.major ? "tick tick-major" : "tick"}
          x1={tick.x1}
          y1={tick.y1}
          x2={tick.x2}
          y2={tick.y2}
        />
      ))}
      <circle
        className="progress-orbit"
        cx="200"
        cy="200"
        r="184"
        style={{ strokeDashoffset: dashOffset }}
      />
    </svg>
  );
}
