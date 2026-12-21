import { portfolioData } from '../data/portfolioData.js';
import { renderProjectMockup } from './mockups.js';
import { renderBrandIcon } from './brandIcons.js';

function resolveAssetPath(assetPath) {
  if (!assetPath) return '';
  const str = String(assetPath).trim();
  if (/^https:\/\//.test(str)) return str;
  if (/^(javascript|vbscript|data|http):/i.test(str)) return '';
  const clean = str.replace(/^(\.?\/)+/, '');
  const base = import.meta.env.BASE_URL || './';
  return `${base.endsWith('/') ? base : `${base}/`}${clean}`;
}

function sanitizeUrl(url, { allowMailto = false } = {}) {
  const str = String(url ?? '').trim();
  if (!str) return '#';
  if (/^(#\/|\.\/|\/|https:\/\/)/.test(str)) return str;
  if (allowMailto && /^mailto:/i.test(str)) return str;
  return '#';
}

function sanitizeHexColor(value, fallback = '#1C1D20') {
  const str = String(value ?? '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(str) ? str : fallback;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderMiniEarthSphere() {
  const earthUrl = resolveAssetPath('./images/earth-mini.webp');
  return `
    <span
      class="mini-earth-sphere"
      style="background-image: url('${escapeHtml(earthUrl)}');"
      aria-hidden="true"
    ></span>
  `;
}

function renderTopNavbar(tone = 'hero') {
  const { profile, routes, navRouteKeys } = portfolioData;
  const textColor = tone === 'light' ? 'text-[#1C1D20]' : 'text-white';

  return `
    <nav
      aria-label="Primary navigation"
      class="relative z-20 w-full flex items-center justify-between px-4 sm:px-10 md:px-12 pt-6 sm:pt-8 ${textColor}"
    >
      <a
        href="${escapeHtml(routes.home.hash)}"
        data-route="home"
        data-magnetic
        data-magnetic-strength="0.25"
        class="brand-trigger group inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-base font-normal tracking-normal shrink-0"
      >
        <span class="inline-block transition-transform duration-500 group-hover:rotate-[360deg]">©</span>
        <span data-magnetic-text class="brand-swap-wrap tracking-normal">
          <span class="brand-swap-primary">${escapeHtml(profile.brand)}</span>
          <span class="brand-swap-secondary" aria-hidden="true">${escapeHtml(profile.brandHover)}</span>
        </span>
      </a>

      <div class="flex items-center gap-3 sm:gap-8 text-xs sm:text-base font-normal tracking-normal">
        ${navRouteKeys
          .map((key) => {
            const r = routes[key];
            return `
              <a
                href="${escapeHtml(r.hash)}"
                data-route="${escapeHtml(r.key)}"
                data-route-indicator
                data-magnetic
                data-magnetic-strength="0.28"
                class="nav-dot-link py-1 tracking-normal"
              >
                <span data-magnetic-text>${escapeHtml(r.label)}</span>
              </a>
            `;
          })
          .join('')}
      </div>
    </nav>
  `;
}

function renderProjectCard(project) {
  const safeExternalUrl = project.url ? sanitizeUrl(project.url) : '';
  const hasExternalUrl = Boolean(safeExternalUrl && safeExternalUrl !== '#');
  const linkAttrs = hasExternalUrl
    ? `href="${escapeHtml(safeExternalUrl)}" target="_blank" rel="noopener noreferrer"`
    : `href="#/work" data-route="work"`;
  const hoverLabel = hasExternalUrl ? 'View project ↗' : 'View details →';

  return `
    <a
      ${linkAttrs}
      class="project-card group block flex-1 min-w-0"
    >
      <div class="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-white/10 bg-[#1B1D24]">
        <div class="project-mockup-wrap w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          ${renderProjectMockup(project.mockupType, project)}
        </div>
        <div class="project-scrim pointer-events-none absolute inset-0 bg-black/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
        <div class="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span class="project-hover-pill opacity-0 scale-90 transition-[opacity,transform] duration-300 group-hover:opacity-100 group-hover:scale-100 px-5 py-2.5 rounded-full bg-[#1C1D20]/90 border border-white/20 text-white text-xs sm:text-sm font-normal backdrop-blur-md shadow-xl">
            ${hoverLabel}
          </span>
        </div>
      </div>

      <div class="mt-4 flex flex-wrap items-baseline justify-between gap-2 px-0.5">
        <h3 class="text-base sm:text-lg font-medium tracking-tight text-white">
          ${escapeHtml(project.title)}
        </h3>
        <span class="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-white/50">
          ${escapeHtml(project.category)}
        </span>
      </div>
    </a>
  `;
}

/**
 * Renders the persistent Phase 1 core shell.
 */
export function renderShell() {
  const app = document.getElementById('app');
  if (!app) return;

  const { profile, routes, drawerRouteKeys } = portfolioData;
  const globeAvatarSrc = resolveAssetPath(profile.globeAvatar || profile.heroImage);
  const contactAvatarSrc = resolveAssetPath(profile.contactAvatar || profile.heroImage);
  const globe = profile.multanGlobe;

  app.innerHTML = `
    <!-- 1. Curved SVG Preloader -->
    <div id="preloader" class="preloader-overlay pointer-events-auto" role="status" aria-label="Loading">
      <svg id="preloader-svg" class="preloader-svg" preserveAspectRatio="none" aria-hidden="true">
        <path id="preloader-path" fill="#141517"></path>
      </svg>
      <div class="relative z-10 flex items-center gap-3.5 px-6 text-white">
        <span class="w-2.5 h-2.5 rounded-full bg-white inline-block"></span>
        <span id="preloader-text" class="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight"></span>
      </div>
    </div>

    <!-- 2. Curved SVG Route Page-Wipe -->
    <div id="page-wipe" class="page-wipe-overlay hidden pointer-events-auto" aria-hidden="true">
      <svg id="page-wipe-svg" class="page-wipe-svg" preserveAspectRatio="none" aria-hidden="true">
        <path id="page-wipe-path" fill="#141517"></path>
      </svg>
      <div id="page-wipe-label-wrap" class="relative z-10 flex items-center gap-3.5 px-6 text-white">
        <span class="w-2.5 h-2.5 rounded-full bg-white inline-block"></span>
        <span id="page-wipe-label" class="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight"></span>
      </div>
    </div>

    <!-- 3. Floating Magnetic Hamburger & Curved Right Drawer -->
    <button
      id="floating-burger"
      type="button"
      data-magnetic
      data-magnetic-strength="0.45"
      aria-label="Toggle navigation menu"
      aria-expanded="false"
      aria-controls="nav-drawer"
      class="magnetic-fill-btn fixed top-6 right-6 md:top-8 md:right-8 z-50 w-16 h-16 md:w-20 md:h-20 rounded-full bg-[#1C1D20] border border-white/15 text-white shadow-xl cursor-pointer overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
    >
      <span class="btn-fill"></span>
      <span data-magnetic-text class="burger-lines"></span>
    </button>

    <div
      id="drawer-backdrop"
      style="background: rgba(0, 0, 0, 0.38);"
      class="fixed inset-0 z-40 pointer-events-auto opacity-0 invisible will-change-[opacity]"
      aria-hidden="true"
    ></div>

    <aside
      id="nav-drawer"
      aria-hidden="true"
      aria-label="Site navigation"
      class="fixed top-0 right-0 z-40 h-dvh w-[88vw] max-w-[480px] bg-[#1C1D20] text-white"
    >
      <svg class="drawer-curve-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path id="drawer-curve-path" d="M100 0 L100 100 Q-80 50 100 0 Z"></path>
      </svg>

      <div
        data-lenis-prevent
        class="drawer-scroll-inner relative z-10 flex flex-col justify-between px-9 sm:px-14 pt-20 sm:pt-24 pb-7 sm:pb-8"
      >
        <div>
          <p class="text-[11px] uppercase tracking-[0.2em] text-white/45 pb-4 border-b border-white/15">
            Navigation
          </p>
          <nav class="mt-5 flex flex-col gap-1 sm:gap-1.5">
            ${drawerRouteKeys
              .map((key) => {
                const r = routes[key];
                return `
                  <a
                    href="${escapeHtml(r.hash)}"
                    data-route="${escapeHtml(r.key)}"
                    data-route-indicator
                    data-magnetic
                    data-magnetic-strength="0.22"
                    class="drawer-nav-item drawer-dot-link self-start font-normal tracking-tight py-1 text-white hover:text-white/80 transition-colors"
                  >
                    <span data-magnetic-text>${escapeHtml(r.label)}</span>
                  </a>
                `;
              })
              .join('')}
          </nav>
        </div>

        <div class="pt-6">
          <p class="text-[11px] uppercase tracking-[0.2em] text-white/45 pb-3.5 border-b border-white/15">
            Connect
          </p>
          <div class="mt-4 flex flex-wrap sm:flex-nowrap items-center gap-4 text-[13px] text-white/85 whitespace-nowrap">
            ${profile.drawerConnect
              .map(
                (c) => `
              <a
                href="${escapeHtml(sanitizeUrl(c.url, { allowMailto: true }))}"
                ${c.external ? 'target="_blank" rel="me noopener noreferrer"' : ''}
                data-magnetic
                data-magnetic-strength="0.25"
                class="hover-underline py-1"
              >
                <span data-magnetic-text>${escapeHtml(c.label)}</span>
              </a>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    </aside>

    <!-- 4. Interactive 3D Multan Earth Globe Modal -->
    <div
      id="globe-modal"
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-labelledby="globe-modal-title"
      aria-hidden="true"
      class="hidden fixed inset-0 z-[90] h-[100dvh] flex-col justify-between bg-[#111215] text-white overflow-hidden select-none"
    >
      <!-- Top Row: Eyebrow + Headline Left, Close Button Right -->
      <div class="globe-heading relative z-20 p-5 sm:p-10 md:px-14 md:pt-12 md:pb-2 flex items-start justify-between gap-4 shrink-0">
        <div class="max-w-xl">
          <p class="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-white/55 mb-2 sm:mb-3">
            ${escapeHtml(globe.eyebrow)}
          </p>
          <h2 id="globe-modal-title" class="text-xl sm:text-3xl md:text-4xl font-normal tracking-tight text-white leading-tight">
            ${escapeHtml(globe.headline).replace('. ', '.<br>')}
          </h2>
        </div>

        <button
          id="globe-close-btn"
          type="button"
          data-magnetic
          data-magnetic-strength="0.4"
          aria-label="Close 3D globe modal"
          class="magnetic-fill-btn w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full bg-[#1C1D20] border border-white/20 text-white text-base sm:text-lg cursor-pointer shadow-xl shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
        >
          <span class="btn-fill"></span>
          <span data-magnetic-text aria-hidden="true">✕</span>
        </button>
      </div>

      <div id="globe-stage" data-lenis-prevent>
        <div class="earth-halo"></div>
        <canvas id="globe-canvas" aria-hidden="true"></canvas>
        <div id="globe-multan-pin">
          <img src="${escapeHtml(globeAvatarSrc)}" alt="${escapeHtml(profile.name)} location marker in Multan, Pakistan" loading="lazy" decoding="async" />
          <span class="multan-beacon"></span>
          <div class="multan-caption">
            <strong>${escapeHtml(globe.pinTitle)}</strong>
            <span>${escapeHtml(globe.pinSubtitle)}</span>
          </div>
        </div>
      </div>

      <!-- Bottom Bar: Coordinates Left & Back to Multan Right -->
      <div class="globe-footer relative z-20 p-5 sm:p-10 md:px-14 md:pb-12 md:pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4 shrink-0">
        <div>
          <p class="text-sm sm:text-lg font-normal text-white">${escapeHtml(globe.cityUrdu)}</p>
          <p class="mt-0.5 sm:mt-1 text-xs sm:text-sm text-white/55 tracking-wide tabular-nums">
            ${escapeHtml(globe.coordinates)}
          </p>
          <time id="multan-clock" data-zone="${escapeHtml(profile.timezone)}"></time>
        </div>

        <div class="flex flex-col items-start sm:items-end gap-1.5 sm:gap-2">
          <button
            id="globe-reset-btn"
            type="button"
            data-magnetic
            data-magnetic-strength="0.3"
            class="magnetic-fill-btn px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-[#1C1D20] border border-white/25 text-white text-xs sm:text-sm font-normal cursor-pointer shadow-lg"
          >
            <span class="btn-fill"></span>
            <span data-magnetic-text>${escapeHtml(globe.resetLabel)}</span>
          </button>
          <p class="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-white/45">
            ${escapeHtml(globe.hint)}
          </p>
        </div>
      </div>
    </div>

    <!-- 5. Dynamic Route Outlet -->
    <div id="route-outlet"></div>

    <!-- 6. Shared Curved White Curtain + Parallax Dark Footer -->
    <footer id="contact-footer" class="relative bg-[#1C1D20] text-white overflow-hidden md:min-h-[100dvh] flex flex-col">
      <div id="footer-curve-wrap" class="footer-curtain-wrap" aria-hidden="true">
        <div id="footer-curtain-belly" class="footer-curtain-belly"></div>
      </div>

      <div id="footer-inner" class="relative z-10 flex-1 flex flex-col justify-between w-full max-w-[1140px] mx-auto px-[clamp(1.5rem,7vw,5.5rem)] pt-[clamp(3.5rem,10vh,7.5rem)] pb-[clamp(1.5rem,3.5vh,2.5rem)] will-change-transform">
        <div class="my-auto w-full">
          <div class="relative">
            <span
              id="footer-corner-arrow"
              class="hidden sm:inline-flex absolute top-2 right-0 text-white/80 pointer-events-none select-none will-change-transform"
              aria-hidden="true"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M17 7L7 17M7 17V9M7 17H15" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>

            <h2 id="footer-heading" class="display-footer text-white">
              <span class="inline-flex items-center gap-3.5 sm:gap-5">
                <span class="w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-full overflow-hidden bg-[#050810] ring-1 ring-white/15 shrink-0 inline-block">
                  <img
                    src="${escapeHtml(contactAvatarSrc)}"
                    alt="${escapeHtml(profile.contactAvatarAlt || profile.name)}"
                    loading="lazy"
                    decoding="async"
                    class="w-full h-full object-cover object-center"
                  />
                </span>
                <span>Let&rsquo;s work</span>
                <span class="text-[#059669] text-2xl sm:text-3xl" aria-hidden="true">✦</span>
              </span>
              <span class="block">together.</span>
            </h2>
          </div>

          <div class="relative my-[clamp(2.25rem,5vh,3.75rem)] border-t border-white/15">
            <div class="flex justify-end pt-6 sm:pt-0 sm:block sm:absolute sm:right-6 md:right-10 sm:top-1/2 sm:-translate-y-1/2 z-10">
              <div id="footer-cta-wrap" class="inline-block will-change-transform">
                <a
                  href="${escapeHtml(routes.contact.hash)}"
                  data-route="contact"
                  data-magnetic
                  data-magnetic-strength="0.45"
                  class="magnetic-fill-btn w-[136px] h-[136px] sm:w-[158px] sm:h-[158px] rounded-full bg-[#059669] text-white text-sm sm:text-[15px] font-normal shadow-xl"
                >
                  <span class="btn-fill" style="background-color: #047857;"></span>
                  <span data-magnetic-text>Get in touch</span>
                </a>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap gap-3.5 sm:gap-4">
            <a
              href="mailto:${escapeHtml(profile.email)}"
              data-magnetic
              data-magnetic-strength="0.25"
              class="magnetic-fill-btn px-7 py-4 rounded-full border border-white/25 text-sm sm:text-[15px] font-normal text-white"
            >
              <span class="btn-fill"></span>
              <span data-magnetic-text>${escapeHtml(profile.email)}</span>
            </a>

            <a
              href="${escapeHtml(sanitizeUrl(profile.whatsappUrl))}"
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic
              data-magnetic-strength="0.25"
              class="magnetic-fill-btn px-7 py-4 rounded-full border border-white/25 text-sm sm:text-[15px] font-normal text-white"
            >
              <span class="btn-fill"></span>
              <span data-magnetic-text>${escapeHtml(profile.phone)}</span>
            </a>
          </div>
        </div>

        <div class="mt-auto pt-8 border-t border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 text-sm">
          <div class="flex flex-wrap gap-10 sm:gap-14">
            <div>
              <p class="text-[11px] uppercase tracking-[0.18em] text-white/45 mb-2">Version</p>
              <p class="text-white/90">2026 © Edition</p>
            </div>
            <div>
              <p class="text-[11px] uppercase tracking-[0.18em] text-white/45 mb-2">
                Local Time · ${escapeHtml(profile.locationLabel)}
              </p>
              <p id="footer-live-clock" class="text-white/90 tabular-nums">--:--:-- ${escapeHtml(
                profile.timezoneLabel
              )}</p>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row sm:items-end gap-8 sm:gap-12">
            <div>
              <p class="text-[11px] uppercase tracking-[0.18em] text-white/45 mb-2">Connect</p>
              <div class="flex flex-wrap gap-5 sm:gap-7 text-white/90">
                ${profile.footerConnect
                  .map(
                    (s) => `
                  <a
                    href="${escapeHtml(sanitizeUrl(s.url))}"
                    target="_blank"
                    rel="me noopener noreferrer"
                    data-magnetic
                    data-magnetic-strength="0.25"
                    class="hover-underline py-0.5"
                  >
                    <span data-magnetic-text>${escapeHtml(s.label)}</span>
                  </a>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  `;
}

/**
 * Renders the active route body inside #route-outlet.
 * Phase 2 completes the full Home Page body between Hero and Footer.
 * @param {string} routeKey
 */
export function renderRouteView(routeKey) {
  const outlet = document.getElementById('route-outlet');
  if (!outlet) return;

  const { profile, routes, servicesSection, selectedProjects, openSourceSkills } = portfolioData;
  const heroImgSrc = resolveAssetPath(profile.heroImage);
  const marqueeSegment = `${escapeHtml(profile.marqueeText)} — `;
  const featured = portfolioData.allProjects.filter((project) => project.featuredCategory);
  const allProjects = [...selectedProjects.lane1, ...selectedProjects.lane2];

  if (routeKey === 'home') {
    outlet.innerHTML = `
      <!-- Hero Section -->
      <header
        id="hero"
        class="relative min-h-[100svh] w-full bg-[#999D9E] text-white overflow-hidden flex flex-col justify-between"
      >
        ${renderTopNavbar('hero')}

        <div
          id="hero-portrait-wrap"
          class="pointer-events-none absolute inset-x-0 bottom-0 md:-bottom-[clamp(88px,11.5vh,104px)] z-[5] flex justify-center items-end h-[66vh] sm:h-[72vh] md:h-[96vh] lg:h-[100vh] will-change-transform"
        >
          <img
            id="hero-portrait-img"
            src="${escapeHtml(heroImgSrc)}"
            alt="${escapeHtml(profile.heroImageAlt)}"
            fetchpriority="high"
            decoding="async"
            class="h-full w-auto max-w-none object-contain object-bottom select-none"
          />
        </div>

        <div class="hero-intro relative z-20 w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-8 mt-4 mb-auto md:mt-0 md:mb-0 md:absolute md:inset-x-0 md:bottom-[clamp(205px,31vh,310px)] md:pr-[clamp(2rem,7vw,6.5rem)] md:pointer-events-none">
          <div
            id="hero-location-pill"
            data-open-globe
            class="md:pointer-events-auto self-start inline-flex items-center gap-4 sm:gap-5 bg-[#1C1D20] text-white pl-6 sm:pl-9 pr-2.5 sm:pr-3 py-2 sm:py-2.5 rounded-r-full shadow-lg cursor-pointer"
          >
            <div style="word-spacing: 0.03em;" class="text-xs sm:text-sm leading-[1.3] font-normal tracking-normal text-white/95 select-none">
              <span class="block">Located</span>
              <span class="block">in Multan,</span>
              <span class="block">Pakistan</span>
            </div>
            <button
              id="hero-globe-btn"
              type="button"
              data-open-globe
              data-magnetic
              data-magnetic-strength="0.25"
              aria-label="Open interactive 3D Multan globe"
              class="magnetic-fill-btn w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-full ring-1 ring-[#999D9E]/45 bg-[#999D9E]/30 p-1.5 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <span class="btn-fill"></span>
              <span data-magnetic-text class="w-full h-full">${renderMiniEarthSphere()}</span>
            </button>
          </div>

          <div class="hero-role md:pointer-events-auto px-5 sm:px-10 md:px-0 text-left">
            <div class="inline-flex mb-3 md:mb-5 md:-ml-2.5">
              <a
                id="hero-about-arrow"
                href="${escapeHtml(routes.about.hash)}"
                data-route="about"
                data-magnetic
                data-magnetic-strength="0.25"
                aria-label="Explore About page"
                class="magnetic-fill-btn w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-transparent text-white"
              >
                <span class="btn-fill"></span>
                <span data-magnetic-text aria-hidden="true">
                  <svg id="hero-about-arrow-icon" class="will-change-transform" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85">
                    <path d="M7 7L17 17M17 17V9M17 17H9" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
              </a>
            </div>
            <h1 class="display-hero-role text-white text-left">
              <span class="block">${escapeHtml(profile.roleLine1)}</span>
              <span class="block">${escapeHtml(profile.roleLine2)}</span>
            </h1>
          </div>
        </div>

        <div class="hero-marquee relative z-10 w-full overflow-hidden pb-4 sm:pb-6 select-none pointer-events-none">
          <div id="hero-marquee-track" class="flex w-max whitespace-nowrap will-change-transform">
            <div class="display-marquee text-white pr-10">${marqueeSegment}${marqueeSegment}</div>
            <div class="display-marquee text-white pr-10" aria-hidden="true">${marqueeSegment}${marqueeSegment}</div>
          </div>
        </div>
      </header>

      <!-- Main Home Body -->
      <main class="relative z-10 bg-[#FFFFFF] text-[#1C1D20]">
        <!-- 1. Editorial Intro Section -->
        <section id="about-intro" class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 py-[clamp(3.75rem,8vh,6.5rem)]">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div class="lg:col-span-7">
              <p class="intro-reveal display-lead text-[#1C1D20]">
                ${escapeHtml(profile.introLead)}
              </p>
            </div>

            <div class="lg:col-span-5 flex flex-col items-start lg:pl-8">
              <p class="intro-reveal text-base sm:text-lg leading-relaxed text-[#1C1D20]/75 font-light max-w-md">
                ${escapeHtml(profile.introBody)}
              </p>

              <div id="about-cta-wrap" class="mt-10 sm:mt-14 self-end lg:self-start will-change-transform">
                <a
                  id="about-cta-btn"
                  href="${escapeHtml(routes.about.hash)}"
                  data-route="about"
                  data-magnetic
                  data-magnetic-strength="0.35"
                  class="magnetic-fill-btn w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-[#1C1D20] text-white text-sm sm:text-base font-normal shadow-md"
                >
                  <span class="btn-fill"></span>
                  <span data-magnetic-text>${escapeHtml(profile.aboutCta)}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <!-- 2. Services Section (Full-Width Emerald-Flood Hover Rows) -->
        <section id="services" class="w-full pt-[clamp(1.5rem,3vh,2.5rem)] pb-[clamp(3.75rem,8vh,6.5rem)]">
          <div class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 pb-8 sm:pb-12">
            <p class="text-[11px] uppercase tracking-[0.22em] text-[#1C1D20]/50 mb-3">
              ${escapeHtml(servicesSection.eyebrow)}
            </p>
            <h2 class="display-lead text-[#1C1D20]">
              ${escapeHtml(servicesSection.heading)}
            </h2>
          </div>

          <div class="w-full border-t border-black/15 divide-y divide-black/15 border-b border-black/15">
            ${servicesSection.rows
              .map(
                (row) => `
              <a
                href="${escapeHtml(routes.services.hash)}"
                data-route="services"
                class="service-flood-row group block w-full cursor-pointer"
              >
                <span class="service-flood-bg" aria-hidden="true"></span>
                <div class="service-row-inner relative z-10 max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 py-7 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start lg:items-center">
                  <div class="lg:col-span-5 flex items-baseline gap-5 sm:gap-8">
                    <span class="service-text-muted text-xs sm:text-sm text-[#1C1D20]/45 group-hover:text-white/80 tabular-nums shrink-0">
                      ${escapeHtml(row.number)}
                    </span>
                    <h3 class="service-text-primary text-xl sm:text-2xl md:text-[1.85rem] font-normal tracking-tight text-[#1C1D20] group-hover:text-white">
                      ${escapeHtml(row.title)}
                    </h3>
                  </div>

                  <p class="service-text-muted lg:col-span-6 text-sm sm:text-base text-[#1C1D20]/65 group-hover:text-white/90 font-light leading-relaxed">
                    ${escapeHtml(row.description)}
                  </p>

                  <div class="hidden lg:flex lg:col-span-1 justify-end">
                    <span class="service-arrow text-2xl text-[#1C1D20]/55 group-hover:text-white group-hover:translate-x-1.5 group-hover:-translate-y-1.5" aria-hidden="true">↗</span>
                  </div>
                </div>
              </a>
            `
              )
              .join('')}
          </div>

          <div class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 pt-8 sm:pt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <p class="text-base sm:text-lg text-[#1C1D20]/70 font-light">
              ${escapeHtml(servicesSection.closingText)}
            </p>
            <a
              href="${escapeHtml(routes.services.hash)}"
              data-route="services"
              data-magnetic
              data-magnetic-strength="0.3"
              class="magnetic-fill-btn self-start sm:self-auto px-7 sm:px-9 py-3.5 sm:py-4 rounded-full border border-black/20 text-[#1C1D20] hover:text-white transition-colors duration-300 text-sm sm:text-base font-normal"
            >
              <span class="btn-fill"></span>
              <span data-magnetic-text>${escapeHtml(servicesSection.closingCta)}</span>
            </a>
          </div>
        </section>

        <!-- 3. Dark Selected Projects (Dual-Lane Opposite-Scrolling Showcase) -->
        <section id="selected-projects" class="w-full bg-[#141517] text-white py-[clamp(3.75rem,8vh,6.5rem)] overflow-hidden">
          <div class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 text-center mb-12 sm:mb-16">
            <p class="text-[11px] uppercase tracking-[0.22em] text-white/50 mb-4">
              ${escapeHtml(selectedProjects.eyebrow)}
            </p>
            <h2 class="display-shell-title text-white">
              ${escapeHtml(selectedProjects.heading)}
            </h2>
            <p class="mt-4 text-sm sm:text-lg text-white/60 font-light max-w-xl mx-auto">
              ${escapeHtml(selectedProjects.subtitle)}
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-6 lg:gap-8 mb-8 px-5 md:px-6 lg:px-10">
            ${featured.map((project) => renderProjectCard({
              ...project, url: project.liveUrl, category: project.featuredCategory,
            })).join('')}
          </div>

          <!-- Desktop Dual Opposite-Scrolling Lanes -->
          <div class="hidden md:block space-y-10 overflow-hidden py-2 px-6 lg:px-10">
            <div id="projects-lane-1" class="flex gap-6 lg:gap-8 w-full will-change-transform">
              ${selectedProjects.lane1.map((project) => renderProjectCard(project)).join('')}
            </div>

            <div id="projects-lane-2" class="flex gap-6 lg:gap-8 w-full will-change-transform">
              ${selectedProjects.lane2.map((project) => renderProjectCard(project)).join('')}
            </div>
          </div>

          <!-- Mobile Stacked Responsive Cards -->
          <div class="md:hidden grid grid-cols-1 gap-8 px-5">
            ${allProjects.map((project) => renderProjectCard(project)).join('')}
          </div>

          <div class="mt-16 sm:mt-20 flex justify-center px-5">
            <a
              href="${escapeHtml(routes.work.hash)}"
              data-route="work"
              data-magnetic
              data-magnetic-strength="0.3"
              class="magnetic-fill-btn px-9 sm:px-11 py-4 sm:py-5 rounded-full border border-white/25 text-white text-sm sm:text-base font-normal"
            >
              <span class="btn-fill"></span>
              <span data-magnetic-text>${escapeHtml(selectedProjects.ctaLabel)}</span>
            </a>
          </div>
        </section>

        <!-- 4. Light Open-Source & AI Skills Strip (No Testimonials) -->
        <section id="open-source" class="w-full bg-[#FFFFFF] text-[#1C1D20] py-[clamp(3.75rem,8vh,6.5rem)]">
          <div class="max-w-[1220px] mx-auto px-5 sm:px-10 md:px-14">
            <div class="mb-12 sm:mb-16">
              <p class="text-[11px] uppercase tracking-[0.22em] text-[#1C1D20]/50 mb-3">
                ${escapeHtml(openSourceSkills.eyebrow)}
              </p>
              <h2 class="display-lead text-[#1C1D20]">
                ${escapeHtml(openSourceSkills.heading)}
              </h2>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-black/15 sm:border-l">
              ${openSourceSkills.repos
                .map(
                  (repo, idx) => `
                <a
                  href="${escapeHtml(sanitizeUrl(repo.url))}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="group flex flex-col justify-between p-5 sm:p-6 border-b sm:border-r border-black/15 hover:bg-[#F7F8FA] transition-colors ${
                    idx === openSourceSkills.repos.length - 1 && openSourceSkills.repos.length % 2 === 1
                      ? 'sm:col-span-2 lg:col-span-1'
                      : ''
                  }"
                >
                  <div>
                    <div class="flex items-center justify-between text-xs text-[#1C1D20]/45 mb-5">
                      <span class="tabular-nums">${escapeHtml(repo.number)}</span>
                      <span class="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#059669]">↗</span>
                    </div>
                    <h3 class="text-base font-medium tracking-tight text-[#1C1D20] break-words group-hover:text-[#059669] transition-colors">
                      ${escapeHtml(repo.name)}
                    </h3>
                  </div>
                  <p class="mt-4 text-sm text-[#1C1D20]/65 font-light leading-relaxed">
                    ${escapeHtml(repo.description)}
                  </p>
                </a>
              `
                )
                .join('')}
            </div>
          </div>
        </section>
      </main>
    `;
    return;
  }

  if (routeKey === 'work') {
    const categories = portfolioData.workCategories || ['All'];
    const allProjects = portfolioData.allProjects || [];

    const getCategoryCount = (cat) =>
      cat === 'All'
        ? allProjects.length
        : allProjects.filter((p) => p.categories.includes(cat)).length;

    outlet.innerHTML = `
      <div class="bg-[#FFFFFF] text-[#1C1D20]">
        ${renderTopNavbar('light')}

        <main class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 pt-[clamp(3rem,7vh,5.5rem)] pb-[clamp(3.75rem,8vh,6.5rem)]">
          <div class="max-w-4xl pb-8 sm:pb-12">
            <p class="work-reveal text-[11px] uppercase tracking-[0.22em] text-[#1C1D20]/50 mb-4">
              ${escapeHtml(routes.work.eyebrow)}
            </p>
            <h1 class="work-reveal display-shell-title text-[#1C1D20]">
              ${escapeHtml(routes.work.headline)}
            </h1>
          </div>

          <!-- Filter Pills & List/Grid View Toggles -->
          <div class="work-reveal flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-10 sm:pb-14">
            <div class="flex flex-wrap gap-2.5 sm:gap-3" role="group" aria-label="Filter projects by category">
              ${categories
                .map((cat) => {
                  const count = getCategoryCount(cat);
                  return `
                    <button
                      type="button"
                      data-work-filter="${escapeHtml(cat)}"
                      data-magnetic
                      data-magnetic-strength="0.24"
                      aria-pressed="${cat === 'All'}"
                      class="magnetic-fill-btn px-5 sm:px-6 py-2.5 sm:py-3 rounded-full border border-black/20 text-xs sm:text-sm font-normal transition-colors cursor-pointer"
                    >
                      <span class="btn-fill"></span>
                      <span data-magnetic-text>
                        ${escapeHtml(cat)}<sup class="text-[10px] opacity-65 ml-1 tabular-nums">${count}</sup>
                      </span>
                    </button>
                  `;
                })
                .join('')}
            </div>

            <div class="flex items-center gap-3 self-end lg:self-auto" role="group" aria-label="Switch projects view">
              <button
                type="button"
                data-work-view="list"
                data-magnetic
                data-magnetic-strength="0.35"
                aria-label="List view"
                aria-pressed="true"
                class="magnetic-fill-btn w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-black/20 flex items-center justify-center transition-colors cursor-pointer"
              >
                <span class="btn-fill"></span>
                <span data-magnetic-text aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <line x1="4" y1="7" x2="20" y2="7" stroke-linecap="round" />
                    <line x1="4" y1="12" x2="20" y2="12" stroke-linecap="round" />
                    <line x1="4" y1="17" x2="20" y2="17" stroke-linecap="round" />
                  </svg>
                </span>
              </button>

              <button
                type="button"
                data-work-view="grid"
                data-magnetic
                data-magnetic-strength="0.35"
                aria-label="Grid view"
                aria-pressed="false"
                class="magnetic-fill-btn w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-black/20 flex items-center justify-center transition-colors cursor-pointer"
              >
                <span class="btn-fill"></span>
                <span data-magnetic-text aria-hidden="true">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
                    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
                    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
                    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
                  </svg>
                </span>
              </button>
            </div>
          </div>

          <!-- List View -->
          <div id="work-list-view">
            <div class="hidden md:grid grid-cols-12 gap-6 pb-4 px-4 border-b border-black/15 text-[11px] uppercase tracking-[0.18em] text-[#1C1D20]/45">
              <div class="col-span-5">Project</div>
              <div class="col-span-3">Focus</div>
              <div class="col-span-2">Platform</div>
              <div class="col-span-2 text-right">Status</div>
            </div>

            <div id="work-list-rows" class="divide-y divide-black/15 border-b border-black/15">
              ${allProjects
                .map(
                  (p, idx) => `
                <button
                  type="button"
                  data-project-id="${escapeHtml(p.id)}"
                  data-project-idx="${idx}"
                  data-categories="${escapeHtml(p.categories.join('|'))}"
                  class="work-table-row group w-full text-left py-7 sm:py-9 md:px-4 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-6 items-start md:items-center cursor-pointer transition-colors hover:bg-black/[0.02]"
                >
                  <div class="md:col-span-5">
                    <h2 class="text-xl sm:text-2xl md:text-[1.75rem] font-normal tracking-tight text-[#1C1D20] transition-[transform,opacity] duration-300 md:group-hover:-translate-x-2 md:group-hover:opacity-60">
                      ${escapeHtml(p.title)}
                    </h2>
                  </div>

                  <div class="md:col-span-3">
                    <span class="text-[11px] uppercase tracking-[0.14em] text-[#1C1D20]/55 inline-block transition-transform duration-300 md:group-hover:translate-x-1">
                      ${escapeHtml(p.focus)}
                    </span>
                  </div>

                  <div class="md:col-span-2">
                    <span class="text-sm text-[#1C1D20]/70 font-light">
                      ${escapeHtml(p.platform)}
                    </span>
                  </div>

                  <div class="md:col-span-2 flex md:justify-end">
                    <span class="px-3 py-1 rounded-full border border-black/15 text-xs text-[#1C1D20]/80 transition-transform duration-300 md:group-hover:translate-x-1">
                      ${escapeHtml(p.status)}
                    </span>
                  </div>
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <!-- Grid View -->
          <div id="work-grid-view" class="hidden">
            <div id="work-grid-cards" class="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
              ${allProjects
                .map(
                  (p) => `
                <button
                  type="button"
                  data-project-id="${escapeHtml(p.id)}"
                  data-categories="${escapeHtml(p.categories.join('|'))}"
                  class="work-grid-card group text-left block cursor-pointer"
                >
                  <div
                    class="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-black/10 p-4 sm:p-6 flex items-center justify-center"
                    style="background-color: ${escapeHtml(sanitizeHexColor(p.frameBg))};"
                  >
                    <div class="w-full h-full rounded-lg overflow-hidden shadow-lg transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                      ${renderProjectMockup(p.mockupType, p)}
                    </div>
                    <div class="pointer-events-none absolute inset-0 bg-black/35 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
                    <div class="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span class="opacity-0 scale-90 transition-[opacity,transform] duration-300 group-hover:opacity-100 group-hover:scale-100 px-5 py-2.5 rounded-full bg-[#1C1D20]/90 border border-white/20 text-white text-xs sm:text-sm font-normal shadow-xl">
                        View details ↗
                      </span>
                    </div>
                  </div>

                  <div class="mt-4 pb-5 border-b border-black/15 flex items-start justify-between gap-4">
                    <div>
                      <h2 class="text-xl sm:text-2xl font-normal tracking-tight text-[#1C1D20] group-hover:text-[#059669] transition-colors">
                        ${escapeHtml(p.title)}
                      </h2>
                      <p class="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#1C1D20]/55">
                        ${escapeHtml(p.focus)}
                      </p>
                    </div>
                    <div class="flex flex-col items-end gap-1.5 shrink-0">
                      <span class="px-3 py-1 rounded-full border border-black/15 text-xs text-[#1C1D20]/80">
                        ${escapeHtml(p.status)}
                      </span>
                      <span class="text-xs text-[#1C1D20]/50">${escapeHtml(p.platform)}</span>
                    </div>
                  </div>
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <p id="work-empty-state" class="hidden py-16 text-center text-base text-[#1C1D20]/55">
            No projects matched this filter.
          </p>
        </main>

        <!-- Desktop Floating Square Hover-Preview Modal + "View" Cursor -->
        <div
          id="work-preview-modal"
          aria-hidden="true"
          class="hidden md:block fixed top-0 left-0 z-30 w-[340px] h-[340px] rounded-xl overflow-hidden shadow-2xl pointer-events-none"
        >
          <div id="work-preview-slider" class="w-full h-full will-change-transform">
            ${allProjects
              .map(
                (p) => `
              <div
                class="w-full h-full p-5 flex items-center justify-center"
                style="background-color: ${escapeHtml(sanitizeHexColor(p.frameBg))};"
              >
                <div class="w-full aspect-[16/10] rounded-lg overflow-hidden shadow-xl">
                  ${renderProjectMockup(p.mockupType, p)}
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <div
          id="work-view-cursor"
          aria-hidden="true"
          class="hidden md:flex fixed top-0 left-0 z-30 w-20 h-20 rounded-full bg-[#059669] text-white text-sm font-normal items-center justify-center pointer-events-none shadow-lg"
        >
          View
        </div>

        <!-- Editorial Project Detail Modal -->
        <div
          id="project-detail-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-title"
          aria-hidden="true"
          class="hidden fixed inset-0 z-[95] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div
            id="project-detail-panel"
            class="relative w-full max-w-2xl bg-[#FFFFFF] text-[#1C1D20] rounded-2xl p-6 sm:p-10 shadow-2xl my-auto"
          >
            <button
              id="project-detail-close"
              type="button"
              data-magnetic
              data-magnetic-strength="0.35"
              aria-label="Close project detail modal"
              class="magnetic-fill-btn absolute top-5 right-5 sm:top-7 sm:right-7 w-11 h-11 rounded-full bg-[#1C1D20] text-white text-sm cursor-pointer flex items-center justify-center"
            >
              <span class="btn-fill"></span>
              <span data-magnetic-text aria-hidden="true">✕</span>
            </button>

            <div id="project-detail-content"></div>
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (routeKey === 'about') {
    const about = portfolioData.aboutPage;
    const aboutImgSrc = resolveAssetPath(profile.aboutImage || profile.heroImage);

    outlet.innerHTML = `
      <div class="bg-[#FFFFFF] text-[#1C1D20]">
        ${renderTopNavbar('light')}

        <main class="pt-[clamp(3rem,7vh,5.5rem)] pb-[clamp(3.75rem,8vh,6.5rem)]">
          <!-- Hero Header -->
          <section class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 pb-[clamp(2.5rem,5vh,4.5rem)] border-b border-black/15">
            <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div class="max-w-4xl">
                <p class="sub-reveal text-[11px] uppercase tracking-[0.22em] text-[#1C1D20]/50 mb-4">
                  ${escapeHtml(routes.about.eyebrow)}
                </p>
                <h1 class="sub-reveal display-shell-title text-[#1C1D20]">
                  ${escapeHtml(routes.about.headline)}
                </h1>
              </div>
              <span class="sub-reveal text-3xl sm:text-4xl text-[#1C1D20]/70 self-end" aria-hidden="true">↘</span>
            </div>
          </section>

          <!-- 2-Column Editorial Intro + Studio Portrait Card (#D6D8D9) -->
          <section class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 py-[clamp(3.5rem,7vh,5.5rem)]">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              <div class="lg:col-span-6 space-y-6">
                <p class="sub-reveal display-lead text-[#1C1D20]">
                  ${escapeHtml(about.introPrimary)}
                </p>
                <p class="sub-reveal text-base sm:text-lg leading-relaxed text-[#1C1D20]/75 font-light max-w-xl">
                  ${escapeHtml(about.introSecondary)}
                </p>
                <p class="sub-reveal text-xs sm:text-sm uppercase tracking-[0.18em] text-[#1C1D20]/45 pt-2">
                  ${escapeHtml(about.introCaption)}
                </p>
              </div>

              <div class="lg:col-span-6">
                <div
                  id="about-portrait-frame"
                  class="sub-reveal relative w-full aspect-square max-h-[560px] rounded-2xl overflow-hidden bg-[#F7F8FA] border border-black/8 flex items-end justify-center"
                >
                  <img
                    id="about-portrait-img"
                    src="${escapeHtml(aboutImgSrc)}"
                    alt="${escapeHtml(profile.aboutImageAlt || profile.heroImageAlt)}"
                    decoding="async"
                    class="w-full h-full object-cover object-top scale-105 will-change-transform select-none"
                  />
                </div>
              </div>
            </div>
          </section>

          <!-- "I can help you with..." 3-Column Numbered Strip -->
          <section class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 pb-[clamp(3.5rem,7vh,5.5rem)]">
            <h2 class="text-2xl sm:text-3xl font-normal tracking-tight text-[#1C1D20] pb-8 border-b border-black/15">
              ${escapeHtml(about.helpHeading)}
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 pt-10">
              ${servicesSection.rows
                .map(
                  (s) => `
                <div class="space-y-3">
                  <p class="text-xs text-[#1C1D20]/40 tabular-nums pb-3 border-b border-black/10">
                    ${escapeHtml(s.number)}
                  </p>
                  <h3 class="text-xl font-normal tracking-tight text-[#1C1D20]">
                    ${escapeHtml(s.title)}
                  </h3>
                  <p class="text-sm sm:text-base text-[#1C1D20]/65 font-light leading-relaxed">
                    ${escapeHtml(s.description)}
                  </p>
                </div>
              `
                )
                .join('')}
            </div>
          </section>

          <!-- EXPERIENCE — Sticky Left Column + Right Role List -->
          <section id="about-experience" class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 py-[clamp(3.5rem,7vh,5.5rem)] border-t border-black/15">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              <div class="lg:col-span-5 lg:sticky lg:top-28 self-start">
                <p class="text-[11px] uppercase tracking-[0.22em] text-[#1C1D20]/50 mb-3">
                  ${escapeHtml(about.experienceEyebrow)}
                </p>
                <h2 class="display-lead text-[#1C1D20]">
                  ${escapeHtml(about.experienceHeading)}
                </h2>
              </div>

              <div class="lg:col-span-7 divide-y divide-black/15 border-t border-b border-black/15 lg:border-t-0">
                ${about.experience
                  .map(
                    (exp) => `
                  <article class="py-8 sm:py-10 first:pt-0 lg:first:pt-0">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span class="px-3 py-1 rounded-full bg-[#1C1D20]/6 text-xs text-[#1C1D20]/80 font-medium">
                        ${escapeHtml(exp.badge)}
                      </span>
                      <span class="text-xs sm:text-sm text-[#1C1D20]/50 tabular-nums">
                        ${escapeHtml(exp.date)}
                      </span>
                    </div>
                    <h3 class="text-xl sm:text-2xl font-normal tracking-tight text-[#1C1D20]">
                      ${escapeHtml(exp.title)}
                    </h3>
                    <div class="mt-2 flex flex-wrap items-center gap-3">
                      ${
                        exp.logo
                          ? `<img
                              src="${escapeHtml(resolveAssetPath(exp.logo))}"
                              alt="${escapeHtml(exp.org)} logo"
                              loading="lazy"
                              decoding="async"
                              class="h-6 sm:h-7 w-auto object-contain shrink-0"
                            />`
                          : ''
                      }
                      <p class="text-sm text-[#059669] font-normal">
                        ${escapeHtml(exp.org)}
                      </p>
                    </div>
                    <p class="mt-3 text-sm sm:text-base text-[#1C1D20]/70 font-light leading-relaxed">
                      ${escapeHtml(exp.description)}
                    </p>
                  </article>
                `
                  )
                  .join('')}
              </div>
            </div>
          </section>

          <!-- EDUCATION — Sticky Left Column + Right Timeline with Emerald Dots -->
          <section id="about-education" class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 py-[clamp(3.5rem,7vh,5.5rem)] border-t border-black/15">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              <div class="lg:col-span-5 lg:sticky lg:top-28 self-start">
                <p class="text-[11px] uppercase tracking-[0.22em] text-[#1C1D20]/50 mb-3">
                  ${escapeHtml(about.educationEyebrow)}
                </p>
                <h2 class="display-lead text-[#1C1D20]">
                  ${escapeHtml(about.educationHeading)}
                </h2>
              </div>

              <div id="edu-timeline" class="lg:col-span-7 relative pl-7 sm:pl-9 space-y-10 sm:space-y-12">
                <div id="edu-timeline-track" class="edu-timeline-track" aria-hidden="true">
                  <div id="edu-timeline-fill" class="edu-timeline-fill"></div>
                </div>
                ${about.education
                  .map(
                    (edu) => `
                  <article class="edu-milestone relative">
                    <span
                      class="edu-dot absolute z-10 -left-[34px] sm:-left-[42px] top-1.5 w-3.5 h-3.5 rounded-full"
                      aria-hidden="true"
                    ></span>
                    <span class="edu-year text-xs sm:text-sm font-medium tabular-nums">
                      ${escapeHtml(edu.period)}
                    </span>
                    <h3 class="mt-1.5 text-xl sm:text-2xl font-normal tracking-tight text-[#1C1D20]">
                      ${escapeHtml(edu.degree)}
                    </h3>
                    <p class="mt-1.5 text-sm sm:text-base text-[#1C1D20]/65 font-light">
                      ${escapeHtml(edu.institution)}
                    </p>
                  </article>
                `
                  )
                  .join('')}
              </div>
            </div>
          </section>

          <!-- ENGINEERING DOMAINS — Borderless Editorial 3x2 Expandable Grid with Real Brand Icons -->
          <section id="engineering-domains" class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 pt-[clamp(3.5rem,7vh,5.5rem)] border-t border-black/15">
            <div class="mb-12 sm:mb-16">
              <p class="text-[11px] uppercase tracking-[0.22em] text-[#1C1D20]/50 mb-3">
                ${escapeHtml(about.domainsEyebrow)}
              </p>
              <h2 class="display-lead text-[#1C1D20]">
                ${escapeHtml(about.domainsHeading)}
              </h2>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10 items-start">
              ${about.engineeringDomains
                .map(
                  (domain) => `
                <div class="domain-card group border-t border-black/15 pt-6">
                  <button
                    type="button"
                    aria-expanded="false"
                    class="domain-card-trigger w-full text-left flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div>
                      <h3 class="domain-title text-lg sm:text-xl font-medium tracking-tight group-[.is-open]:text-[#059669] transition-colors">
                        ${escapeHtml(domain.title)}
                      </h3>
                      <p class="mt-2 text-xs sm:text-sm text-[#1C1D20]/60 font-light leading-relaxed">
                        ${escapeHtml(domain.summary)}
                      </p>
                    </div>
                    <span class="domain-plus text-2xl leading-none font-light text-[#1C1D20]/55 shrink-0 select-none" aria-hidden="true">+</span>
                  </button>

                  <div class="domain-panel">
                    <div class="domain-panel-inner">
                      <div class="pt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        ${domain.tools
                          .map(
                            (tool) => `
                          <div class="domain-tool-tile flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#F5F5F7]">
                            ${renderBrandIcon(tool.name)}
                            <span class="text-xs sm:text-[13px] font-normal text-[#1C1D20]/90 leading-tight">
                              ${escapeHtml(tool.name)}
                            </span>
                          </div>
                        `
                          )
                          .join('')}
                      </div>
                    </div>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>

            <!-- Bottom Magnetic Pill CTAs -->
            <div class="mt-16 sm:mt-20 flex flex-wrap gap-4">
              <a
                href="${escapeHtml(routes.credentials.hash)}"
                data-route="credentials"
                data-magnetic
                data-magnetic-strength="0.3"
                class="magnetic-fill-btn px-8 sm:px-10 py-4 sm:py-5 rounded-full bg-[#1C1D20] text-white text-sm sm:text-base font-normal"
              >
                <span class="btn-fill"></span>
                <span data-magnetic-text>View Credentials →</span>
              </a>

              <a
                href="https://github.com/hammadfidasial"
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic
                data-magnetic-strength="0.3"
                class="magnetic-fill-btn px-8 sm:px-10 py-4 sm:py-5 rounded-full border border-black/20 text-[#1C1D20] hover:text-white transition-colors duration-300 text-sm sm:text-base font-normal"
              >
                <span class="btn-fill"></span>
                <span data-magnetic-text>GitHub Profile ↗</span>
              </a>
            </div>
          </section>
        </main>
      </div>
    `;
    return;
  }

  if (routeKey === 'services') {
    const sp = portfolioData.servicesPage;

    outlet.innerHTML = `
      <div class="bg-[#FFFFFF] text-[#1C1D20]">
        ${renderTopNavbar('light')}

        <main class="pt-[clamp(3rem,7vh,5.5rem)] pb-[clamp(3.75rem,8vh,6.5rem)]">
          <!-- Services Header -->
          <section class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 pb-10 sm:pb-14">
            <p class="sub-reveal text-[11px] uppercase tracking-[0.22em] text-[#1C1D20]/50 mb-4">
              ${escapeHtml(routes.services.eyebrow)}
            </p>
            <h1 class="sub-reveal display-shell-title text-[#1C1D20] max-w-4xl">
              ${escapeHtml(routes.services.headline)}
            </h1>
            <p class="sub-reveal mt-6 text-base sm:text-xl text-[#1C1D20]/65 font-light max-w-2xl leading-relaxed">
              ${escapeHtml(routes.services.subtitle)}
            </p>
          </section>

          <!-- Full-Width Blue-Flood Interactive Rows (Click pre-fills Contact) -->
          <section class="w-full border-t border-black/15 divide-y divide-black/15 border-b border-black/15">
            ${servicesSection.rows
              .map(
                (row) => `
              <button
                type="button"
                data-service-title="${escapeHtml(row.title)}"
                class="service-flood-row group block w-full text-left cursor-pointer"
              >
                <span class="service-flood-bg" aria-hidden="true"></span>
                <div class="service-row-inner relative z-10 max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 py-7 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start lg:items-center">
                  <div class="lg:col-span-5 flex items-baseline gap-5 sm:gap-8">
                    <span class="service-text-muted text-xs sm:text-sm text-[#1C1D20]/45 group-hover:text-white/80 tabular-nums shrink-0">
                      ${escapeHtml(row.number)}
                    </span>
                    <h2 class="service-text-primary text-xl sm:text-2xl md:text-[1.85rem] font-normal tracking-tight text-[#1C1D20] group-hover:text-white">
                      ${escapeHtml(row.title)}
                    </h2>
                  </div>

                  <p class="service-text-muted lg:col-span-6 text-sm sm:text-base text-[#1C1D20]/65 group-hover:text-white/90 font-light leading-relaxed">
                    ${escapeHtml(row.description)}
                  </p>

                  <div class="hidden lg:flex lg:col-span-1 justify-end">
                    <span class="service-arrow text-2xl text-[#1C1D20]/55 group-hover:text-white group-hover:translate-x-1.5 group-hover:-translate-y-1.5" aria-hidden="true">↗</span>
                  </div>
                </div>
              </button>
            `
              )
              .join('')}
          </section>

          <!-- THE PROCESS — 3-Column Path -->
          <section class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 pt-[clamp(3.5rem,7vh,5.5rem)]">
            <div class="pb-10 sm:pb-14 border-b border-black/15">
              <p class="text-[11px] uppercase tracking-[0.22em] text-[#1C1D20]/50 mb-3">
                ${escapeHtml(sp.processEyebrow)}
              </p>
              <h2 class="display-lead text-[#1C1D20]">
                ${escapeHtml(sp.processHeading)}
              </h2>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 pt-10 sm:pt-12 pb-16 sm:pb-20 border-b border-black/15">
              ${sp.steps
                .map(
                  (step) => `
                <article class="space-y-3">
                  <span class="block text-xs text-[#059669] font-medium tabular-nums">
                    ${escapeHtml(step.number)}
                  </span>
                  <h3 class="text-xl sm:text-2xl font-normal tracking-tight text-[#1C1D20]">
                    ${escapeHtml(step.title)}
                  </h3>
                  <p class="text-sm sm:text-base text-[#1C1D20]/65 font-light leading-relaxed">
                    ${escapeHtml(step.description)}
                  </p>
                </article>
              `
                )
                .join('')}
            </div>

            <!-- Bottom CTA Bar -->
            <div class="pt-10 sm:pt-14 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <p class="text-base sm:text-xl text-[#1C1D20]/75 font-light">
                ${escapeHtml(sp.closingNote)}
              </p>
              <a
                href="${escapeHtml(routes.contact.hash)}"
                data-route="contact"
                data-magnetic
                data-magnetic-strength="0.3"
                class="magnetic-fill-btn self-start sm:self-auto px-8 sm:px-10 py-4 sm:py-5 rounded-full bg-[#1C1D20] text-white text-sm sm:text-base font-normal shrink-0"
              >
                <span class="btn-fill"></span>
                <span data-magnetic-text>${escapeHtml(sp.closingCta)}</span>
              </a>
            </div>
          </section>
        </main>
      </div>
    `;
    return;
  }

  if (routeKey === 'credentials') {
    const creds = portfolioData.credentialsPage;
    const getCredCount = (cat) =>
      cat === 'All' ? creds.items.length : creds.items.filter((i) => i.category === cat).length;

    outlet.innerHTML = `
      <div class="bg-[#FFFFFF] text-[#1C1D20]">
        ${renderTopNavbar('light')}

        <main class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 pt-[clamp(3rem,7vh,5.5rem)] pb-[clamp(3.75rem,8vh,6.5rem)]">
          <div class="max-w-4xl pb-8 sm:pb-12">
            <p class="sub-reveal text-[11px] uppercase tracking-[0.22em] text-[#1C1D20]/50 mb-4">
              ${escapeHtml(routes.credentials.eyebrow)}
            </p>
            <h1 class="sub-reveal display-shell-title text-[#1C1D20]">
              ${escapeHtml(routes.credentials.headline)}
            </h1>
          </div>

          <!-- Magnetic Category Filter Pills -->
          <div class="sub-reveal flex flex-wrap gap-2.5 sm:gap-3 pb-10 sm:pb-14" role="group" aria-label="Filter credentials">
            ${creds.categories
              .map((cat) => {
                const count = getCredCount(cat);
                return `
                  <button
                    type="button"
                    data-cred-filter="${escapeHtml(cat)}"
                    data-magnetic
                    data-magnetic-strength="0.24"
                    aria-pressed="${cat === 'All'}"
                    class="magnetic-fill-btn px-5 sm:px-6 py-2.5 sm:py-3 rounded-full border border-black/20 text-xs sm:text-sm font-normal transition-colors cursor-pointer"
                  >
                    <span class="btn-fill"></span>
                    <span data-magnetic-text>
                      ${escapeHtml(cat)}<sup class="text-[10px] opacity-65 ml-1 tabular-nums">${count}</sup>
                    </span>
                  </button>
                `;
              })
              .join('')}
          </div>

          <!-- Credentials Editorial List -->
          <div id="credentials-list" class="border-t border-black/15 divide-y divide-black/15 border-b border-black/15">
            ${creds.items
              .map(
                (item) => `
              <article
                data-cred-category="${escapeHtml(item.category)}"
                class="credential-row py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start md:items-center"
              >
                <div class="md:col-span-5">
                  <h2 class="text-lg sm:text-xl font-normal tracking-tight text-[#1C1D20]">
                    ${escapeHtml(item.title)}
                  </h2>
                  <p class="mt-1 text-xs sm:text-sm text-[#1C1D20]/60 font-light">
                    ${escapeHtml(item.issuer)}
                  </p>
                </div>

                <div class="md:col-span-3 flex flex-wrap items-center gap-2">
                  <span class="px-3 py-1 rounded-full bg-[#1C1D20]/6 text-xs text-[#1C1D20]/80">
                    ${escapeHtml(item.category)}
                  </span>
                </div>

                <div class="md:col-span-2 text-xs sm:text-sm text-[#1C1D20]/55 tabular-nums">
                  ${escapeHtml(item.date)}
                </div>

                <div class="md:col-span-2 flex md:justify-end items-center gap-3">
                  ${
                    item.credentialId
                      ? `<span class="text-[11px] font-mono text-[#1C1D20]/50">${escapeHtml(
                          item.credentialId
                        )}</span>`
                      : ''
                  }
                  ${
                    item.verifyUrl
                      ? `<a
                          href="${escapeHtml(sanitizeUrl(item.verifyUrl))}"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="px-3.5 py-1.5 rounded-full border border-black/20 text-xs text-[#1C1D20] hover:bg-[#059669] hover:text-white hover:border-[#059669] transition-colors shrink-0"
                        >
                          Verify ↗
                        </a>`
                      : `<span class="text-xs text-[#1C1D20]/40">Verified</span>`
                  }
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        </main>
      </div>
    `;
    return;
  }

  if (routeKey === 'success' || routeKey === 'notFound') {
    const isNotFound = routeKey === 'notFound';
    const route = isNotFound ? routes.notFound : routes.success;

    outlet.innerHTML = `
      <div class="bg-[#FFFFFF] text-[#1C1D20]">
        ${renderTopNavbar('light')}

        <main class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 pt-[clamp(3rem,7vh,5.5rem)] pb-[clamp(3.75rem,8vh,6.5rem)]">
          <div class="max-w-4xl">
            ${
              isNotFound
                ? `<p class="sub-reveal text-[clamp(4.5rem,14vw,10rem)] leading-[0.88] font-normal tracking-tighter text-[#1C1D20]/10 select-none mb-4" aria-hidden="true">404</p>`
                : `<div class="sub-reveal w-12 h-12 rounded-full bg-[#059669]/12 text-[#059669] flex items-center justify-center mb-8" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M20 6 9 17l-5-5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </div>`
            }
            <p class="sub-reveal flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#1C1D20]/50 mb-4">
              <span class="w-1.5 h-1.5 rounded-full bg-[#059669]" aria-hidden="true"></span>
              ${escapeHtml(route.eyebrow)}
            </p>
            <h1 class="sub-reveal display-shell-title text-[#1C1D20]">
              ${escapeHtml(route.headline)}
            </h1>
            <p class="sub-reveal mt-6 text-base sm:text-xl text-[#1C1D20]/70 font-light max-w-2xl leading-relaxed">
              ${escapeHtml(route.body)}
            </p>

            <div class="sub-reveal mt-10 sm:mt-14 flex flex-wrap gap-4">
              <a
                href="${escapeHtml(routes.home.hash)}"
                data-route="home"
                data-magnetic
                data-magnetic-strength="0.3"
                class="magnetic-fill-btn px-8 sm:px-10 py-4 sm:py-5 rounded-full bg-[#1C1D20] text-white text-sm sm:text-base font-normal"
              >
                <span class="btn-fill"></span>
                <span data-magnetic-text>Back to Home →</span>
              </a>

              <a
                href="${escapeHtml(routes.work.hash)}"
                data-route="work"
                data-magnetic
                data-magnetic-strength="0.3"
                class="magnetic-fill-btn px-8 sm:px-10 py-4 sm:py-5 rounded-full border border-black/20 text-[#1C1D20] hover:text-white transition-colors duration-300 text-sm sm:text-base font-normal"
              >
                <span class="btn-fill"></span>
                <span data-magnetic-text>Explore Work ↗</span>
              </a>
            </div>
          </div>
        </main>
      </div>
    `;
    return;
  }

  // Dedicated Contact Page (#/contact)
  const cp = portfolioData.contactPage;
  const contactAvatarSrc = resolveAssetPath(profile.contactAvatar || profile.heroImage);
  outlet.innerHTML = `
    <div class="bg-[#FFFFFF] text-[#1C1D20]">
      ${renderTopNavbar('light')}

      <main class="max-w-[1160px] mx-auto px-5 sm:px-10 md:px-14 pt-[clamp(3rem,7vh,5.5rem)] pb-[clamp(3.75rem,8vh,6.5rem)]">
        <div class="max-w-4xl pb-10 sm:pb-14">
          <p class="sub-reveal text-[11px] uppercase tracking-[0.22em] text-[#1C1D20]/50 mb-4">
            ${escapeHtml(routes.contact.eyebrow)}
          </p>
          <h1 class="sub-reveal display-shell-title text-[#1C1D20]">
            ${escapeHtml(routes.contact.headline)}
          </h1>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          <!-- Left Column: Numbered Minimal Hairline Form -->
          <div class="lg:col-span-7">
            <form id="contact-form" novalidate class="border-t border-black/15">
              <div class="py-7 sm:py-9 border-b border-black/15">
                <label for="contact-name" class="flex items-baseline gap-5 text-lg sm:text-xl font-normal text-[#1C1D20]">
                  <span class="text-xs text-[#1C1D20]/40 tabular-nums">01</span>
                  <span>What&rsquo;s your name? *</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  placeholder="John Doe"
                  class="mt-4 pl-8 w-full bg-transparent text-base sm:text-lg text-[#1C1D20] placeholder:text-[#1C1D20]/35 focus:outline-none"
                />
              </div>

              <div class="py-7 sm:py-9 border-b border-black/15">
                <label for="contact-email" class="flex items-baseline gap-5 text-lg sm:text-xl font-normal text-[#1C1D20]">
                  <span class="text-xs text-[#1C1D20]/40 tabular-nums">02</span>
                  <span>What&rsquo;s your email? *</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  placeholder="john@company.com"
                  class="mt-4 pl-8 w-full bg-transparent text-base sm:text-lg text-[#1C1D20] placeholder:text-[#1C1D20]/35 focus:outline-none"
                />
              </div>

              <div class="py-7 sm:py-9 border-b border-black/15">
                <label for="contact-org" class="flex items-baseline gap-5 text-lg sm:text-xl font-normal text-[#1C1D20]">
                  <span class="text-xs text-[#1C1D20]/40 tabular-nums">03</span>
                  <span>What&rsquo;s the name of your organization?</span>
                </label>
                <input
                  id="contact-org"
                  name="organization"
                  type="text"
                  placeholder="Acme Studio"
                  class="mt-4 pl-8 w-full bg-transparent text-base sm:text-lg text-[#1C1D20] placeholder:text-[#1C1D20]/35 focus:outline-none"
                />
              </div>

              <div class="py-7 sm:py-9 border-b border-black/15">
                <label for="contact-service" class="flex items-baseline gap-5 text-lg sm:text-xl font-normal text-[#1C1D20]">
                  <span class="text-xs text-[#1C1D20]/40 tabular-nums">04</span>
                  <span>What services are you looking for?</span>
                </label>
                <input
                  id="contact-service"
                  name="service"
                  type="text"
                  placeholder="Web portal, AI automation, portfolio..."
                  class="mt-4 pl-8 w-full bg-transparent text-base sm:text-lg text-[#1C1D20] placeholder:text-[#1C1D20]/35 focus:outline-none"
                />
              </div>

              <div class="py-7 sm:py-9 border-b border-black/15">
                <label for="contact-message" class="flex items-baseline gap-5 text-lg sm:text-xl font-normal text-[#1C1D20]">
                  <span class="text-xs text-[#1C1D20]/40 tabular-nums">05</span>
                  <span>Your message *</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="4"
                  required
                  placeholder="Hello Hammad, I'd like to discuss..."
                  class="mt-4 pl-8 w-full bg-transparent text-base sm:text-lg text-[#1C1D20] placeholder:text-[#1C1D20]/35 focus:outline-none resize-y"
                ></textarea>
              </div>

              <p class="mt-5 text-xs sm:text-sm text-[#1C1D20]/55 font-light">
                ${escapeHtml(cp.helperNote)}
              </p>

              <p id="contact-error" class="hidden mt-4 text-sm text-rose-600 font-medium" role="alert"></p>

              <div
                id="contact-feedback"
                class="hidden mt-6 p-5 rounded-2xl bg-[#ECFDF5] border border-[#059669]/25 text-sm text-[#1C1D20]"
                role="status"
              >
                <p class="font-medium text-[#059669]">Email draft prepared for ${escapeHtml(profile.email)}.</p>
                <p class="mt-1 text-[#1C1D20]/70">
                  If your mail client did not open automatically,
                  <a id="contact-draft-reopen" href="mailto:${escapeHtml(profile.email)}" class="underline text-[#059669]">
                    click here to open the pre-filled email draft ↗
                  </a>.
                </p>
              </div>

              <div class="mt-10 pb-2 flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-6 sm:gap-8">
                <button
                  id="contact-submit-btn"
                  type="submit"
                  data-magnetic
                  data-magnetic-strength="0.4"
                  class="magnetic-fill-btn w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-[#059669] text-white text-sm sm:text-base font-normal shadow-xl cursor-pointer"
                >
                  <span class="btn-fill" style="background-color: #047857;"></span>
                  <span data-magnetic-text>Let&rsquo;s talk</span>
                </button>

                <a
                  id="contact-whatsapp-btn"
                  href="${escapeHtml(sanitizeUrl(profile.whatsappUrl))}"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetic
                  data-magnetic-strength="0.25"
                  class="magnetic-fill-btn px-7 sm:px-8 py-4 rounded-full border border-black/20 text-[#1C1D20] hover:text-white transition-colors duration-300 text-sm font-normal"
                >
                  <span class="btn-fill"></span>
                  <span data-magnetic-text>Or send via WhatsApp ↗</span>
                </a>
              </div>
            </form>
          </div>

          <!-- Right Column: Studio Portrait Card + Metadata Blocks -->
          <aside class="lg:col-span-5 lg:pl-8 pt-10 border-t border-black/10 lg:pt-0 lg:border-t-0 space-y-10">
            <div class="flex items-start justify-between gap-4">
              <div class="w-40 h-40 sm:w-48 sm:h-48 rounded-2xl overflow-hidden bg-[#050810] ring-1 ring-black/10 shadow-lg flex items-center justify-center">
                <img
                  src="${escapeHtml(contactAvatarSrc)}"
                  alt="${escapeHtml(profile.contactAvatarAlt || profile.heroImageAlt)}"
                  decoding="async"
                  class="w-full h-full object-cover object-center select-none"
                />
              </div>
              <span class="text-3xl text-[#1C1D20]/60" aria-hidden="true">↘</span>
            </div>

            <div>
              <p class="text-[11px] uppercase tracking-[0.2em] text-[#1C1D20]/45 mb-3">
                Contact Details
              </p>
              <div class="flex flex-col items-start gap-2 text-base sm:text-lg">
                <a href="mailto:${escapeHtml(profile.email)}" class="hover-underline text-[#1C1D20]">
                  ${escapeHtml(profile.email)}
                </a>
                <a
                  href="${escapeHtml(sanitizeUrl(profile.whatsappUrl))}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="hover-underline text-[#1C1D20]"
                >
                  ${escapeHtml(profile.phone)}
                </a>
              </div>
            </div>

            <div>
              <p class="text-[11px] uppercase tracking-[0.2em] text-[#1C1D20]/45 mb-2">
                Location
              </p>
              <p class="text-base sm:text-lg text-[#1C1D20]">
                ${escapeHtml(profile.locationLabel)}
              </p>
            </div>

            <div>
              <p class="text-[11px] uppercase tracking-[0.2em] text-[#1C1D20]/45 mb-3">
                Connect
              </p>
              <div class="flex flex-col items-start gap-2 text-base sm:text-lg">
                ${cp.connect
                  .map(
                    (c) => `
                  <a
                    href="${escapeHtml(sanitizeUrl(c.url))}"
                    target="_blank"
                    rel="me noopener noreferrer"
                    class="hover-underline text-[#1C1D20]"
                  >
                    ${escapeHtml(c.label)}
                  </a>
                `
                  )
                  .join('')}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  `;
}
