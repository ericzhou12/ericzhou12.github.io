export function Hero() {
  return (
    <svg
      className="block h-[140px] w-full rounded-xl bg-[#0d1b33] sm:h-[220px] sm:rounded-2xl"
      viewBox="0 0 1200 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ink-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b1730" />
          <stop offset=".55" stopColor="#1d3f73" />
          <stop offset="1" stopColor="#4f7fbf" />
        </linearGradient>
        <linearGradient id="ink-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a6a2a" />
          <stop offset=".45" stopColor="#f0d38c" />
          <stop offset="1" stopColor="#9c7a33" />
        </linearGradient>
        <linearGradient id="ink-barrel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b2f3a" />
          <stop offset=".35" stopColor="#5a6070" />
          <stop offset="1" stopColor="#0e1016" />
        </linearGradient>
        <filter id="ink-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="ink-haze" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
      </defs>
      <rect width="1200" height="300" fill="url(#ink-sky)" />
      <g filter="url(#ink-haze)" opacity=".85">
        <ellipse cx="300" cy="230" rx="260" ry="90" fill="#06101f" />
        <ellipse cx="560" cy="250" rx="150" ry="60" fill="#0a1a33" />
        <circle cx="980" cy="70" r="120" fill="#8fb4e3" opacity=".45" />
      </g>
      <g filter="url(#ink-soft)">
        <path
          d="M180 262 C 240 236, 330 250, 420 232 S 560 214, 640 226"
          fill="none"
          stroke="#08132a"
          strokeWidth="10"
          strokeLinecap="round"
          opacity=".8"
        />
        <circle cx="660" cy="224" r="16" fill="#08132a" />
        <circle cx="700" cy="244" r="7" fill="#08132a" />
        <circle cx="628" cy="252" r="5" fill="#08132a" />
        <g transform="translate(668 214) rotate(-32)">
          <path d="M0 0 C 22 -30 30 -70 26 -110 L -26 -110 C -30 -70 -22 -30 0 0 Z" fill="url(#ink-gold)" />
          <path d="M0 -4 L 0 -72" stroke="#3b2c10" strokeWidth="3" />
          <circle cx="0" cy="-76" r="6" fill="#3b2c10" />
          <rect x="-34" y="-150" width="68" height="44" rx="6" fill="url(#ink-barrel)" />
          <rect x="-40" y="-168" width="80" height="20" rx="4" fill="url(#ink-gold)" />
          <rect x="-44" y="-560" width="88" height="396" rx="22" fill="url(#ink-barrel)" />
          <rect x="-44" y="-300" width="88" height="10" fill="url(#ink-gold)" opacity=".9" />
        </g>
      </g>
    </svg>
  );
}
