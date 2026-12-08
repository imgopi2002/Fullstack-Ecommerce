// Flat vector illustrations for the homepage hero carousel (original artwork, drawn in SVG).
// Each one uses the same 560×440 canvas so slides line up.

const NAVY = '#2b2559';
const CORAL = '#f06e73';
const CORAL_DARK = '#dc5a60';
const YELLOW = '#f8b934';
const SKIN = '#f7cdbd';

const GLYPHS = {
  cart: 'M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2M10 21h.01M17 21h.01',
  percent: 'M19 5L5 19M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-4-6-1s6 1 6 1zM12 7c2-4 6-4 6-1s-6 1-6 1z',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  tag: 'M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9zM7.5 7.5h.01',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
};

/** Round "floating" badge with a line icon. */
function Bubble({ x, y, r = 20, glyph, bg, fg }) {
  const s = (r * 1.1) / 24;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={bg} />
      <g transform={`translate(${x - 12 * s} ${y - 12 * s}) scale(${s})`}>
        <path d={GLYPHS[glyph]} fill="none" stroke={fg} strokeWidth={2.2 / s} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
}

function Smiley({ x, y, r = 15, hearts = false }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={YELLOW} />
      {hearts ? (
        <>
          <path d={`M${x - 7} ${y - 4}l-2.5-2.5a1.6 1.6 0 0 1 2.5-2 1.6 1.6 0 0 1 2.5 2z`} fill={CORAL} />
          <path d={`M${x + 7} ${y - 4}l-2.5-2.5a1.6 1.6 0 0 1 2.5-2 1.6 1.6 0 0 1 2.5 2z`} fill={CORAL} />
        </>
      ) : (
        <>
          <circle cx={x - 5} cy={y - 3} r={1.8} fill={NAVY} />
          <circle cx={x + 5} cy={y - 3} r={1.8} fill={NAVY} />
        </>
      )}
      <path d={`M${x - 6} ${y + 3}q6 6 12 0`} fill="none" stroke={NAVY} strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

function Sparkle({ x, y, size = 10, fill = YELLOW }) {
  const s = size;
  return <path d={`M${x} ${y - s}q${s * 0.15} ${s * 0.85} ${s} ${s}q${-s * 0.85} ${s * 0.15} ${-s} ${s}q${-s * 0.15} ${-s * 0.85} ${-s} ${-s}q${s * 0.85} ${-s * 0.15} ${s} ${-s}z`} fill={fill} />;
}

function Bag({ x, y, w, h, fill, side, handle, children }) {
  return (
    <g>
      <path d={`M${x + w * 0.28} ${y}v-${h * 0.18}a${w * 0.22} ${w * 0.22} 0 0 1 ${w * 0.44} 0v${h * 0.18}`} fill="none" stroke={handle} strokeWidth={4} strokeLinecap="round" />
      <rect x={x} y={y} width={w} height={h} rx={3} fill={fill} />
      {side && <rect x={x + w - w * 0.16} y={y} width={w * 0.16} height={h} rx={2} fill={side} />}
      {children}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Shopping from home                                               */
/* ------------------------------------------------------------------ */
export function ShoppingIllustration({ className = '' }) {
  const blob = '#fde3e4';
  return (
    <svg viewBox="0 0 560 440" className={className} role="img" aria-label="Illustration of a person shopping online from an armchair">
      <path d="M92 150c20-80 120-120 210-110s170 40 200 120-10 170-60 215-330 40-370-20S72 230 92 150z" fill={blob} />
      <path d="M40 200c40-120 160-170 250-150" fill="none" stroke="#f4b3b5" strokeWidth={2} strokeDasharray="6 8" />
      <path d="M300 30c120 0 220 70 230 170" fill="none" stroke="#f4b3b5" strokeWidth={2} strokeDasharray="6 8" />
      <circle cx="522" cy="208" r="16" fill="none" stroke="#f4b3b5" strokeWidth={2} strokeDasharray="5 6" />

      <Bubble x={400} y={62} glyph="cart" bg="#fff" fg={CORAL} r={22} />
      <Bubble x={176} y={116} glyph="percent" bg="#fff" fg={CORAL} />
      <Bubble x={496} y={130} glyph="tag" bg="#fff" fg={CORAL} r={18} />
      <Bubble x={120} y={238} glyph="gift" bg="#fff" fg={CORAL} r={18} />
      <Bubble x={478} y={252} glyph="clock" bg="#fff" fg={CORAL} r={17} />
      <g>
        <rect x="150" y="40" width="44" height="32" rx="6" fill={CORAL} />
        <path d="M162 72l-4 10 12-10z" fill={CORAL} />
        <path d="M172 64s-9-5.5-9-11a4.5 4.5 0 0 1 9-1.5 4.5 4.5 0 0 1 9 1.5c0 5.5-9 11-9 11z" fill="#fff" />
      </g>
      <Smiley x={150} y={176} />
      <Smiley x={430} y={160} hearts />
      <g fill={CORAL}>
        <circle cx="454" cy="196" r="3" />
        <circle cx="466" cy="196" r="3" />
        <circle cx="478" cy="196" r="3" />
      </g>

      {/* floor shadow */}
      <ellipse cx="290" cy="404" rx="250" ry="10" fill="#ececf3" />

      {/* armchair */}
      <path d="M232 396l-8 22M352 396l8 22" stroke="#9a6b4f" strokeWidth={8} strokeLinecap="round" />
      <rect x="198" y="148" width="188" height="176" rx="44" fill={CORAL} />
      <rect x="172" y="236" width="62" height="130" rx="30" fill={CORAL_DARK} />
      <rect x="350" y="236" width="62" height="130" rx="30" fill={CORAL_DARK} />
      <rect x="206" y="296" width="172" height="58" rx="20" fill="#f58d91" />
      <rect x="182" y="344" width="220" height="54" rx="18" fill={CORAL_DARK} />

      {/* person */}
      <path d="M248 128c-8 52 4 84 22 94h44c18-10 30-42 22-94-6-34-82-34-88 0z" fill={NAVY} />
      <rect x="284" y="160" width="16" height="22" rx="4" fill="#eebba9" />
      <ellipse cx="292" cy="136" rx="25" ry="31" fill={SKIN} />
      <path d="M266 130c0-36 22-44 38-38 16 4 22 22 18 40-10-18-28-24-56-2z" fill={NAVY} />
      <path d="M244 264c-6-60 16-84 48-86 32 2 54 26 48 86z" fill="#fff4f2" />
      <path d="M226 300c30-26 102-30 134 0 14 14 4 30-14 30H242c-20 0-30-16-16-30z" fill={NAVY} />
      <ellipse cx="236" cy="320" rx="20" ry="9" fill="#fff" />
      <ellipse cx="348" cy="320" rx="20" ry="9" fill="#fff" />
      <path d="M256 204c-18 26-16 54 2 66M328 204c18 26 16 54-2 66" fill="none" stroke="#fff4f2" strokeWidth={16} strokeLinecap="round" />
      <rect x="252" y="222" width="80" height="54" rx="5" fill="#d9dbe6" />
      <circle cx="292" cy="249" r="7" fill="#c4c7d6" />
      <rect x="244" y="274" width="96" height="7" rx="3.5" fill="#bcc0cf" />
      <circle cx="257" cy="274" r="7" fill={SKIN} />
      <circle cx="327" cy="274" r="7" fill={SKIN} />

      {/* bags & card */}
      <Bag x={66} y={300} w={82} h={104} fill={NAVY} handle={CORAL} />
      <Bag x={112} y={322} w={74} h={82} fill={YELLOW} side="#eea51f" handle={CORAL_DARK}>
        <text x={142} y={378} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="34" fill="#e23d3d">%</text>
      </Bag>
      <Bag x={36} y={350} w={52} h={54} fill="#f58d91" side={CORAL} handle={CORAL_DARK} />
      <Bag x={452} y={306} w={74} h={98} fill={CORAL} side={CORAL_DARK} handle={NAVY} />
      <Bag x={418} y={358} w={52} h={46} fill={YELLOW} side="#eea51f" handle={NAVY} />
      <g transform="rotate(-4 380 380)">
        <rect x="322" y="344" width="126" height="76" rx="9" fill={NAVY} />
        <rect x="336" y="358" width="20" height="16" rx="3" fill={YELLOW} />
        <text x="434" y="370" textAnchor="end" fontFamily="Inter, sans-serif" fontSize="9" fill="#c9c6e8">BANK</text>
        <g fill="#fff">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={336 + i * 27} y="388" width="21" height="4" rx="2" opacity="0.85" />
          ))}
          <rect x="336" y="402" width="54" height="4" rx="2" opacity="0.5" />
        </g>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Fast delivery                                                    */
/* ------------------------------------------------------------------ */
export function DeliveryIllustration({ className = '' }) {
  const BLUE = '#3d6fe0';
  const BLUE_DARK = '#2f58bb';
  const CARD = '#e3ad74';
  const CARD_DARK = '#cf9558';
  return (
    <svg viewBox="0 0 560 440" className={className} role="img" aria-label="Illustration of a delivery truck carrying parcels">
      <path d="M70 180c10-90 110-140 220-130s200 50 220 140-30 170-110 200-260 20-310-40S62 240 70 180z" fill="#dfeafe" />
      <path d="M90 120c60-70 160-90 230-70" fill="none" stroke="#a9c3f5" strokeWidth={2} strokeDasharray="6 8" />
      <path d="M470 110c40 40 50 100 30 150" fill="none" stroke="#a9c3f5" strokeWidth={2} strokeDasharray="6 8" />

      <Bubble x={128} y={96} glyph="clock" bg="#fff" fg={BLUE} r={22} />
      <Bubble x={232} y={58} glyph="box" bg="#fff" fg={BLUE} />
      <Bubble x={506} y={238} glyph="shield" bg="#fff" fg={BLUE} r={18} />
      <Bubble x={58} y={232} glyph="heart" bg="#fff" fg={CORAL} r={17} />
      <Smiley x={360} y={70} hearts />
      <Sparkle x={300} y={110} size={8} fill={YELLOW} />
      <Sparkle x={86} y={164} size={6} fill={BLUE} />

      {/* location pin */}
      <g>
        <ellipse cx="452" cy="196" rx="20" ry="6" fill="#c5d6fb" />
        <path d="M452 196s-40-38-40-70a40 40 0 0 1 80 0c0 32-40 70-40 70z" fill={CORAL} />
        <circle cx="452" cy="126" r="16" fill="#fff" />
      </g>
      <path d="M440 198c-30 30-60 30-90 10" fill="none" stroke={CORAL} strokeWidth={2.5} strokeDasharray="4 7" strokeLinecap="round" />

      {/* road */}
      <rect x="20" y="372" width="520" height="16" rx="8" fill="#cfd8ea" />
      <g fill="#fff">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={50 + i * 82} y="378" width="40" height="4" rx="2" />
        ))}
      </g>

      {/* speed lines */}
      <g stroke="#a9c3f5" strokeWidth={5} strokeLinecap="round">
        <path d="M54 250h52M34 280h70M62 310h42" />
      </g>

      {/* truck */}
      <rect x="118" y="208" width="214" height="142" rx="12" fill={BLUE} />
      <rect x="118" y="208" width="214" height="22" rx="10" fill={BLUE_DARK} />
      <path d="M332 248h62c14 0 22 6 30 18l26 38c4 6 6 12 6 20v26H332z" fill={NAVY} />
      <path d="M346 262h44c6 0 10 2 13 7l18 29h-75z" fill="#cfe0ff" />
      <rect x="332" y="318" width="124" height="8" fill="#211c48" />
      <rect x="440" y="330" width="22" height="12" rx="4" fill={YELLOW} />
      {/* bag logo on the box */}
      <g transform="translate(196 246)">
        <rect width="58" height="62" rx="10" fill="#fff" opacity="0.95" />
        <path d="M14 24h30l-3 28H17z" fill="none" stroke={BLUE} strokeWidth={4} strokeLinejoin="round" />
        <path d="M22 26v-6a7 7 0 0 1 14 0v6" fill="none" stroke={BLUE} strokeWidth={4} strokeLinecap="round" />
      </g>
      {[176, 404].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="352" r="26" fill={NAVY} />
          <circle cx={cx} cy="352" r="11" fill="#e8ecf6" />
        </g>
      ))}

      {/* parcels */}
      <g>
        <rect x="474" y="302" width="64" height="58" rx="4" fill={CARD} />
        <rect x="474" y="302" width="64" height="12" fill={CARD_DARK} />
        <rect x="501" y="302" width="10" height="58" fill="#f3d2ad" />
        <rect x="484" y="258" width="46" height="44" rx="4" fill={CARD} />
        <rect x="502" y="258" width="10" height="44" fill="#f3d2ad" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* 3. New arrivals (open box with products popping out)                */
