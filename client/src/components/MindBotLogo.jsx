import { useId } from "react";
import { Brain } from "lucide-react";

// MindBot's mascot: a friendly robot that waves hello.
//   variant="full"  whole robot with the waving arm (hero / welcome screens)
//   variant="head"  just the head (small spots like the sidebar)
// Pure SVG + CSS animation, so there are no image files and no extra packages.

const STYLE_ID = "mindbot-logo-styles";

const CSS = `
.mb-logo * { transform-box: view-box; }

.mb-float   { animation: mb-float 3.4s ease-in-out infinite; }
.mb-shadow  { transform-origin: 100px 188px; animation: mb-shadow 3.4s ease-in-out infinite; }
.mb-head    { transform-origin: 100px 116px; animation: mb-tilt 4.8s ease-in-out infinite; }
.mb-antenna { transform-origin: 90px 44px;   animation: mb-antenna 2.6s ease-in-out infinite; }
.mb-eyes    { transform-origin: 100px 80px;  animation: mb-blink 5s ease-in-out infinite; }
.mb-forearm { transform-origin: 162px 156px; animation: mb-forearm 4s ease-in-out infinite; }
.mb-hand    { transform-origin: 174px 124px; animation: mb-hand 4s ease-in-out infinite; }
.mb-marks path { opacity: 0; animation: mb-marks 4s ease-in-out infinite; }
.mb-marks path:nth-child(2) { animation-delay: .08s; }
.mb-marks path:nth-child(3) { animation-delay: .16s; }

@keyframes mb-float   { 0%,100% { transform: translateY(0); }   50% { transform: translateY(-4px); } }
@keyframes mb-shadow  { 0%,100% { transform: scaleX(1); opacity: .2; } 50% { transform: scaleX(.86); opacity: .11; } }
@keyframes mb-tilt    { 0%,100% { transform: rotate(-1.6deg); } 50% { transform: rotate(1.6deg); } }
@keyframes mb-antenna { 0%,100% { transform: rotate(-8deg); }  50% { transform: rotate(8deg); } }
@keyframes mb-blink   { 0%,90%,100% { transform: scaleY(1); }  94% { transform: scaleY(.08); } }

/* "Hi!" — a few quick waves, then rest, then repeat */
@keyframes mb-hand {
  0%, 56%, 100% { transform: rotate(0deg); }
  8%  { transform: rotate(-24deg); }
  16% { transform: rotate(22deg); }
  24% { transform: rotate(-24deg); }
  32% { transform: rotate(22deg); }
  40% { transform: rotate(-24deg); }
  48% { transform: rotate(14deg); }
}
@keyframes mb-forearm {
  0%, 56%, 100% { transform: rotate(0deg); }
  8%  { transform: rotate(-5deg); }
  16% { transform: rotate(5deg); }
  24% { transform: rotate(-5deg); }
  32% { transform: rotate(5deg); }
  40% { transform: rotate(-5deg); }
  48% { transform: rotate(3deg); }
}
@keyframes mb-marks {
  0%   { opacity: 0; }
  6%   { opacity: 1; }
  50%  { opacity: 1; }
  60%, 100% { opacity: 0; }
}

.mb-static *, .mb-static { animation: none !important; }
.mb-static .mb-marks path { opacity: .9; }
@media (prefers-reduced-motion: reduce) {
  .mb-logo *, .mb-logo { animation: none !important; }
  .mb-logo .mb-marks path { opacity: .9; }
}
`;

// Add the animation CSS to the page once
if (typeof document !== "undefined") {
  const el =
    document.getElementById(STYLE_ID) || document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = CSS;
  if (!el.isConnected) document.head.appendChild(el);
}

