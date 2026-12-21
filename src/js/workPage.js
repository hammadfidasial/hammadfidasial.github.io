import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { portfolioData } from '../data/portfolioData.js';
import { renderProjectMockup } from './mockups.js';

let workCleanups = [];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(url) {
  const str = String(url ?? '').trim();
  return /^https:\/\//.test(str) ? str : '';
}

function sanitizeHexColor(value, fallback = '#1C1D20') {
  const str = String(value ?? '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(str) ? str : fallback;
}

/**
 * Cleans up all Work page listeners, floating preview tweens, and modal state.
 */
export function destroyWorkPage() {
  workCleanups.forEach((fn) => fn());
  workCleanups = [];
}

/**
 * Initializes Phase 3 Work page interactions:
 * - Header reveal
 * - Category filtering ("All", "Web", "AI & Agents", "Extensions", "Open Source")
 * - List / Grid view toggle with smooth transitions
 * - Desktop floating preview modal + faster #059669 "View" cursor via gsap.quickTo
 * - Editorial Project Detail Modal (clickable from both List & Grid views)
 */
export function initWorkPage({ lenis, navigate } = {}) {
  destroyWorkPage();

  const projects = portfolioData.allProjects || [];
  let activeCategory = 'All';
  let activeView = 'list';

  const filterBtns = document.querySelectorAll('[data-work-filter]');
  const viewBtns = document.querySelectorAll('[data-work-view]');
  const listViewEl = document.getElementById('work-list-view');
  const gridViewEl = document.getElementById('work-grid-view');
  const listRowsWrap = document.getElementById('work-list-rows');
  const gridCardsWrap = document.getElementById('work-grid-cards');
  const emptyStateEl = document.getElementById('work-empty-state');

  const previewModal = document.getElementById('work-preview-modal');
  const previewSlider = document.getElementById('work-preview-slider');
  const viewCursor = document.getElementById('work-view-cursor');

  const detailModal = document.getElementById('project-detail-modal');
  const detailPanel = document.getElementById('project-detail-panel');
  const detailCloseBtn = document.getElementById('project-detail-close');
  const detailContent = document.getElementById('project-detail-content');

  // 1. Work page headline entrance reveal
  const revealEls = document.querySelectorAll('.work-reveal');
  if (revealEls.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const t = gsap.fromTo(
      revealEls,
      { y: 26, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out' }
    );
    workCleanups.push(() => t.kill());
  }

  // 2. Desktop floating hover-preview modal + "View" cursor
  const isDesktopInteractive = () =>
    window.matchMedia('(hover: hover) and (pointer: fine)').matches && window.innerWidth >= 768;

  let previewActive = false;
  let modalX = null;
  let modalY = null;
  let cursorX = null;
  let cursorY = null;

  if (previewModal && previewSlider && viewCursor) {
    gsap.set([previewModal, viewCursor], { scale: 0, autoAlpha: 0, xPercent: -50, yPercent: -50 });
    modalX = gsap.quickTo(previewModal, 'left', { duration: 0.72, ease: 'power3.out' });
    modalY = gsap.quickTo(previewModal, 'top', { duration: 0.72, ease: 'power3.out' });
    cursorX = gsap.quickTo(viewCursor, 'left', { duration: 0.42, ease: 'power3.out' });
    cursorY = gsap.quickTo(viewCursor, 'top', { duration: 0.42, ease: 'power3.out' });
  }

  const showPreview = (projectIdx, clientX, clientY) => {
    if (!previewModal || !previewSlider || !viewCursor) return;
    if (!isDesktopInteractive() || activeView !== 'list') return;

    if (!previewActive) {
      previewActive = true;
      gsap.set(previewModal, { left: clientX, top: clientY });
      gsap.set(viewCursor, { left: clientX, top: clientY });
      gsap.to([previewModal, viewCursor], {
        scale: 1,
        autoAlpha: 1,
        duration: 0.35,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }

    gsap.to(previewSlider, {
      yPercent: -projectIdx * 100,
      duration: 0.48,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const hidePreview = () => {
    if (!previewActive || !previewModal || !viewCursor) return;
    previewActive = false;
    gsap.to([previewModal, viewCursor], {
      scale: 0,
      autoAlpha: 0,
      duration: 0.26,
      ease: 'power3.in',
      overwrite: 'auto',
    });
  };

  if (listRowsWrap) {
    const onMouseMove = (e) => {
      if (!isDesktopInteractive() || activeView !== 'list') {
        hidePreview();
        return;
      }
      modalX?.(e.clientX);
      modalY?.(e.clientY);
      cursorX?.(e.clientX);
      cursorY?.(e.clientY);
    };

    const onMouseOver = (e) => {
      const row = e.target.closest('.work-table-row');
      if (!row || row.classList.contains('hidden')) return;
      const idx = Number(row.dataset.projectIdx || 0);
      showPreview(idx, e.clientX, e.clientY);
    };

    listRowsWrap.addEventListener('mousemove', onMouseMove);
    listRowsWrap.addEventListener('mouseover', onMouseOver);
    listRowsWrap.addEventListener('mouseleave', hidePreview);

    const onResize = () => {
      if (!isDesktopInteractive()) hidePreview();
    };
    window.addEventListener('resize', onResize);

    workCleanups.push(() => {
      listRowsWrap.removeEventListener('mousemove', onMouseMove);
      listRowsWrap.removeEventListener('mouseover', onMouseOver);
      listRowsWrap.removeEventListener('mouseleave', hidePreview);
      window.removeEventListener('resize', onResize);
      hidePreview();
    });
  }

  // 3. Project Detail Modal
  let modalOpen = false;

  const closeDetailModal = () => {
    if (!modalOpen || !detailModal || !detailPanel) return;
    modalOpen = false;

    gsap.to(detailPanel, { y: 20, opacity: 0, duration: 0.24, ease: 'power2.in' });
    gsap.to(detailModal, {
      autoAlpha: 0,
      duration: 0.26,
      ease: 'power2.in',
      onComplete: () => {
        detailModal.classList.add('hidden');
        detailModal.setAttribute('aria-hidden', 'true');
        lenis?.start();
      },
    });
  };

  const openDetailModal = (projectId) => {
    const project = projects.find((p) => p.id === projectId);
    if (!project || !detailModal || !detailPanel || !detailContent) return;

    hidePreview();
    modalOpen = true;
    lenis?.stop();

    const safeLiveUrl = sanitizeUrl(project.liveUrl);
    const primaryCta = safeLiveUrl
      ? `
        <a
          href="${escapeHtml(safeLiveUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#059669] hover:bg-[#047857] text-white text-sm font-normal transition-colors"
        >
          <span>${escapeHtml(project.liveLabel || 'Open Live Site ↗')}</span>
        </a>
      `
      : `
        <button
          type="button"
          data-detail-contact
          class="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1C1D20] hover:bg-[#059669] text-white text-sm font-normal transition-colors cursor-pointer"
        >
          <span>Request Demo via Contact →</span>
        </button>
      `;

    const safeSecondaryUrl = sanitizeUrl(project.secondaryUrl);
    const secondaryCta = safeSecondaryUrl
      ? `
        <a
          href="${escapeHtml(safeSecondaryUrl)}"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-black/20 hover:border-[#059669] hover:text-[#059669] text-[#1C1D20] text-sm font-normal transition-colors"
        >
          <span>${escapeHtml(project.secondaryLabel || 'Read Case Study ↗')}</span>
        </a>
      `
      : '';

    detailContent.innerHTML = `
      <div class="flex flex-wrap items-center gap-2.5 pr-12">
        <span class="text-[11px] uppercase tracking-[0.2em] text-[#1C1D20]/50">
          ${escapeHtml(project.focus)}
        </span>
        <span class="text-black/20">·</span>
        <span class="px-3 py-1 rounded-full bg-[#1C1D20]/6 text-xs text-[#1C1D20]/80 font-medium">
          ${escapeHtml(project.status)}
        </span>
        <span class="px-3 py-1 rounded-full border border-black/15 text-xs text-[#1C1D20]/60 tabular-nums">
          ${escapeHtml(project.year)}
        </span>
      </div>

      <h2 id="project-detail-title" class="mt-3 text-2xl sm:text-4xl font-normal tracking-tight text-[#1C1D20]">
        ${escapeHtml(project.title)}
      </h2>

      <div
        class="mt-6 w-full aspect-[16/9] rounded-xl overflow-hidden border border-black/10 p-4 sm:p-6 flex items-center justify-center"
        style="background-color: ${escapeHtml(sanitizeHexColor(project.frameBg))};"
      >
        <div class="w-full h-full rounded-lg overflow-hidden shadow-xl">
          ${renderProjectMockup(project.mockupType, project)}
        </div>
      </div>

      <p class="mt-6 text-base sm:text-lg text-[#1C1D20]/75 font-light leading-relaxed">
        ${escapeHtml(project.summary)}
      </p>

      <div class="mt-6 flex flex-wrap gap-2">
        ${project.stack
          .map(
            (tech) => `
          <span class="px-3.5 py-1.5 rounded-full border border-black/15 text-xs text-[#1C1D20]/80">
            ${escapeHtml(tech)}
          </span>
        `
          )
          .join('')}
      </div>

      <div class="mt-8 pt-6 border-t border-black/10 flex flex-wrap gap-3">
        ${primaryCta}
        ${secondaryCta}
      </div>
    `;

    const contactBtn = detailContent.querySelector('[data-detail-contact]');
    contactBtn?.addEventListener('click', () => {
      closeDetailModal();
      navigate?.('contact');
    });

    detailModal.classList.remove('hidden');
    detailModal.setAttribute('aria-hidden', 'false');
    gsap.fromTo(detailModal, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
    gsap.fromTo(
      detailPanel,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.36, ease: 'power3.out' }
    );
  };

  if (detailModal) {
    const onBackdropClick = (e) => {
      if (e.target === detailModal) closeDetailModal();
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && modalOpen) closeDetailModal();
    };
    detailModal.addEventListener('click', onBackdropClick);
    detailCloseBtn?.addEventListener('click', closeDetailModal);
    document.addEventListener('keydown', onKeyDown);

    workCleanups.push(() => {
      detailModal.removeEventListener('click', onBackdropClick);
      detailCloseBtn?.removeEventListener('click', closeDetailModal);
      document.removeEventListener('keydown', onKeyDown);
      if (modalOpen) {
        modalOpen = false;
        detailModal.classList.add('hidden');
        lenis?.start();
      }
    });
  }

  // Click delegation on List rows & Grid cards to open Project Detail Modal
  const onWorkItemClick = (e) => {
    const trigger = e.target.closest('[data-project-id]');
    if (!trigger) return;
    e.preventDefault();
    openDetailModal(trigger.dataset.projectId);
  };

  listRowsWrap?.addEventListener('click', onWorkItemClick);
  gridCardsWrap?.addEventListener('click', onWorkItemClick);
  workCleanups.push(() => {
    listRowsWrap?.removeEventListener('click', onWorkItemClick);
    gridCardsWrap?.removeEventListener('click', onWorkItemClick);
  });

  // 4. Category Filter & View Toggle Logic
  const syncFilterStyles = () => {
    filterBtns.forEach((btn) => {
      const active = btn.dataset.workFilter === activeCategory;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('bg-[#1C1D20]', active);
      btn.classList.toggle('text-white', active);
      btn.classList.toggle('border-[#1C1D20]', active);
      btn.classList.toggle('border-black/20', !active);
      btn.classList.toggle('text-[#1C1D20]', !active);
      btn.classList.toggle('hover:text-white', !active);
    });
  };

  const syncViewStyles = () => {
    viewBtns.forEach((btn) => {
      const active = btn.dataset.workView === activeView;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('bg-[#1C1D20]', active);
      btn.classList.toggle('text-white', active);
      btn.classList.toggle('border-[#1C1D20]', active);
      btn.classList.toggle('border-black/20', !active);
      btn.classList.toggle('text-[#1C1D20]', !active);
      btn.classList.toggle('hover:text-white', !active);
    });
  };

  const applyFilterAndView = ({ animate = true } = {}) => {
    hidePreview();
    let visibleCount = 0;

    const matchingEls = [];
    const applyMatches = (container, selector) => {
      if (!container) return;
      container.querySelectorAll(selector).forEach((el) => {
        const cats = (el.dataset.categories || '').split('|');
        const matches = activeCategory === 'All' || cats.includes(activeCategory);
        el.classList.toggle('hidden', !matches);
        if (matches) {
          matchingEls.push(el);
        }
      });
    };

    applyMatches(listRowsWrap, '.work-table-row');
    applyMatches(gridCardsWrap, '.work-grid-card');
    visibleCount = listRowsWrap
      ? listRowsWrap.querySelectorAll('.work-table-row:not(.hidden)').length
      : 0;

    if (emptyStateEl) {
      emptyStateEl.classList.toggle('hidden', visibleCount > 0);
    }

    if (listViewEl && gridViewEl) {
      listViewEl.classList.toggle('hidden', activeView !== 'list');
      gridViewEl.classList.toggle('hidden', activeView !== 'grid');
    }

    if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const targetContainer = activeView === 'list' ? listRowsWrap : gridCardsWrap;
      const visibleItems = targetContainer
        ? Array.from(targetContainer.children).filter((el) => !el.classList.contains('hidden'))
        : [];
      if (visibleItems.length) {
        gsap.fromTo(
          visibleItems,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.03, ease: 'power2.out', overwrite: 'auto' }
        );
      }
    }

    ScrollTrigger.refresh();
  };

  filterBtns.forEach((btn) => {
    const onClick = () => {
      const next = btn.dataset.workFilter;
      if (!next || next === activeCategory) return;
      activeCategory = next;
      syncFilterStyles();
      applyFilterAndView({ animate: true });
    };
    btn.addEventListener('click', onClick);
    workCleanups.push(() => btn.removeEventListener('click', onClick));
  });

  viewBtns.forEach((btn) => {
    const onClick = () => {
      const next = btn.dataset.workView;
      if (!next || next === activeView) return;
      activeView = next;
      syncViewStyles();
      applyFilterAndView({ animate: true });
    };
    btn.addEventListener('click', onClick);
    workCleanups.push(() => btn.removeEventListener('click', onClick));
  });

  syncFilterStyles();
  syncViewStyles();
  applyFilterAndView({ animate: false });
}
