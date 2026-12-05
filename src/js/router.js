import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { portfolioData } from '../data/portfolioData.js';
import { renderRouteView } from './render.js';
import { initMagnetic } from './magnetic.js';
import { initMarquee } from './marquee.js';
import { initHomeAnimations, destroyHomeAnimations } from './homeAnimations.js';
import { initWorkPage, destroyWorkPage } from './workPage.js';
import {
  initAboutPage,
  initServicesPage,
  initCredentialsPage,
  initContactPage,
  destroySubPages,
} from './subPages.js';
import { runPageWipe } from './pageWipe.js';

function resolveRouteFromHash() {
  const raw = (window.location.hash || '').replace(/^#\/?/, '').trim().toLowerCase();
  if (!raw || !portfolioData.routes[raw]) return 'home';
  return raw;
}

/**
 * Hash-based client-side router supporting Home, Work, About, Services,
 * Credentials, and Contact with curved SVG Page-Wipe transitions.
 */
export function initRouter({ lenis, drawerApi, footerApi } = {}) {
  let activeRoute = resolveRouteFromHash();
  let pendingServicePreFill = '';

  const mountRoute = (routeKey) => {
    activeRoute = routeKey;
    const route = portfolioData.routes[routeKey] || portfolioData.routes.home;
    document.title = route.title;

    destroyHomeAnimations();
    destroyWorkPage();
    destroySubPages();
    renderRouteView(routeKey);

    const outlet = document.getElementById('route-outlet');
    if (outlet) {
      initMagnetic(outlet);
    }

    if (routeKey === 'home') {
      initMarquee();
      initHomeAnimations();
    } else if (routeKey === 'work') {
      initWorkPage({ lenis, navigate });
    } else if (routeKey === 'about') {
      initAboutPage();
    } else if (routeKey === 'services') {
      initServicesPage({
        onSelectService: (serviceTitle) => {
          pendingServicePreFill = serviceTitle;
          navigate('contact');
        },
      });
    } else if (routeKey === 'credentials') {
      initCredentialsPage();
    } else if (routeKey === 'contact') {
      initContactPage({
        prefillService: pendingServicePreFill,
        email: portfolioData.profile.email,
      });
      pendingServicePreFill = '';
    }

    drawerApi?.syncRoute(routeKey);
    footerApi?.refresh();
    ScrollTrigger.refresh();
  };

  const navigate = (routeKey, { skipWipe = false } = {}) => {
    const target = portfolioData.routes[routeKey] ? routeKey : 'home';
    drawerApi?.close({ resumeScroll: skipWipe || target === activeRoute });

    if (target === activeRoute && !skipWipe) {
      lenis?.scrollTo(0, { duration: 0.9 });
      return;
    }

    const route = portfolioData.routes[target];
    const swap = () => {
      if (window.location.hash !== route.hash) {
        history.pushState(null, '', route.hash);
      }
      lenis?.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
      mountRoute(target);
    };

    if (skipWipe) {
      swap();
      return;
    }

    runPageWipe({
      label: route.label,
      lenis,
      onSwap: swap,
    });
  };

  mountRoute(activeRoute);

  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-route]');
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();
    navigate(link.dataset.route);
  });

  const handleHistorySync = () => {
    const next = resolveRouteFromHash();
    if (next !== activeRoute) {
      navigate(next, { skipWipe: true });
    }
  };

  window.addEventListener('hashchange', handleHistorySync);
  window.addEventListener('popstate', handleHistorySync);

  return { navigate, getActiveRoute: () => activeRoute };
}