export default function MindBotLogo({
  size = 96,
  variant = "full",
  animated = true,
  className = "",
  title = "MindBot",
}) {
  // Unique gradient ids so several logos on one page don't clash
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gid = (name) => `mb-${name}-${uid}`;
  const url = (name) => `url(#${gid(name)})`;
  const full = variant === "full";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={full ? "20 0 200 200" : "30 -6 140 140"}
      width={size}
      height={size}
      role="img"
      aria-label={title}
      className={`mb-logo ${animated ? "" : "mb-static"} ${className}`.trim()}
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={gid("body")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7f3ff" />
          <stop offset="1" stopColor="#d6c8ff" />
        </linearGradient>
        <linearGradient id={gid("head")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf9ff" />
          <stop offset="1" stopColor="#dccfff" />
        </linearGradient>
        <linearGradient id={gid("visor")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#35206f" />
          <stop offset="1" stopColor="#1b1040" />
        </linearGradient>
        <linearGradient id={gid("cup")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a78bfa" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
        <radialGradient id={gid("ball")} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ddd6fe" />
          <stop offset="1" stopColor="#7c3aed" />
        </radialGradient>
      </defs>

      {full && (
        <ellipse
          className="mb-shadow"
          cx="100"
          cy="188"
          rx="46"
          ry="5.5"
          fill="#7c3aed"
          opacity="0.2"
        />
      )}

      <g className="mb-float">
        {full && (
          <>
            {/* neck + torso */}
            <rect x="90" y="106" width="20" height="16" rx="5" fill="#b9a5f7" />
            <rect
              x="60"
              y="118"
              width="80"
              height="64"
              rx="28"
              fill={url("body")}
              stroke="#c4b5fd"
              strokeWidth="1.5"
            />
            <ellipse
              cx="79"
              cy="131"
              rx="9"
              ry="4"
              fill="#fff"
              opacity="0.55"
              transform="rotate(-22 79 131)"
            />

            {/* chest badge with a brain */}
            <circle
              cx="100"
              cy="152"
              r="15"
              fill="#ede9fe"
              stroke="#c4b5fd"
              strokeWidth="2"
            />
            <Brain
              x="88"
              y="140"
              width="24"
              height="24"
              color="#7c3aed"
              strokeWidth={1.8}
            />

            {/* resting arm (left side of the picture) */}
            <path
              d="M68 136 Q52 146 52 166"
              fill="none"
              stroke="#c4b5fd"
              strokeWidth="15"
              strokeLinecap="round"
            />
            <path
              d="M68 136 Q52 146 52 166"
              fill="none"
              stroke="#ede9fe"
              strokeWidth="11.5"
              strokeLinecap="round"
            />
            <ellipse
              cx="52"
              cy="172"
              rx="11"
              ry="9"
              fill="#f7f3ff"
              stroke="#c4b5fd"
              strokeWidth="1.5"
            />
            <ellipse
              cx="63"
              cy="170"
              rx="4"
              ry="6"
              fill="#f7f3ff"
              stroke="#c4b5fd"
              strokeWidth="1.5"
              transform="rotate(25 63 170)"
            />
          </>
        )}

        {/* head: headphones, antenna, face */}
        <g className="mb-head">
          <path
            d="M46 74 C46 28 154 28 154 74"
            fill="none"
            stroke="#8b5cf6"
            strokeWidth="6"
            strokeLinecap="round"
          />

          <g className="mb-antenna">
            <line
              x1="90"
              y1="46"
              x2="90"
              y2="25"
              stroke="#a78bfa"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="90" cy="19" r="6.5" fill={url("ball")} />
          </g>

          <rect
            x="48"
            y="40"
            width="104"
            height="76"
            rx="34"
            fill={url("head")}
            stroke="#c4b5fd"
            strokeWidth="2"
          />

          {/* ear cups */}
          <rect
            x="35"
            y="68"
            width="17"
            height="32"
            rx="8.5"
            fill={url("cup")}
          />
          <rect
            x="148"
            y="68"
            width="17"
            height="32"
            rx="8.5"
            fill={url("cup")}
          />
          <rect
            x="39"
            y="73"
            width="4"
            height="12"
            rx="2"
            fill="#fff"
            opacity="0.3"
          />
          <rect
            x="152"
            y="73"
            width="4"
            height="12"
            rx="2"
            fill="#fff"
            opacity="0.3"
          />

          {/* visor */}
          <rect
            x="60"
            y="52"
            width="80"
            height="52"
            rx="24"
            fill={url("visor")}
          />
          <ellipse
            cx="77"
            cy="60"
            rx="11"
            ry="3"
            fill="#fff"
            opacity="0.14"
            transform="rotate(-14 77 60)"
          />

          <g className="mb-eyes">
            <path
              d="M78 83 Q85 72 92 83"
              fill="none"
              stroke="#fff"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M108 83 Q115 72 122 83"
              fill="none"
              stroke="#fff"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </g>
          <path
            d="M92 91 Q100 99 108 91"
            fill="none"
            stroke="#fff"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <ellipse
            cx="72"
            cy="93"
            rx="5"
            ry="3"
            fill="#f0abfc"
            opacity="0.55"
          />
          <ellipse
            cx="128"
            cy="93"
            rx="5"
            ry="3"
            fill="#f0abfc"
            opacity="0.55"
          />
        </g>

        {full && (
          <>
            {/* waving arm (right side of the picture) */}
            <path
              d="M134 138 Q156 142 162 156"
              fill="none"
              stroke="#c4b5fd"
              strokeWidth="15"
              strokeLinecap="round"
            />
            <path
              d="M134 138 Q156 142 162 156"
              fill="none"
              stroke="#ede9fe"
              strokeWidth="11.5"
              strokeLinecap="round"
            />

            <g className="mb-forearm">
              <path
                d="M162 156 L174 124"
                fill="none"
                stroke="#c4b5fd"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <path
                d="M162 156 L174 124"
                fill="none"
                stroke="#ede9fe"
                strokeWidth="10.5"
                strokeLinecap="round"
              />

              <g className="mb-hand">
                <ellipse
                  cx="176"
                  cy="109"
                  rx="13"
                  ry="15"
                  fill="#f7f3ff"
                  stroke="#c4b5fd"
                  strokeWidth="1.5"
                />
                <ellipse
                  cx="162"
                  cy="112"
                  rx="4.5"
                  ry="8"
                  fill="#f7f3ff"
                  stroke="#c4b5fd"
                  strokeWidth="1.5"
                  transform="rotate(-28 162 112)"
                />
                <path
                  d="M170 97 V106 M177 95 V105 M184 97 V106"
                  fill="none"
                  stroke="#d8ccff"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* little "hello" motion lines */}
            <g
              className="mb-marks"
              fill="none"
              stroke="#a78bfa"
              strokeWidth="3.5"
              strokeLinecap="round"
            >
              <path d="M186 80 L191 71" />
              <path d="M194 89 L202 84" />
              <path d="M197 99 L206 98" />
            </g>
          </>
        )}
      </g>
    </svg>
  );
}