/* ------------------------------------------------------------------ */
export function ArrivalsIllustration({ className = '' }) {
  const AMBER = '#f5a524';
  return (
    <svg viewBox="0 0 560 440" className={className} role="img" aria-label="Illustration of new products coming out of an open box">
      <path d="M80 170c20-90 130-130 230-120s180 60 200 140-40 170-120 200-250 10-300-50S60 250 80 170z" fill="#ffefc7" />
      <path d="M60 280c-20-90 40-170 130-200" fill="none" stroke="#f5cf7b" strokeWidth={2} strokeDasharray="6 8" />
      <path d="M400 40c80 20 130 90 120 170" fill="none" stroke="#f5cf7b" strokeWidth={2} strokeDasharray="6 8" />

      <Bubble x={110} y={120} glyph="star" bg="#fff" fg={AMBER} r={22} />
      <Bubble x={470} y={92} glyph="heart" bg="#fff" fg={CORAL} r={20} />
      <Bubble x={500} y={260} glyph="tag" bg="#fff" fg={AMBER} r={18} />
      <Bubble x={70} y={300} glyph="gift" bg="#fff" fg={CORAL} r={18} />
      <Smiley x={420} y={176} hearts />
      <Sparkle x={182} y={70} size={11} />
      <Sparkle x={390} y={60} size={8} fill={CORAL} />
      <Sparkle x={160} y={210} size={7} fill={CORAL} />
      <Sparkle x={440} y={320} size={9} />

      {/* confetti */}
      <g>
        <rect x="236" y="54" width="10" height="5" rx="2" fill={CORAL} transform="rotate(30 241 56)" />
        <rect x="330" y="96" width="10" height="5" rx="2" fill="#3d6fe0" transform="rotate(-20 335 98)" />
        <rect x="200" y="150" width="10" height="5" rx="2" fill={AMBER} transform="rotate(50 205 152)" />
        <rect x="372" y="134" width="10" height="5" rx="2" fill={NAVY} transform="rotate(10 377 136)" />
      </g>

      <ellipse cx="290" cy="404" rx="210" ry="10" fill="#f1e6c9" />

      {/* items popping out */}
      {/* headphones */}
      <g transform="rotate(-14 236 170)">
        <path d="M200 190v-22a36 36 0 0 1 72 0v22" fill="none" stroke={NAVY} strokeWidth={9} strokeLinecap="round" />
        <rect x="188" y="178" width="22" height="40" rx="10" fill={CORAL} />
        <rect x="262" y="178" width="22" height="40" rx="10" fill={CORAL} />
      </g>
      {/* phone */}
      <g transform="rotate(10 320 170)">
        <rect x="296" y="112" width="52" height="96" rx="9" fill={NAVY} />
        <rect x="302" y="122" width="40" height="72" rx="4" fill="#cfe0ff" />
        <rect x="308" y="130" width="28" height="24" rx="3" fill="#fff" />
        <rect x="308" y="160" width="20" height="4" rx="2" fill="#fff" />
        <rect x="308" y="170" width="14" height="4" rx="2" fill={CORAL} />
      </g>
      {/* watch */}
      <g transform="rotate(18 376 214)">
        <rect x="366" y="180" width="20" height="70" rx="6" fill="#3d6fe0" />
        <circle cx="376" cy="215" r="20" fill="#fff" stroke={NAVY} strokeWidth={6} />
        <path d="M376 205v10l7 4" fill="none" stroke={NAVY} strokeWidth={3} strokeLinecap="round" />
      </g>

      {/* open box */}
      <path d="M170 262h240l-14 140H184z" fill="#d79352" />
      <path d="M170 262l-52 44 66 12z" fill="#e8b47c" />
      <path d="M410 262l52 44-66 12z" fill="#e8b47c" />
      <path d="M184 262h212l-8 22H192z" fill="#8a5a2b" opacity="0.35" />
      <path d="M176 298h228l-10 104H186z" fill="#e3ad74" />
      <rect x="266" y="298" width="48" height="104" fill="#f3d2ad" opacity="0.8" />

      {/* NEW tag */}
      <g transform="rotate(-12 150 360)">
        <path d="M92 336h92l18 22-18 22H92z" fill={CORAL} />
        <circle cx="186" cy="358" r="4" fill="#fff" />
        <text x="134" y="366" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="22" fill="#fff" letterSpacing="1">NEW</text>
      </g>
    </svg>
  );
}
