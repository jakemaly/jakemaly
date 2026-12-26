// Authentic 2015 OS X Yosemite flat-skeuomorphic SVG icons + Jake's custom native apps
// Crisp at Retina scale for Dock, Finder, Spotlight, and Desktop icons.

export const DOCK_ICONS = {
  finder: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="fi-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#48b9ff"/><stop offset="1" stop-color="#1476f0"/></linearGradient>
      <linearGradient id="fi-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7fbff"/><stop offset="1" stop-color="#d7e6f7"/></linearGradient>
      <clipPath id="fi-c"><rect x="4" y="4" width="56" height="56" rx="12.5"/></clipPath>
    </defs>
    <g clip-path="url(#fi-c)">
      <rect x="4" y="4" width="56" height="56" fill="url(#fi-r)"/>
      <path d="M4 4H35.5C32.2 14.5 29.8 25.5 29.2 35.5H36C34.5 44.5 34.2 52.5 35.5 60H4V4Z" fill="url(#fi-l)"/>
      <path d="M35.5 4C32.2 14.5 29.8 25.5 29.2 35.5H36C34.5 44.5 34.2 52.5 35.5 60" stroke="rgba(16,58,118,0.22)" stroke-width="1.3"/>
      <rect x="19" y="20" width="3.5" height="9" rx="1.75" fill="#10315c"/>
      <rect x="41.5" y="20" width="3.5" height="9" rx="1.75" fill="#10315c"/>
      <path d="M16.5 41.5C21.5 47.2 27.2 49.5 32.5 49.5C37.8 49.5 43.2 47.2 47.5 41.5" stroke="#10315c" stroke-width="3.2" stroke-linecap="round"/>
    </g>
    <rect x="4.6" y="4.6" width="54.8" height="54.8" rx="12" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"/>
  </svg>`,

  safari: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sf-bg" x1="32" y1="5" x2="32" y2="59" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#35b7ff"/><stop offset="1" stop-color="#176be6"/></linearGradient>
      <linearGradient id="sf-rim" x1="32" y1="2" x2="32" y2="62" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd5de"/></linearGradient>
    </defs>
    <circle cx="32" cy="32" r="29" fill="url(#sf-rim)"/>
    <circle cx="32" cy="32" r="25.5" fill="url(#sf-bg)"/>
    <g stroke="rgba(255,255,255,0.72)" stroke-width="1.25" stroke-linecap="round">
      <line x1="32" y1="9.5" x2="32" y2="14"/>
      <line x1="32" y1="50" x2="32" y2="54.5"/>
      <line x1="9.5" y1="32" x2="14" y2="32"/>
      <line x1="50" y1="32" x2="54.5" y2="32"/>
      <line x1="16.1" y1="16.1" x2="19" y2="19"/>
      <line x1="45" y1="45" x2="47.9" y2="47.9"/>
      <line x1="47.9" y1="16.1" x2="45" y2="19"/>
      <line x1="19" y1="45" x2="16.1" y2="47.9"/>
    </g>
    <polygon points="46.5,17.5 35.6,35.6 28.4,28.4" fill="#ff473d"/>
    <polygon points="17.5,46.5 28.4,28.4 35.6,35.6" fill="#f7f9fc"/>
    <circle cx="32" cy="32" r="2.2" fill="#d9dfe8"/>
  </svg>`,

  stack: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="st-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#2b3142"/>
        <stop offset="1" stop-color="#141720"/>
      </linearGradient>
      <linearGradient id="st-top" x1="16" y1="14" x2="48" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#8fb6ff"/>
        <stop offset="1" stop-color="#4e7cf6"/>
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="56" height="56" rx="13" fill="url(#st-bg)"/>
    <rect x="4.7" y="4.7" width="54.6" height="54.6" rx="12.3" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>
    <path d="M16 41L32 49L48 41" stroke="rgba(255,255,255,0.34)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M16 33L32 41L48 33" stroke="rgba(166,198,255,0.7)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <polygon points="32,14 48,23 32,32 16,23" fill="url(#st-top)"/>
    <circle cx="32" cy="23" r="3" fill="#ffffff"/>
  </svg>`,

  ghostty: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gh-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#474d5c"/><stop offset="1" stop-color="#22252e"/></linearGradient>
      <linearGradient id="gh-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1d24"/><stop offset="1" stop-color="#0f1116"/></linearGradient>
      <linearGradient id="gh-sp" x1="18" y1="14" x2="46" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e9effc"/><stop offset="1" stop-color="#a8bdf0"/></linearGradient>
    </defs>
    <rect x="4" y="4" width="56" height="56" rx="13" fill="url(#gh-rim)"/>
    <rect x="7" y="7" width="50" height="50" rx="10" fill="url(#gh-in)"/>
    <path d="M20 33C20 23.8 25.2 18 32 18C38.8 18 44 23.8 44 33V45.5C44 46.6 42.7 47.2 41.8 46.5L38.3 43.8L34.7 46.6C33.9 47.2 32.8 47.2 32 46.5L28.5 43.8L25 46.5C24.1 47.2 22.8 46.6 22.8 45.5L20 43.5V33Z" fill="url(#gh-sp)"/>
    <path d="M25.5 29.5L29.5 32.2L25.5 34.8" stroke="#161821" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="32.5" y="33.3" width="6.2" height="2.3" rx="1" fill="#161821"/>
  </svg>`,

  games: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gm-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3344"/><stop offset="1" stop-color="#191d28"/></linearGradient>
    </defs>
    <rect x="4" y="4" width="56" height="56" rx="13" fill="url(#gm-bg)"/>
    <rect x="4.7" y="4.7" width="54.6" height="54.6" rx="12.3" stroke="rgba(255,255,255,0.2)" stroke-width="1.2"/>
    <!-- Isometric Minecraft Grass Block -->
    <polygon points="32,14 48,23 32,32 16,23" fill="#6ab53e"/>
    <polygon points="16,23 32,32 32,50 16,41" fill="#7c5332"/>
    <polygon points="48,23 32,32 32,50 48,41" fill="#5e3e24"/>
    <polygon points="16,23 32,32 32,37 26,33.5 23,36 19,31.5 16,30" fill="#55972f"/>
    <polygon points="48,23 32,32 32,37 38,33.5 42,36 45,31.5 48,30" fill="#467d26"/>
  </svg>`,

  notes: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="nt-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd54d"/><stop offset="1" stop-color="#f2b21c"/></linearGradient>
      <clipPath id="nt-c"><rect x="6" y="4" width="52" height="56" rx="10"/></clipPath>
    </defs>
    <g clip-path="url(#nt-c)">
      <rect x="6" y="4" width="52" height="56" fill="#fcfaf2"/>
      <rect x="6" y="4" width="52" height="16" fill="url(#nt-top)"/>
      <line x1="6" y1="20" x2="58" y2="20" stroke="#d59f28" stroke-width="1.2" stroke-dasharray="2 2"/>
      <line x1="12" y1="30" x2="52" y2="30" stroke="#e4decb" stroke-width="1.4"/>
      <line x1="12" y1="39" x2="52" y2="39" stroke="#e4decb" stroke-width="1.4"/>
      <line x1="12" y1="48" x2="44" y2="48" stroke="#e4decb" stroke-width="1.4"/>
    </g>
    <rect x="6.6" y="4.6" width="50.8" height="54.8" rx="9.4" stroke="rgba(0,0,0,0.14)" stroke-width="1.2"/>
  </svg>`,

  preview: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="7" y="7" width="44" height="48" rx="4" transform="rotate(-5 29 31)" fill="#ffffff" stroke="#cfd5de" stroke-width="1.4"/>
    <rect x="11" y="12" width="36" height="32" rx="2" transform="rotate(-5 29 28)" fill="#5998d6"/>
    <path d="M13 40L24 27L33 36L39 30L48 39L48 43L13 46Z" fill="#2c4966"/>
    <circle cx="38" cy="21" r="4" fill="#ffe18c"/>
    <circle cx="43" cy="41" r="11" fill="rgba(235,247,255,0.65)" stroke="#6c7582" stroke-width="3.2"/>
    <line x1="51.2" y1="49.2" x2="59" y2="57" stroke="#4a5059" stroke-width="5" stroke-linecap="round"/>
  </svg>`,

  activity: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ac-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#222a33"/><stop offset="1" stop-color="#11161c"/></linearGradient>
    </defs>
    <rect x="4" y="6" width="56" height="52" rx="10" fill="#d9dde3"/>
    <rect x="7" y="9" width="50" height="46" rx="7" fill="url(#ac-bg)"/>
    <g stroke="rgba(76,224,132,0.18)" stroke-width="1">
      <line x1="7" y1="20" x2="57" y2="20"/>
      <line x1="7" y1="32" x2="57" y2="32"/>
      <line x1="7" y1="44" x2="57" y2="44"/>
      <line x1="20" y1="9" x2="20" y2="55"/>
      <line x1="32" y1="9" x2="32" y2="55"/>
      <line x1="44" y1="9" x2="44" y2="55"/>
    </g>
    <path d="M10 35H20L25 22L31 44L37 18L42 35H54" stroke="#4ce084" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  projects: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="fd-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ec8f8"/><stop offset="1" stop-color="#489ee8"/></linearGradient>
      <linearGradient id="fd-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5db2ef"/><stop offset="1" stop-color="#3c8cd6"/></linearGradient>
    </defs>
    <path d="M6 16C6 13.2 8.2 11 11 11H24.5L29 16H53C55.8 16 58 18.2 58 21V24H6V16Z" fill="url(#fd-t)"/>
    <rect x="5" y="19" width="54" height="36" rx="5.5" fill="url(#fd-b)"/>
    <line x1="6" y1="23" x2="58" y2="23" stroke="rgba(255,255,255,0.35)" stroke-width="1.2"/>
    <path d="M24 34L29 38L24 42M33 42H40" stroke="rgba(16,65,120,0.45)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
};

export const DESKTOP_FILE_ICONS = {
  md: `<svg viewBox="0 0 48 56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 4C6 2.9 6.9 2 8 2H31L42 13V52C42 53.1 41.1 54 40 54H8C6.9 54 6 53.1 6 52V4Z" fill="#fafbfd" stroke="rgba(0,0,0,0.22)" stroke-width="1.2"/>
    <path d="M31 2V13H42" fill="#e2e6ed"/>
    <rect x="12" y="21" width="24" height="2.4" rx="1" fill="#8b95a5"/>
    <rect x="12" y="27" width="19" height="2.4" rx="1" fill="#b4bcc8"/>
    <rect x="12" y="33" width="22" height="2.4" rx="1" fill="#b4bcc8"/>
    <rect x="11" y="41" width="26" height="8" rx="2" fill="#2c3e50"/>
    <text x="24" y="47" text-anchor="middle" fill="#fff" font-family="ui-monospace,monospace" font-size="6.5" font-weight="700">MD</text>
  </svg>`,

  pdf: `<svg viewBox="0 0 48 56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 4C6 2.9 6.9 2 8 2H31L42 13V52C42 53.1 41.1 54 40 54H8C6.9 54 6 53.1 6 52V4Z" fill="#fff" stroke="rgba(0,0,0,0.22)" stroke-width="1.2"/>
    <path d="M31 2V13H42" fill="#f1d5d5"/>
    <rect x="12" y="19" width="14" height="3" rx="1" fill="#222"/>
    <rect x="12" y="25" width="24" height="2" rx="1" fill="#aeb5c0"/>
    <rect x="12" y="30" width="21" height="2" rx="1" fill="#aeb5c0"/>
    <rect x="12" y="35" width="18" height="2" rx="1" fill="#aeb5c0"/>
    <rect x="11" y="41" width="26" height="8" rx="2" fill="#d93829"/>
    <text x="24" y="47" text-anchor="middle" fill="#fff" font-family="ui-monospace,monospace" font-size="6.5" font-weight="700">PDF</text>
  </svg>`,

  folder: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="dfd-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ec8f8"/><stop offset="1" stop-color="#489ee8"/></linearGradient>
      <linearGradient id="dfd-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5db2ef"/><stop offset="1" stop-color="#3c8cd6"/></linearGradient>
    </defs>
    <path d="M6 16C6 13.2 8.2 11 11 11H24.5L29 16H53C55.8 16 58 18.2 58 21V24H6V16Z" fill="url(#dfd-t)"/>
    <rect x="5" y="19" width="54" height="36" rx="5.5" fill="url(#dfd-b)"/>
    <line x1="6" y1="23" x2="58" y2="23" stroke="rgba(255,255,255,0.35)" stroke-width="1.2"/>
    <path d="M24 34L29 38L24 42M33 42H40" stroke="rgba(16,65,120,0.45)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  stack: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="4" width="48" height="48" rx="11" fill="#1b202c" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>
    <path d="M15 36L28 43L41 36" stroke="rgba(255,255,255,0.36)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M15 29L28 36L41 29" stroke="rgba(162,194,255,0.75)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    <polygon points="28,13 41,20.5 28,28 15,20.5" fill="#5e8bf8"/>
  </svg>`,

  games: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="4" width="48" height="48" rx="11" fill="#212634" stroke="rgba(255,255,255,0.25)" stroke-width="1.2"/>
    <polygon points="28,12 42,20 28,28 14,20" fill="#6ab53e"/>
    <polygon points="14,20 28,28 28,44 14,36" fill="#7c5332"/>
    <polygon points="42,20 28,28 28,44 42,36" fill="#5e3e24"/>
    <polygon points="14,20 28,28 28,32.5 21,28.5 14,26" fill="#52932e"/>
    <polygon points="42,20 28,28 28,32.5 35,28.5 42,26" fill="#437824"/>
  </svg>`,
};
