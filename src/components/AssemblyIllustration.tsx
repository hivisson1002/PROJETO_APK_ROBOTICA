import { useId } from "react";

type BeamProps = {
  x: number;
  y: number;
  width: number;
  color: string;
  className?: string;
};

type AssemblyIllustrationProps = {
  stage: number;
  hint: boolean;
  projectIcon: string;
};

function Beam({ x, y, width, color, className = "" }: BeamProps) {
  const holes = [];

  for (let position = 14; position < width - 8; position += 20) {
    holes.push(
      <circle
        key={position}
        cx={x + position}
        cy={y + 10}
        r="4"
        fill="#fff4bf"
        stroke="#15202d"
        strokeWidth="1.5"
      />,
    );
  }

  return (
    <g className={className}>
      <rect
        x={x}
        y={y}
        width={width}
        height="20"
        rx="8"
        fill={color}
        stroke="#17212b"
        strokeWidth="3"
      />
      {holes}
    </g>
  );
}

export function AssemblyIllustration({
  stage,
  hint,
  projectIcon,
}: AssemblyIllustrationProps) {
  const id = useId();
  const shadowId = `${id}-shadow`;
  const arrowId = `${id}-arrow`;
  const partClass = (value: number) => (stage === value ? "new-part" : "");
  const visibility = (value: number) => ({
    display: stage >= value ? undefined : "none",
  });

  return (
    <svg viewBox="0 0 640 270" role="img" aria-label="Montagem ilustrada em blocos">
      <defs>
        <filter id={shadowId}>
          <feDropShadow dx="0" dy="6" stdDeviation="2" floodOpacity=".2" />
        </filter>
        <marker id={arrowId} markerWidth="8" markerHeight="8" refX="5" refY="3" orient="auto">
          <path d="M0,0 L0,6 L6,3 z" fill="#e5332f" />
        </marker>
      </defs>

      <ellipse cx="320" cy="244" rx="220" ry="15" fill="rgba(55,42,0,.13)" />

      <g filter={`url(#${shadowId})`}>
        <g style={visibility(1)} className={partClass(1)}>
          <Beam x={190} y={195} width={180} color="#176dcc" />
        </g>

        <g style={visibility(2)} className={partClass(2)}>
          <Beam x={290} y={213} width={180} color="#176dcc" />
          <circle cx="355" cy="210" r="10" fill="#e5332f" stroke="#17212b" strokeWidth="3" />
        </g>

        <g style={visibility(3)} className={partClass(3)}>
          {[230, 300, 380, 450].map((cx, index) => (
            <g key={cx}>
              <circle
                cx={cx}
                cy={index === 0 || index === 3 ? 230 : 238}
                r="27"
                fill="#222"
                stroke="#111"
                strokeWidth="5"
              />
              <circle
                cx={cx}
                cy={index === 0 || index === 3 ? 230 : 238}
                r="10"
                fill="#aaa"
              />
            </g>
          ))}
        </g>

        <g style={visibility(4)} className={partClass(4)}>
          <Beam x={315} y={93} width={150} color="#f5f0d4" />
          <rect
            x="340"
            y="105"
            width="22"
            height="105"
            rx="7"
            fill="#f5f0d4"
            stroke="#17212b"
            strokeWidth="3"
          />
          <circle cx="351" cy="127" r="4" fill="#786e57" />
          <circle cx="351" cy="151" r="4" fill="#786e57" />
        </g>

        <g style={visibility(5)} className={partClass(5)}>
          <Beam x={165} y={62} width={215} color="#f5f0d4" />
          <circle cx="350" cy="103" r="10" fill="#e5332f" stroke="#17212b" strokeWidth="3" />
        </g>

        <g style={visibility(6)} className={partClass(6)}>
          <path
            d="M185 65 L120 98 L130 116 L200 83 Z"
            fill="#176dcc"
            stroke="#17212b"
            strokeWidth="4"
          />
          <path
            d="M130 110 L88 138 L120 170 L154 130 Z"
            fill="#176dcc"
            stroke="#17212b"
            strokeWidth="4"
          />
        </g>

        <g style={visibility(7)} className={partClass(7)}>
          <rect
            x="270"
            y="170"
            width="40"
            height="32"
            rx="5"
            fill="#e5332f"
            stroke="#17212b"
            strokeWidth="3"
          />
          <rect
            x="400"
            y="175"
            width="60"
            height="22"
            rx="5"
            fill="#176dcc"
            stroke="#17212b"
            strokeWidth="3"
          />
        </g>

        <g style={visibility(8)} className={partClass(8)}>
          <circle cx="505" cy="70" r="34" fill="#ffc619" stroke="#17212b" strokeWidth="4" />
          <text x="505" y="81" textAnchor="middle" fontSize="34">
            {projectIcon}
          </text>
        </g>
      </g>

      {hint && (
        <g className="target-ring" style={{ transformOrigin: "360px 113px" }}>
          <circle
            cx="360"
            cy="113"
            r="25"
            fill="none"
            stroke="#e5332f"
            strokeWidth="7"
            strokeDasharray="10 7"
          />
          <path
            d="M360 55v25"
            stroke="#e5332f"
            strokeWidth="7"
            markerEnd={`url(#${arrowId})`}
          />
        </g>
      )}
    </svg>
  );
}
