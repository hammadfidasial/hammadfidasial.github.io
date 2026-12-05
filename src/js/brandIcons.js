/**
 * Official colored brand & technical SVG icons for Engineering Domains (#/about).
 * Every icon renders as a crisp 20x20 inline SVG with zero external dependencies.
 */
const BRAND_ICONS = {
  Python: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#3776AB" d="M11.9 2C7.4 2 7.8 3.9 7.8 3.9v2h4.2v.6H6S3 6.1 3 10.6s2.6 4.4 2.6 4.4h1.6v-2.1s-.1-2.6 2.6-2.6h4.1s2.5 0 2.5-2.4V4.5S16.9 2 11.9 2Zm-2 1.5a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z"/>
      <path fill="#FFD43B" d="M12.1 22c4.5 0 4.1-1.9 4.1-1.9v-2H12v-.6h6s3 .4 3-4.1-2.6-4.4-2.6-4.4h-1.6v2.1s.1 2.6-2.6 2.6H10.1s-2.5 0-2.5 2.4v3.4S7.1 22 12.1 22Zm2-1.5a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z"/>
    </svg>
  `,
  'Gemini API': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="gemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#4285F4"/>
          <stop offset="50%" stop-color="#9B72CB"/>
          <stop offset="100%" stop-color="#D96570"/>
        </linearGradient>
      </defs>
      <path fill="url(#gemGrad)" d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10C7.2 11.4 11.4 7.2 12 2Z"/>
    </svg>
  `,
  'RAG & Vector DBs': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" fill="#455CE9" fill-opacity="0.16" stroke="#455CE9" stroke-width="1.6"/>
      <path d="M4.5 5.5v6.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V5.5" stroke="#455CE9" stroke-width="1.6"/>
      <path d="M4.5 12v6.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V12" stroke="#455CE9" stroke-width="1.6"/>
    </svg>
  `,
  'Prompt Engineering': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <rect x="2.5" y="4" width="19" height="16" rx="3.5" fill="#1C1D20"/>
      <path d="m7 9 3.5 3L7 15" stroke="#60A5FA" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M12.5 15h4.5" stroke="#34D399" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `,
  'Agentic AI': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <circle cx="12" cy="5" r="2.6" fill="#455CE9"/>
      <circle cx="5.5" cy="18" r="2.6" fill="#10B981"/>
      <circle cx="18.5" cy="18" r="2.6" fill="#8B5CF6"/>
      <path d="M10.7 7.3 6.8 15.6m6.5-8.3 3.9 8.3M8.2 18h7.6" stroke="#475569" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
  `,
  OCR: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <path d="M4 7V5.5A1.5 1.5 0 0 1 5.5 4H7m10 0h1.5A1.5 1.5 0 0 1 20 5.5V7m0 10v1.5a1.5 1.5 0 0 1-1.5 1.5H17M7 20H5.5A1.5 1.5 0 0 1 4 18.5V17" stroke="#0EA5E9" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M7.5 9.5h9M7.5 12.5h6.5M7.5 15.5h4.5" stroke="#1C1D20" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
  `,
  n8n: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <circle cx="5" cy="12" r="2.4" stroke="#EA4B71" stroke-width="2" fill="#FFF"/>
      <circle cx="12" cy="7.5" r="2.4" stroke="#EA4B71" stroke-width="2" fill="#FFF"/>
      <circle cx="12" cy="16.5" r="2.4" stroke="#EA4B71" stroke-width="2" fill="#FFF"/>
      <circle cx="19" cy="12" r="2.4" stroke="#EA4B71" stroke-width="2" fill="#FFF"/>
      <path d="M7.1 10.8 9.9 8.7m-2.8 4.5 2.8 2.1m4.2-6.6 2.8 2.1m-2.8 4.5 2.8-2.1" stroke="#EA4B71" stroke-width="1.8"/>
    </svg>
  `,
  'Google Apps Script': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" fill="#4285F4"/>
      <path d="m10 9-3 3 3 3m4-6 3 3-3 3" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `,
  'Meta Graph API': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <path d="M4.2 14.4c0-2.9 1.9-6.4 4.3-6.4 2.1 0 3.3 2.5 3.5 3.4.2-.9 1.4-3.4 3.5-3.4 2.4 0 4.3 3.5 4.3 6.4 0 2.1-1.3 3.4-2.9 3.4-1.7 0-2.9-1.4-4.9-5.1-2 3.7-3.2 5.1-4.9 5.1-1.6 0-2.9-1.3-2.9-3.4Z" stroke="#0081FB" stroke-width="2.1" stroke-linejoin="round"/>
    </svg>
  `,
  'WhatsApp Business API': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#25D366" d="M12 2a9.9 9.9 0 0 0-8.5 15l-1.3 4.8 4.9-1.3A9.9 9.9 0 1 0 12 2Z"/>
      <path fill="#FFFFFF" d="M16.4 14.3c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8.9-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.3 0-.4.1-.6l.4-.5c.1-.1.2-.3.2-.4s0-.3 0-.4c-.1-.1-.5-1.3-.7-1.8-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.9 2.3 1 2.5c.1.2 1.7 2.6 4.1 3.6 1.5.6 2.1.7 2.9.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1 0-.1-.2-.2-.4-.3Z"/>
    </svg>
  `,
  Webhooks: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <path d="M12 4a3 3 0 0 1 2.6 4.5L11 14m5.5 1a3 3 0 1 1-3 3H7.5m-1.8-4.5a3 3 0 1 1 5.2-1.5" stroke="#6366F1" stroke-width="1.9" stroke-linecap="round"/>
      <circle cx="12" cy="7" r="1.4" fill="#6366F1"/>
      <circle cx="16.5" cy="18" r="1.4" fill="#6366F1"/>
      <circle cx="7" cy="18" r="1.4" fill="#6366F1"/>
    </svg>
  `,
  'REST APIs': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <path d="M8 6 4 12l4 6M16 6l4 6-4 6M13.5 5l-3 14" stroke="#0EA5E9" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `,
  'Next.js': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#000000"/>
      <path d="M9 16.5V8.2l8.5 10.6M15.2 8.2v5.4" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round"/>
    </svg>
  `,
  React: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="2" fill="#61DAFB"/>
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#00B4D8" stroke-width="1.4"/>
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" stroke="#00B4D8" stroke-width="1.4"/>
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" stroke="#00B4D8" stroke-width="1.4"/>
    </svg>
  `,
  TypeScript: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="#3178C6"/>
      <path fill="#FFFFFF" d="M12.7 11.4H10v7.1H8.2v-7.1H5.5V9.9h7.2v1.5Zm6.6 5.1c0 1.4-1.1 2.2-2.9 2.2-1 0-1.9-.2-2.6-.6v-1.7c.7.5 1.6.8 2.4.8.8 0 1.3-.3 1.3-.8 0-.4-.3-.7-1.4-1.1-1.5-.5-2.3-1.2-2.3-2.5 0-1.4 1.1-2.3 2.8-2.3.9 0 1.7.2 2.3.5l-.5 1.5c-.6-.3-1.2-.5-1.8-.5-.7 0-1.1.3-1.1.7 0 .5.4.7 1.4 1.1 1.6.6 2.4 1.3 2.4 2.6Z"/>
    </svg>
  `,
  JavaScript: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="#F7DF1E"/>
      <path fill="#1C1D20" d="M12.2 16.4c0 1.6-.9 2.4-2.3 2.4-.8 0-1.4-.3-1.8-.8l1.2-1c.2.3.5.5.8.5.4 0 .6-.2.6-.8v-5.2h1.5v4.9Zm6.8.3c0 1.4-1 2.1-2.6 2.1-1 0-1.9-.3-2.5-.9l.9-1.2c.5.5 1 .7 1.6.7.6 0 1-.2 1-.6 0-.4-.3-.6-1.2-.9-1.4-.5-2.2-1-2.2-2.3 0-1.2 1-2.1 2.5-2.1.9 0 1.7.2 2.3.7l-.8 1.2c-.5-.4-.9-.5-1.4-.5-.5 0-.8.2-.8.5s.3.5 1.2.9c1.4.5 2 1.1 2 2.4Z"/>
    </svg>
  `,
  'Tailwind CSS': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#06B6D4" d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.4 10.85 14.54 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.6 7.15 14.46 6 12 6ZM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.4 16.85 9.54 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.6 13.15 9.46 12 7 12Z"/>
    </svg>
  `,
  'Node.js': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#5FA04E" d="M12 2.2 3.5 7.1v9.8L12 21.8l8.5-4.9V7.1L12 2.2Z"/>
      <path fill="#FFFFFF" d="M12.2 15.8c-1.8 0-2.9-.8-3-2h1.4c.1.6.6.9 1.6.9.9 0 1.4-.3 1.4-.9 0-.4-.2-.7-1.5-.9-1.8-.3-2.7-.8-2.7-2.1 0-1.2 1-2 2.6-2 1.7 0 2.7.8 2.8 2h-1.4c-.1-.5-.6-.8-1.4-.8-.8 0-1.2.3-1.2.8 0 .4.3.6 1.5.8 1.9.3 2.7.9 2.7 2.2 0 1.2-1 2-2.8 2Z"/>
    </svg>
  `,
  'GSAP & ScrollTrigger': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#0AE448"/>
      <path fill="#0E100F" d="M12.4 13.3v-2h5.1v5.9h-1.4l-.2-1.1a4.5 4.5 0 0 1-3.4 1.3c-2.8 0-4.8-2-4.8-4.9s2-5 4.9-5c2.2 0 3.9 1.1 4.5 2.9l-1.9.6c-.4-1-1.3-1.6-2.5-1.6-1.8 0-3 1.3-3 3.1 0 1.9 1.2 3.1 3 3.1 1.3 0 2.3-.7 2.6-1.8h-2.9Z"/>
    </svg>
  `,
  Lenis: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <rect x="4" y="3.5" width="16" height="17" rx="8" stroke="#1C1D20" stroke-width="1.8"/>
      <path d="M12 7.5v4.5m0 0-2-2m2 2 2-2" stroke="#455CE9" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `,
  'Framer Motion': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#0055FF" d="M5 3h14v6h-7L5 3Zm0 6h7l7 6H5V9Zm0 6h7v6l-7-6Z"/>
    </svg>
  `,
  HTML5: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#E34F26" d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z"/>
      <path fill="#EF652A" d="M12 4.3v15.4l5.3-1.5L18.5 4.3H12Z"/>
      <path fill="#FFFFFF" d="M7.3 7.3h9.4l-.2 2.1H9.6l.2 2h6.5l-.6 5.5L12 18l-3.7-1.1-.2-2.6h2l.1 1.2 1.8.5 1.8-.5.2-2.1H7.9l-.6-6.1Z"/>
    </svg>
  `,
  CSS3: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#1572B6" d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z"/>
      <path fill="#33A9DC" d="M12 4.3v15.4l5.3-1.5L18.5 4.3H12Z"/>
      <path fill="#FFFFFF" d="M7.4 7.3h9.2l-.2 2H12v.1h4.1l-.2 2h-4v.1h3.8l-.5 5-3.2.9-3.2-.9-.2-2.4h2l.1 1 1.3.4 1.3-.4.2-1.8H8.6l-.2-2h3.6v-.1H8l-.2-2h4.2v-.1H7.6l-.2-1.8Z"/>
    </svg>
  `,
  Vite: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="viteShieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#41D1FF"/>
          <stop offset="100%" stop-color="#BD34FE"/>
        </linearGradient>
        <linearGradient id="viteBoltGrad" x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stop-color="#FFEA83"/>
          <stop offset="10%" stop-color="#FFDD35"/>
          <stop offset="100%" stop-color="#FFA800"/>
        </linearGradient>
      </defs>
      <path fill="url(#viteShieldGrad)" d="M21.4 5.2 12.5 21.1a.6.6 0 0 1-1 0L2.6 5.2a.6.6 0 0 1 .6-.9l8.8 1.6a.6.6 0 0 0 .2 0l8.6-1.6a.6.6 0 0 1 .6.9Z"/>
      <path fill="url(#viteBoltGrad)" d="M16.1 3.1 9.8 4.3a.3.3 0 0 0-.3.3l-.4 6.5a.3.3 0 0 0 .4.3l1.8-.4a.3.3 0 0 1 .4.4l-.5 2.7a.3.3 0 0 0 .4.4l1.1-.3a.3.3 0 0 1 .4.4l-.9 4.2c-.1.3.3.4.5.2l.2-.3 5.5-10.9a.3.3 0 0 0-.3-.5l-1.8.4a.3.3 0 0 1-.4-.4l1.2-4.1a.3.3 0 0 0-.4-.3Z"/>
    </svg>
  `,
  'Three.js': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <path d="M5.2 3.8 19.6 7.9 9.1 18.4 5.2 3.8Z" fill="#455CE9" fill-opacity="0.08" stroke="#1C1D20" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M12.4 5.9 7.2 11.1l7.2 2-2-7.2Zm0 0 2 7.2 5.2-5.2-7.2-2Zm-5.2 5.2 1.9 7.3 5.3-5.3-7.2-2Z" stroke="#455CE9" stroke-width="1.2" stroke-linejoin="round"/>
    </svg>
  `,
  'HTML5 / CSS3': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#E34F26" d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z"/>
      <path fill="#EF652A" d="M12 4.3v15.4l5.3-1.5L18.5 4.3H12Z"/>
      <path fill="#FFFFFF" d="M7.3 7.3h9.4l-.2 2.1H9.6l.2 2h6.5l-.6 5.5L12 18l-3.7-1.1-.2-2.6h2l.1 1.2 1.8.5 1.8-.5.2-2.1H7.9l-.6-6.1Z"/>
    </svg>
  `,
  'Technical SEO / AEO / GEO': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" stroke="#10B981" stroke-width="1.9"/>
      <path d="M15.5 15.5 20 20M7.5 10.5h6M10.5 7.5v6" stroke="#10B981" stroke-width="1.9" stroke-linecap="round"/>
    </svg>
  `,
  'Chrome Manifest V3': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#FBBC05"/>
      <path fill="#EA4335" d="M12 2.5A9.5 9.5 0 0 0 3.7 7.3l4.2 7.2A4.5 4.5 0 0 1 12 7.5h8.4A9.5 9.5 0 0 0 12 2.5Z"/>
      <path fill="#34A853" d="M3.7 7.3A9.5 9.5 0 0 0 11.4 21.5l4.2-7.3A4.5 4.5 0 0 1 7.9 14.5L3.7 7.3Z"/>
      <circle cx="12" cy="12" r="4.3" fill="#FFFFFF"/>
      <circle cx="12" cy="12" r="3.2" fill="#4285F4"/>
    </svg>
  `,
  'Side Panel API': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="2.5" stroke="#4285F4" stroke-width="1.7"/>
      <path d="M14.5 4v16" stroke="#4285F4" stroke-width="1.7"/>
      <rect x="16.2" y="6.8" width="2.8" height="10.4" rx="1" fill="#4285F4" fill-opacity="0.25"/>
    </svg>
  `,
  'Shadow DOM': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" fill="#8B5CF6" fill-opacity="0.2" stroke="#8B5CF6" stroke-width="1.6"/>
      <path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" stroke="#8B5CF6" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
  `,
  Playwright: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#D65348" d="M3.5 6.5c3-.8 6-.8 8.5.4-.4 4.8-2.4 9.5-5.6 10.6C3.4 16.3 2.7 11.1 3.5 6.5Z"/>
      <path fill="#2EAD33" d="M20.5 6.5c-3-.8-6-.8-8.5.4.4 4.8 2.4 9.5 5.6 10.6 3-1.2 3.7-6.4 2.9-11Z"/>
    </svg>
  `,
  'Claude Code': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#D97757"/>
      <path d="M12 6.5v11M6.5 12h11M8.1 8.1l7.8 7.8m0-7.8-7.8 7.8" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
  `,
  Supabase: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#3ECF8E" d="M13.5 21.2c-.5.7-1.6.3-1.6-.6v-7.4h7.5c1.1 0 1.8 1.3 1.1 2.2l-7 5.8Z"/>
      <path fill="#24B47E" d="M10.5 2.8c.5-.7 1.6-.3 1.6.6v7.4H4.6c-1.1 0-1.8-1.3-1.1-2.2l7-5.8Z"/>
    </svg>
  `,
  PostgreSQL: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <path d="M17.2 14.5c1.5-1.2 2.3-3.2 2-5.4-.4-2.8-2.4-4.6-5-4.6-1 0-1.8.3-2.2.6-.4-.3-1.2-.6-2.2-.6-2.6 0-4.6 1.8-5 4.6-.4 2.8.8 5.5 3.1 6.7l.4 2.7c.2 1 1 1.5 1.8 1.5.9 0 1.4-.6 1.5-1.5l.2-2.6h.8l.4 3.5c.1.7.7 1.2 1.4 1.2.8 0 1.4-.6 1.4-1.4v-4.7Z" fill="#336791"/>
      <circle cx="9.6" cy="9.5" r="0.9" fill="#FFFFFF"/>
      <circle cx="14.4" cy="9.5" r="0.9" fill="#FFFFFF"/>
    </svg>
  `,
  Firebase: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#FFA000" d="m5.5 17.5 1.7-11c.1-.7 1-.9 1.4-.3l2.2 4.1L5.5 17.5Z"/>
      <path fill="#F57C00" d="m5.5 17.5 6.8-7.4 2.1-4.1c.3-.6 1.2-.6 1.4.1l2.7 11.4L12 21.3l-6.5-3.8Z"/>
      <path fill="#FFCA28" d="m5.5 17.5 8-7.8 5 7.8-6.5 3.8-6.5-3.8Z"/>
    </svg>
  `,
  'Cloudflare Workers & D1': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#F38020" d="M17.6 16.5H6.2a3.3 3.3 0 0 1-.4-6.6 5.2 5.2 0 0 1 9.9-1.5 3.7 3.7 0 0 1 4.6 3.5 3.7 3.7 0 0 1-2.7 4.6Z"/>
      <path fill="#FAAE40" d="M19.3 16.5h-4.7l1.2-3.4c.3-.8 1.2-1.3 2.1-1.3h1.6a2.3 2.3 0 0 1-.2 4.7Z"/>
    </svg>
  `,
  Vercel: `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#000000" d="M12 4 21 19.5H3L12 4Z"/>
    </svg>
  `,
  'Docker & Git': `
    <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#2496ED" d="M13 6h2.2v2.1H13V6Zm-2.8 0h2.2v2.1h-2.2V6Zm0 2.7h2.2v2.1h-2.2V8.7Zm-2.8 0h2.2v2.1H7.4V8.7Zm5.6 0h2.2v2.1H13V8.7Zm8.4 2.1c-.4-.3-1.4-.4-2.1-.2-.1-.9-.7-1.7-1.5-2.3l-.3-.2-.2.3c-.4.6-.5 1.7-.1 2.4-.5.3-1.5.4-2 .4H3.4l-.1.4c-.3 1.8.1 3.7 1.3 5 1.3 1.4 3.3 2 5.8 2 4.9 0 8.8-2.2 10.6-6.2.8 0 2.4.1 3.2-1.2l.1-.2-.9-.4Z"/>
    </svg>
  `,
};

export function renderBrandIcon(name) {
  return (
    BRAND_ICONS[name] ||
    `<svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8" stroke="#455CE9" stroke-width="1.8"/>
    </svg>`
  );
}
