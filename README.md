<div align="center">

<a href="https://hammadfidasial.github.io/">
  <img src="./docs/readme/banner.svg" alt="Hammad Hussain — AI-Assisted Full-Stack Developer & AI Automation Specialist Banner" width="100%" />
</a>

<br />
<br />

[![Live Site](https://img.shields.io/badge/Live_Site-hammadfidasial.github.io-455CE9?style=for-the-badge&logo=googlechrome&logoColor=white)](https://hammadfidasial.github.io/)
[![Deploy Status](https://github.com/hammadfidasial/hammadfidasial.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/hammadfidasial/hammadfidasial.github.io/actions/workflows/deploy.yml)
![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?style=flat-square&logo=vite&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3.15-0AE448?style=flat-square&logo=greensock&logoColor=111215)
![Three.js](https://img.shields.io/badge/Three.js-0.187-1C1D20?style=flat-square&logo=threedotjs&logoColor=white)
![Lenis](https://img.shields.io/badge/Lenis-Smooth_Scroll-455CE9?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

<p>
  <strong>
    <a href="https://hammadfidasial.github.io/">Live Portfolio</a>
    &nbsp;&middot;&nbsp;
    <a href="https://hammadfidasial.github.io/#/work">Work (14 Projects)</a>
    &nbsp;&middot;&nbsp;
    <a href="https://hammadfidasial.github.io/#/about">About &amp; Stack</a>
    &nbsp;&middot;&nbsp;
    <a href="https://hammadfidasial.github.io/#/credentials">Credentials (21)</a>
    &nbsp;&middot;&nbsp;
    <a href="https://hammadfidasial.github.io/#/contact">Contact</a>
  </strong>
</p>

</div>

---

## Visual Showcase

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://hammadfidasial.github.io/#/">
        <img src="./docs/readme/01-hero-desktop.png" alt="Desktop Editorial Hero Section" width="100%" />
      </a>
      <p align="center"><strong>Editorial Hero &amp; Kinetic Marquee</strong></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://hammadfidasial.github.io/#/">
        <img src="./docs/readme/02-multan-globe.png" alt="Interactive 3D Multan Earth Globe Modal" width="100%" />
      </a>
      <p align="center"><strong>Interactive 3D NASA Blue Marble Multan Globe</strong></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://hammadfidasial.github.io/#/">
        <img src="./docs/readme/03-selected-projects.png" alt="Dual-Lane Selected Projects Showcase" width="100%" />
      </a>
      <p align="center"><strong>Dual-Lane Selected Projects Showcase</strong></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://hammadfidasial.github.io/#/work">
        <img src="./docs/readme/04-work-page.png" alt="Filterable 14-Project Work Archive" width="100%" />
      </a>
      <p align="center"><strong>Filterable 14-Project Archive &amp; Hover Preview</strong></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://hammadfidasial.github.io/#/about">
        <img src="./docs/readme/05-about-domains.png" alt="Expandable Engineering Domains with Colored Brand SVGs" width="100%" />
      </a>
      <p align="center"><strong>Expandable Engineering Domains with 37 Brand SVGs</strong></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://hammadfidasial.github.io/#/">
        <img src="./docs/readme/06-mobile-preview.png" alt="Mobile Responsive Home Hero View" width="100%" />
      </a>
      <p align="center"><strong>Mobile-First Responsive Experience</strong></p>
    </td>
  </tr>
</table>

---

## Key Features & Motion Architecture

- **Multi-View Hash SPA + Theme-Matched Status Pages**: Smooth navigation across **Home** (`#/`), **Work** (`#/work`), **About** (`#/about`), **Services** (`#/services`), **Credentials** (`#/credentials`), **Contact** (`#/contact`), **Success** (`#/success`), in-app **404** fallback, and standalone GitHub Pages [`public/404.html`](./public/404.html).
- **Interactive 3D Multan Earth Globe**: Draggable WebGL globe built with Three.js using [`earth-day.jpg`](./public/images/earth-day.jpg), studio lighting, live avatar marker anchored to Multan (`30.1575° N, 71.5249° E`), and one-click `"Back to Multan"` re-centering.
- **Curved SVG Transitions & Drawer Scroll Lock**: Session-scoped greeting preloader (`Hello` &rarr; `Assalam-o-Alaikum` &rarr; `Bonjour` &rarr; `Ciao` &rarr; `Olá` &rarr; `Hallo`), curved `#141517` route page-wipes, curved side drawer with Lenis + native scroll locking, and a ScrollTrigger-flattened curved dark footer.
- **Clamped Magnetic Controls & Motion Preference**: Non-overshooting `gsap.quickTo` magnetic hover buttons with `#455CE9` bottom-to-top circular fills, velocity-reactive hero marquee, opposite-scrolling dual project lanes, and a `localStorage`-persisted **`Pause motion`** toggle paired with a live Asia/Karachi (`PKT`) clock.
- **Technical SEO, AEO & GEO Optimization**: Canonical URL metadata, SVG favicon, Open Graph & Twitter cards, structured JSON-LD schema (`Person`, `WebSite`, `ProfilePage`), [`robots.txt`](./public/robots.txt), [`sitemap.xml`](./public/sitemap.xml), and [`llms.txt`](./public/llms.txt).

---

## Tech Stack & Repository Structure

**Core Stack:** Vite `8` &middot; HTML5 / CSS3 / Vanilla ES Modules &middot; Tailwind CSS `4` &middot; GSAP &amp; ScrollTrigger `3` &middot; Lenis `1` &middot; Three.js

```text
hammadfidasial.github.io/
├── .github/workflows/
│   └── deploy.yml              # Build & deploy dist/ to GitHub Pages on push to main
├── docs/readme/
│   ├── banner.svg              # 1280x360 dark-editorial hero SVG banner
│   ├── 01-hero-desktop.png     # Live Home Hero capture (1440x900)
│   ├── 02-multan-globe.png     # Live 3D Multan Globe modal capture (1440x900)
│   ├── 03-selected-projects.png# Selected Projects dual-lane showcase (1440x900)
│   ├── 04-work-page.png        # 14-project archive & filters capture (1440x900)
│   ├── 05-about-domains.png    # Engineering Domains SVG grid capture (1440x900)
│   └── 06-mobile-preview.png   # Mobile Home Hero capture (390x844)
├── public/
│   ├── images/                 # Hero cutout, Earth texture, and .webp project heroes
│   ├── 404.html                # Standalone branded GitHub Pages 404 page
│   ├── favicon.svg             # Crisp geometric monogram favicon
│   ├── icons.svg               # Shared SVG symbol sprite
│   ├── llms.txt                # AI crawler / GEO profile summary
│   ├── robots.txt              # Search & crawler directives
│   └── sitemap.xml             # Canonical XML sitemap
├── src/
│   ├── data/portfolioData.js   # Centralized routes, 14 projects, 21 credentials & domains
│   ├── js/
│   │   ├── brandIcons.js       # 37 colored brand/technical SVG icons
│   │   ├── drawer.js           # Curved navigation drawer & scroll-lock controller
│   │   ├── footer.js           # Curved footer animation, live PKT clock & Pause motion
│   │   ├── globeModal.js       # Three.js 3D Earth & Multan beacon projection
│   │   ├── homeAnimations.js   # Intro reveal, Services blue flood & Selected Projects scrub
│   │   ├── magnetic.js         # Clamped magnetic pointer & #455CE9 fill controller
│   │   ├── marquee.js          # Seamless scroll-velocity hero marquee loop
│   │   ├── mockups.js          # Real .webp hero previews & fallback card frames
│   │   ├── pageWipe.js         # Curved SVG overlay between hash route changes
│   │   ├── preloader.js        # First-visit greeting sweep transition
│   │   ├── render.js           # Route & core shell HTML templates
│   │   ├── router.js           # Hash SPA router (#/, #/work, #/about, ..., #/success, 404)
│   │   ├── subPages.js         # About accordions, Services prefill, Credentials & Contact form
│   │   └── workPage.js         # Category filters, List/Grid toggle, preview cursor & modal
│   ├── main.js                 # App entry point, Lenis ticker & module wiring
│   └── style.css               # Fluid typography tokens & component utility styles
├── index.html                  # Metadata, JSON-LD schema & root mount
├── package.json                # Project scripts & runtime dependencies
└── vite.config.js              # Vite + Tailwind v4 plugin configuration
```

---

## Quick Local Setup & Deployment

```bash
git clone https://github.com/hammadfidasial/hammadfidasial.github.io.git
cd hammadfidasial.github.io
npm install
npm run dev
```

Build the production bundle locally:

```bash
npm run build
```

**Automated GitHub Pages Deployment:** Pushing to `main` triggers [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml), which installs dependencies via `npm ci`, runs `npm run build`, uploads `dist/` as a Pages artifact, and publishes live to `https://hammadfidasial.github.io/` via `actions/deploy-pages@v4`.

---

## Contact & Connect

- **Location:** Multan, Pakistan (`Asia/Karachi` · `PKT`)
- **Email:** [hammadfida1@gmail.com](mailto:hammadfida1@gmail.com)
- **Phone / WhatsApp:** [+92 339 5121005](https://wa.me/923395121005)
- **GitHub:** [github.com/hammadfidasial](https://github.com/hammadfidasial)
- **LinkedIn:** [linkedin.com/in/maharhammadhussainsial](https://www.linkedin.com/in/maharhammadhussainsial/)
- **Instagram:** [instagram.com/maharhammadhussainsial](https://www.instagram.com/maharhammadhussainsial/)

---

© 2026 Hammad Hussain. All rights reserved. Personal branding, portraits, and portfolio source are copyrighted and may not be redistributed or reused without written permission.
