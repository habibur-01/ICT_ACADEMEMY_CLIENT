export function AuthIllustration() {
  return (
    <svg
      className="w-full max-w-[280px] lg:max-w-[390px] h-auto my-1 mx-auto block"
      viewBox="0 0 420 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="screenGrad" x1="64" y1="48" x2="344" y2="232" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1c2559" />
          <stop offset="1" stopColor="#0f1538" />
        </linearGradient>
        <linearGradient id="accentGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a90ff" />
          <stop offset="1" stopColor="#e5322d" />
        </linearGradient>
        <linearGradient id="okGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#16a05f" />
          <stop offset="1" stopColor="#34d399" />
        </linearGradient>
      </defs>

      <circle cx="215" cy="145" r="115" fill="#3a3fd8" fillOpacity="0.22" />
      <circle cx="315" cy="85" r="56" fill="#e5322d" fillOpacity="0.16" />

      <rect x="64" y="48" width="276" height="182" rx="16" fill="url(#screenGrad)" stroke="#ffffff2e" strokeWidth="1.5" />
      <path d="M64 64C64 55.1634 71.1634 48 80 48H324C332.837 48 340 55.1634 340 64V78H64V64Z" fill="#ffffff0f" />
      <circle cx="84" cy="63" r="4" fill="#ff6b66" />
      <circle cx="98" cy="63" r="4" fill="#fbbf24" />
      <circle cx="112" cy="63" r="4" fill="#34d399" />
      <rect x="148" y="58" width="120" height="10" rx="5" fill="#ffffff1f" />

      <rect x="82" y="92" width="148" height="92" rx="10" fill="#25306e" stroke="#ffffff1f" />
      <circle cx="156" cy="133" r="18" fill="#e5322d" />
      <path d="M151 125L165 133L151 141V125Z" fill="#ffffff" />
      <rect x="92" y="164" width="90" height="6" rx="3" fill="#ffffff38" />
      <rect x="92" y="164" width="52" height="6" rx="3" fill="#ff6b66" />
      <rect x="92" y="101" width="38" height="15" rx="7.5" fill="#e5322d" />
      <circle cx="101" cy="108.5" r="2.5" fill="#fff" />
      <text x="108" y="112" fill="#fff" fontSize="8" fontWeight="700" fontFamily="sans-serif">LIVE</text>

      <rect x="82" y="194" width="148" height="22" rx="6" fill="#ffffff0d" />
      <text x="93" y="209" fill="#7a90ff" fontSize="10" fontWeight="700" fontFamily="monospace">&lt;ICT /&gt;</text>
      <rect x="145" y="202" width="72" height="6" rx="3" fill="#ffffff29" />

      <rect x="242" y="92" width="82" height="124" rx="10" fill="#ffffff0d" stroke="#ffffff1a" />
      <text x="252" y="111" fill="#ffffffcc" fontSize="9" fontWeight="700" fontFamily="sans-serif">Progress</text>
      <circle cx="283" cy="145" r="22" stroke="#ffffff1f" strokeWidth="6" />
      <circle
        cx="283"
        cy="145"
        r="22"
        stroke="url(#okGrad)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="112 140"
        transform="rotate(-90 283 145)"
      />
      <text x="283" y="149" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700" fontFamily="sans-serif">92%</text>
      <rect x="254" y="182" width="58" height="6" rx="3" fill="#ffffff2e" />
      <rect x="260" y="194" width="46" height="6" rx="3" fill="#ffffff1f" />

      <g transform="translate(26 178)">
        <rect width="120" height="58" rx="12" fill="#171b31" stroke="#7a90ff66" strokeWidth="1.2" />
        <circle cx="26" cy="29" r="14" fill="#16a05f26" />
        <path d="M20 29L24 33L33 24" stroke="#34d399" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <text x="48" y="25" fill="#fff" fontSize="10" fontWeight="700" fontFamily="sans-serif">MCQ Test</text>
        <text x="48" y="40" fill="#9aa2c4" fontSize="9" fontFamily="sans-serif">A+ Ready · 25/25</text>
      </g>

      <g transform="translate(268 24)">
        <rect width="128" height="54" rx="12" fill="#171b31" stroke="#ff6b6666" strokeWidth="1.2" />
        <rect x="12" y="13" width="28" height="28" rx="8" fill="url(#accentGrad)" />
        <path d="M21 27H31M26 22V32" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
        <text x="48" y="25" fill="#fff" fontSize="10" fontWeight="700" fontFamily="sans-serif">24/7 Mentor</text>
        <text x="48" y="39" fill="#9aa2c4" fontSize="9" fontFamily="sans-serif">Instant Doubt Solve</text>
      </g>

      <circle cx="48" cy="96" r="4" fill="#7a90ff" fillOpacity="0.7" />
      <circle cx="378" cy="186" r="5" fill="#ff6b66" fillOpacity="0.7" />
      <circle cx="356" cy="242" r="3" fill="#34d399" fillOpacity="0.8" />
    </svg>
  );
}
