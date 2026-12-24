import { formatPlayerCount } from "../lib/formatters";

function createSparklinePath(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = Math.max(1, max - min);
  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100;
      const y = 25 - ((value - min) / spread) * 19;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

export function ActivePlayers({ count, history }) {
  return (
    <div className="players-indicator" aria-label={`${formatPlayerCount(count)} joueurs actifs`}>
      <span className="players-count">{formatPlayerCount(count)}</span>
      <svg className="players-sparkline" viewBox="0 0 100 30" aria-hidden="true">
        <path d={createSparklinePath(history)} />
      </svg>
    </div>
  );
}
