import { scoreBand, scoreWord, severityLabel, type AuditHistoryPoint, type Severity } from "./model";

const bandColors = { strong: "#12805c", fair: "#c98a1b", weak: "#c2452d" } as const;

export function Gauge(props: { score: number; label: string; size?: "large" | "small" }) {
  const size = props.size ?? "small";
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.75;
  const filled = arcLength * (Math.min(100, Math.max(0, props.score)) / 100);
  const color = bandColors[scoreBand(props.score)];
  return (
    <figure
      className={`gauge gauge-${size}`}
      aria-label={`${props.label} score ${props.score} out of 100, ${scoreWord(props.score)}`}
    >
      <svg viewBox="0 0 128 128" role="img" aria-hidden="true">
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="#e6e2f2"
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${arcLength} ${circumference}`}
          transform="rotate(135 64 64)"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
          transform="rotate(135 64 64)"
          className="gaugeArc"
        />
      </svg>
      <figcaption>
        <strong style={{ color }}>{props.score}</strong>
        <span>{props.label}</span>
        <small>{scoreWord(props.score)}</small>
      </figcaption>
    </figure>
  );
}

export function Sparkline(props: { trend: number[]; label: string }) {
  const width = 120;
  const height = 36;
  const pad = 4;
  const min = Math.min(...props.trend);
  const max = Math.max(...props.trend);
  const span = Math.max(1, max - min);
  const points = props.trend.map((position, index) => {
    const x = pad + (index / (props.trend.length - 1)) * (width - pad * 2);
    // Lower positions are better, so they sit higher on the chart.
    const y = pad + ((position - min) / span) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const last = points[points.length - 1].split(",");
  const improving = props.trend[props.trend.length - 1] <= props.trend[0];
  const color = improving ? "#12805c" : "#c2452d";
  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`${props.label} ranking trend over twelve weeks, currently position ${props.trend[props.trend.length - 1]}`}
    >
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={last[0]} cy={last[1]} r="3.5" fill={color} />
    </svg>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return <span className={`badge severity-${severity}`}>{severityLabel(severity)}</span>;
}

export function ScoreBar({ score }: { score: number }) {
  const color = bandColors[scoreBand(score)];
  return (
    <span className="scoreBar" title={`Page score ${score} out of 100`}>
      <span className="scoreTrack" aria-hidden="true">
        <span className="scoreFill" style={{ width: `${score}%`, background: color }} />
      </span>
      <strong style={{ color }}>{score}</strong>
    </span>
  );
}

export function HistoryChart({ points }: { points: AuditHistoryPoint[] }) {
  const width = 560;
  const height = 190;
  const padX = 34;
  const padTop = 26;
  const padBottom = 34;
  const minScore = Math.min(...points.map((point) => point.score)) - 6;
  const maxScore = Math.max(...points.map((point) => point.score)) + 6;
  const coords = points.map((point, index) => {
    const x = padX + (index / (points.length - 1)) * (width - padX * 2);
    const y = padTop + (1 - (point.score - minScore) / (maxScore - minScore)) * (height - padTop - padBottom);
    return { ...point, x, y };
  });
  const line = coords.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const area = `${padX},${height - padBottom} ${line} ${width - padX},${height - padBottom}`;
  return (
    <svg
      className="historyChart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Audit score history rising from ${points[0].score} to ${points[points.length - 1].score}`}
    >
      <polygon points={area} fill="rgba(91, 75, 196, 0.14)" />
      <polyline
        points={line}
        fill="none"
        stroke="#5b4bc4"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {coords.map((point) => (
        <g key={point.label}>
          <circle cx={point.x} cy={point.y} r="5" fill="#ffffff" stroke="#5b4bc4" strokeWidth="3" />
          <text x={point.x} y={point.y - 12} textAnchor="middle" className="chartValue">
            {point.score}
          </text>
          <text x={point.x} y={height - 12} textAnchor="middle" className="chartLabel">
            {point.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function StatCard(props: { label: string; value: string; detail: string; tone?: string }) {
  return (
    <article className={`statCard ${props.tone ?? ""}`}>
      <p className="statLabel">{props.label}</p>
      <p className="statValue">{props.value}</p>
      <p className="statDetail">{props.detail}</p>
    </article>
  );
}
