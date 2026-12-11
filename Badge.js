import { TEAMS } from "@/lib/league";

const SHIELD = "M50 4 L92 16 V52 C92 78 72 94 50 102 C28 94 8 78 8 52 V16 Z";

function light(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 160;
}

// Small seeded random so each team's damage looks the same every time
function rng(seed) {
  let s = 0;
  for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function Damage({ tier, id }) {
  const r = rng(id);
  const out = [];
  // scratches
  const scratches = [0, 0, 3, 5, 7][tier];
  for (let i = 0; i < scratches; i++) {
    const x = 18 + r() * 60, y = 22 + r() * 55, len = 6 + r() * 12, a = r() * 3.14;
    out.push(<line key={"s" + i} x1={x} y1={y} x2={x + Math.cos(a) * len} y2={y + Math.sin(a) * len}
      stroke="rgba(255,255,255,.55)" strokeWidth="1" strokeLinecap="round" />);
  }
  // cracks
  const cracks = [0, 0, 0, 1, 3][tier];
  for (let i = 0; i < cracks; i++) {
    let x = 20 + r() * 60, y = 10 + r() * 20;
    let d = `M${x} ${y}`;
    for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 16; y += 8 + r() * 8; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
    out.push(<path key={"c" + i} d={d} fill="none" stroke="#0a0a0a" strokeWidth="2.2" strokeLinejoin="bevel" opacity=".85" />);
    out.push(<path key={"ch" + i} d={d} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth=".7" transform="translate(1,0)" />);
  }
  // bandages
  const bandages = [0, 0, 0, 1, 2][tier];
  for (let i = 0; i < bandages; i++) {
    const cx = i === 0 ? 66 : 32, cy = i === 0 ? 30 : 74, rot = i === 0 ? -35 : 30;
    out.push(
      <g key={"b" + i} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
        <rect x="-16" y="-5" width="32" height="10" rx="5" fill="#e8c39e" stroke="#b48a63" strokeWidth=".8" />
        <rect x="-5" y="-4" width="10" height="8" rx="1.5" fill="#d4a77c" />
        {[-12, -9, 9, 12].map((dx) => <circle key={dx} cx={dx} cy="0" r=".7" fill="#b48a63" />)}
      </g>);
  }
  // chunk missing
  if (tier === 4) out.push(<path key="chunk" d="M92 16 L92 34 L80 26 L84 14 Z" fill="#0b0f17" />);
  return <>{out}</>;
}

function Shine({ tier }) {
  if (tier > 1) return null;
  return (
    <>
      <path d="M14 18 L50 8 L86 18 V30 C60 22 40 22 14 34 Z" fill="rgba(255,255,255,.22)" />
      {tier === 0 && [[24, 86], [50, 92], [76, 86]].map(([x, y]) => (
        <path key={x} transform={`translate(${x} ${y}) scale(.5)`} d="M0 -10 L3 -3 L10 -3 L4 2 L6 10 L0 5 L-6 10 L-4 2 L-10 -3 L-3 -3 Z" fill="#ffd54a" />
      ))}
    </>
  );
}

function wrapStyle(tier, size) {
  const tilt = [0, 0, -2, -5, -9][tier];
  const filter = ["drop-shadow(0 0 10px rgba(255,213,74,.55))", "drop-shadow(0 4px 8px rgba(0,0,0,.4))", "saturate(.85)", "saturate(.6) brightness(.9)", "saturate(.35) brightness(.8) contrast(1.1)"][tier];
  return { width: size, height: size * 1.06, transform: `rotate(${tilt}deg)`, filter, flex: "0 0 auto" };
}

export function TeamBadge({ abbr, tier, size = 64 }) {
  const [, c1, c2] = TEAMS[abbr] || ["", "#444", "#888"];
  const id = "t" + abbr;
  const ink = light(c1) ? "#111" : "#fff";
  return (
    <svg viewBox="0 0 100 106" style={wrapStyle(tier, size)} aria-label={abbr}>
      <defs>
        <linearGradient id={id + "g"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c1} stopOpacity=".75" />
        </linearGradient>
        <clipPath id={id + "c"}><path d={SHIELD} /></clipPath>
      </defs>
      <path d={SHIELD} fill="#0b0f17" />
      <g clipPath={`url(#${id}c)`}>
        <rect width="100" height="106" fill={`url(#${id}g)`} />
        <rect x="0" y="62" width="100" height="10" fill={c2} opacity=".95" />
        <text x="50" y="54" textAnchor="middle" fontSize={abbr.length > 2 ? 26 : 30} fontWeight="900"
          fill={ink} fontFamily="Impact, 'Arial Black', sans-serif" letterSpacing="1">{abbr}</text>
        <Shine tier={tier} />
        <Damage tier={tier} id={id} />
      </g>
      <path d={SHIELD} fill="none" stroke={tier === 0 ? "#ffd54a" : c2} strokeWidth={tier === 0 ? 4 : 3} />
    </svg>
  );
}

// A player's crest: their four teams' colours in one shield
export function Crest({ name, teams, tier, size = 72, leader = false }) {
  const id = "p" + name.replace(/\W/g, "");
  const cols = teams.map((a) => (TEAMS[a] || ["", "#444"])[1]);
  const quads = [[0, 0], [50, 0], [0, 53], [50, 53]];
  return (
    <svg viewBox="0 -14 100 120" style={{ ...wrapStyle(tier, size), height: size * 1.2 }} aria-label={name}>
      <defs><clipPath id={id + "c"}><path d={SHIELD} /></clipPath></defs>
      {leader && <path d="M28 2 L34 -12 L42 0 L50 -14 L58 0 L66 -12 L72 2 Z" fill="#ffd54a" stroke="#b8860b" strokeWidth="1.5" />}
      <path d={SHIELD} fill="#0b0f17" />
      <g clipPath={`url(#${id}c)`}>
        {quads.map(([x, y], i) => <rect key={i} x={x} y={y} width="50" height="53" fill={cols[i] || "#333"} />)}
        <line x1="50" y1="0" x2="50" y2="106" stroke="#0b0f17" strokeWidth="2" />
        <line x1="0" y1="53" x2="100" y2="53" stroke="#0b0f17" strokeWidth="2" />
        <circle cx="50" cy="52" r="20" fill="#0b0f17" stroke="#fff" strokeWidth="2.5" />
        <text x="50" y="62" textAnchor="middle" fontSize="28" fontWeight="900" fill="#fff" fontFamily="Impact, 'Arial Black', sans-serif">{name[0]}</text>
        <Shine tier={tier} />
        <Damage tier={tier} id={id} />
      </g>
      <path d={SHIELD} fill="none" stroke={leader || tier === 0 ? "#ffd54a" : "#e5e7eb"} strokeWidth="3" />
    </svg>
  );
}
