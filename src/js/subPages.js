import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let subCleanups = [];

/**
 * Cleans up active subpage GSAP tweens, ScrollTriggers, and listeners.
 */
export function destroySubPages() {
  subCleanups.forEach((fn) => fn());
  subCleanups = [];
}

export const destroyAboutPage = destroySubPages;

function runSubReveal() {
  const reveals = document.querySelectorAll('.sub-reveal');
  if (!reveals.length || document.documentElement.classList.contains('motion-paused')) return;

  const tween = gsap.fromTo(
    reveals,
    { y: 24, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.65, stagger: 0.06, ease: 'power3.out' }
  );
  subCleanups.push(() => tween.kill());
}

export function initStatusPage() {
  destroySubPages();
  runSubReveal();
}

/**
 * Initializes #/about interactions: reveal, portrait ScrollTrigger parallax,
 * and 6-card Engineering Domains accordion grid.
 */
export function initAboutPage() {
  destroySubPages();
  runSubReveal();

  const portraitWrap = document.getElementById('about-portrait-frame');
  const portraitImg = document.getElementById('about-portrait-img');
  if (portraitWrap && portraitImg) {
    const parallax = gsap.fromTo(
      portraitImg,
      { y: -18 },
      {
        y: 18,
        ease: 'none',
        scrollTrigger: {
          trigger: portraitWrap,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );

    if (document.documentElement.classList.contains('motion-paused')) {
      parallax.scrollTrigger?.disable(false);
    }

    const onPause = (e) => {
      if (e.detail?.paused) parallax.scrollTrigger?.disable(false);
      else parallax.scrollTrigger?.enable();
    };
    window.addEventListener('motionpausechange', onPause);

    subCleanups.push(() => {
      window.removeEventListener('motionpausechange', onPause);
      parallax.scrollTrigger?.kill();
      parallax.kill();
    });
  }

  // Scroll-scrubbed royal-blue Education timeline animation
  const eduTimeline = document.getElementById('edu-timeline');
  const eduTrack = document.getElementById('edu-timeline-track');
  const eduFill = document.getElementById('edu-timeline-fill');
  const eduItems = Array.from(document.querySelectorAll('#edu-timeline .edu-milestone'));

  if (eduTimeline && eduTrack && eduFill && eduItems.length) {
    let thresholds = eduItems.map((_, idx) =>
      idx === 0 ? 0.015 : idx === eduItems.length - 1 ? 0.95 : idx / (eduItems.length - 1)
    );

    const syncTimelineGeometry = () => {
      const containerRect = eduTimeline.getBoundingClientRect();
      const dotCenters = eduItems.map((item) => {
        const dot = item.querySelector('.edu-dot');
        if (!dot) return 0;
        const r = dot.getBoundingClientRect();
        return r.top - containerRect.top + r.height / 2;
      });

      const firstY = dotCenters[0];
      const lastY = dotCenters[dotCenters.length - 1];
      const span = Math.max(1, lastY - firstY);

      eduTrack.style.top = `${firstY}px`;
      eduTrack.style.height = `${span}px`;

      thresholds = dotCenters.map((y, idx) => {
        if (idx === 0) return 0.015;
        if (idx === dotCenters.length - 1) return 0.95;
        return Math.min(0.9, Math.max(0.1, (y - firstY) / span));
      });
    };

    const updateMilestones = (progress) => {
      eduItems.forEach((item, idx) => {
        item.classList.toggle('is-reached', progress >= thresholds[idx]);
      });
    };

    const isStaticReducedMotion = () =>
      document.documentElement.classList.contains('motion-paused') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    syncTimelineGeometry();

    const eduTween = gsap.fromTo(
      eduFill,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: eduTimeline,
          start: 'top 68%',
          end: 'bottom 62%',
          scrub: 0.25,
          onRefresh: syncTimelineGeometry,
          onUpdate: (self) => {
            if (!isStaticReducedMotion()) {
              updateMilestones(self.progress);
            }
          },
        },
      }
    );

    const applyReducedOrActive = () => {
      if (isStaticReducedMotion()) {
        eduTween.scrollTrigger?.disable(false);
        gsap.set(eduFill, { scaleY: 1 });
        eduItems.forEach((item) => item.classList.add('is-reached'));
      } else {
        eduTween.scrollTrigger?.enable();
        updateMilestones(eduTween.scrollTrigger?.progress ?? 0);
      }
    };

    applyReducedOrActive();

    const onEduPauseChange = () => {
      applyReducedOrActive();
      ScrollTrigger.refresh();
    };
    window.addEventListener('motionpausechange', onEduPauseChange);
    window.addEventListener('resize', syncTimelineGeometry);

    subCleanups.push(() => {
      window.removeEventListener('motionpausechange', onEduPauseChange);
      window.removeEventListener('resize', syncTimelineGeometry);
      eduTween.scrollTrigger?.kill();
      eduTween.kill();
    });
  }

  // 6-card Engineering Domains expandable accordion (hover-expand on desktop + click/keyboard accessible)
  const domainCards = Array.from(document.querySelectorAll('.domain-card'));
  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const setCardExpanded = (card, expanded, { pinned = card.dataset.pinned === '1' } = {}) => {
    const btn = card.querySelector('.domain-card-trigger');
    const tiles = card.querySelectorAll('.domain-tool-tile');
    const wasOpen = card.classList.contains('is-open');

    card.dataset.pinned = pinned && expanded ? '1' : '0';
    card.classList.toggle('is-open', expanded);
    btn?.setAttribute('aria-expanded', String(expanded));

    if (!expanded) {
      if (tiles.length) {
        gsap.killTweensOf(tiles);
        gsap.set(tiles, { clearProps: 'transform,opacity' });
      }
      if (wasOpen) ScrollTrigger.refresh();
      return;
    }

    if (!wasOpen && tiles.length && !document.documentElement.classList.contains('motion-paused')) {
      gsap.fromTo(
        tiles,
        { y: 8, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.26, stagger: 0.025, ease: 'power2.out', overwrite: 'auto' }
      );
    }
    if (!wasOpen) ScrollTrigger.refresh();
  };

  domainCards.forEach((card) => {
    const btn = card.querySelector('.domain-card-trigger');
    if (!btn) return;

    const onClick = (e) => {
      const isKeyboard = e.detail === 0;
      const isOpen = card.classList.contains('is-open');
      const isPinned = card.dataset.pinned === '1';

      if (supportsHover && !isKeyboard) {
        // Mouse click on desktop: pin if unpinned, or collapse if already pinned
        if (isOpen && !isPinned) {
          setCardExpanded(card, true, { pinned: true });
          return;
        }
      }

      const next = !isOpen;
      if (next) {
        domainCards.forEach((other) => {
          if (other !== card) setCardExpanded(other, false, { pinned: false });
        });
      }
      setCardExpanded(card, next, { pinned: next });
    };

    btn.addEventListener('click', onClick);
    subCleanups.push(() => btn.removeEventListener('click', onClick));

    if (supportsHover) {
      const onMouseEnter = () => {
        domainCards.forEach((other) => {
          if (other !== card && other.dataset.pinned !== '1') {
            setCardExpanded(other, false, { pinned: false });
          }
        });
        if (!card.classList.contains('is-open')) {
          setCardExpanded(card, true, { pinned: card.dataset.pinned === '1' });
        }
      };

      const onMouseLeave = () => {
        if (card.dataset.pinned === '1') return;
        setCardExpanded(card, false, { pinned: false });
      };

      card.addEventListener('mouseenter', onMouseEnter);
      card.addEventListener('mouseleave', onMouseLeave);
      subCleanups.push(() => {
        card.removeEventListener('mouseenter', onMouseEnter);
        card.removeEventListener('mouseleave', onMouseLeave);
      });
    }
  });
}

/**
 * Initializes #/services interactions: blue-flood rows + click-to-prefill Contact route.
 */
export function initServicesPage({ onSelectService } = {}) {
  destroySubPages();
  runSubReveal();

  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const rows = document.querySelectorAll('.service-flood-row');

  rows.forEach((row) => {
    const bg = row.querySelector('.service-flood-bg');
    if (bg) {
      gsap.set(bg, { yPercent: 100 });

      if (supportsFinePointer) {
        const onEnter = () => {
          gsap.killTweensOf(bg);
          row.classList.add('is-hovered');
          gsap.fromTo(bg, { yPercent: 100 }, { yPercent: 0, duration: 0.4, ease: 'power2.out' });
        };

        const onLeave = () => {
          gsap.killTweensOf(bg);
          row.classList.remove('is-hovered');
          gsap.to(bg, {
            yPercent: -100,
            duration: 0.35,
            ease: 'power2.in',
            onComplete: () => gsap.set(bg, { yPercent: 100 }),
          });
        };

        const onCancel = () => {
          gsap.killTweensOf(bg);
          row.classList.remove('is-hovered');
          gsap.set(bg, { yPercent: 100 });
        };

        row.addEventListener('mouseenter', onEnter);
        row.addEventListener('mouseleave', onLeave);
        row.addEventListener('pointercancel', onCancel);

        subCleanups.push(() => {
          row.removeEventListener('mouseenter', onEnter);
          row.removeEventListener('mouseleave', onLeave);
          row.removeEventListener('pointercancel', onCancel);
          gsap.killTweensOf(bg);
        });
      }
    }

    const onClick = (e) => {
      const title = row.dataset.serviceTitle;
      if (title && onSelectService) {
        e.preventDefault();
        e.stopPropagation();
        onSelectService(title);
      }
    };
    row.addEventListener('click', onClick);
    subCleanups.push(() => row.removeEventListener('click', onClick));
  });
}

/**
 * Initializes #/credentials interactions: category filter pills + smooth reveal.
 */
export function initCredentialsPage() {
  destroySubPages();
  runSubReveal();

  const filterBtns = document.querySelectorAll('[data-cred-filter]');
  const rows = document.querySelectorAll('.credential-row');
  let activeCategory = 'All';

  const syncPills = () => {
    filterBtns.forEach((btn) => {
      const active = btn.dataset.credFilter === activeCategory;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('bg-[#1C1D20]', active);
      btn.classList.toggle('text-white', active);
      btn.classList.toggle('border-[#1C1D20]', active);
      btn.classList.toggle('border-black/20', !active);
      btn.classList.toggle('text-[#1C1D20]', !active);
      btn.classList.toggle('hover:text-white', !active);
    });
  };

  const applyFilter = (animate = true) => {
    const visible = [];
    rows.forEach((row) => {
      const match = activeCategory === 'All' || row.dataset.credCategory === activeCategory;
      row.classList.toggle('hidden', !match);
      if (match) visible.push(row);
    });

    if (animate && visible.length && !document.documentElement.classList.contains('motion-paused')) {
      gsap.fromTo(
        visible,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.02, ease: 'power2.out', overwrite: 'auto' }
      );
    }
    ScrollTrigger.refresh();
  };

  filterBtns.forEach((btn) => {
    const onClick = () => {
      const next = btn.dataset.credFilter;
      if (!next || next === activeCategory) return;
      activeCategory = next;
      syncPills();
      applyFilter(true);
    };
    btn.addEventListener('click', onClick);
    subCleanups.push(() => btn.removeEventListener('click', onClick));
  });

  syncPills();
  applyFilter(false);
}

/**
 * Initializes #/contact interactions: Services pre-fill, form validation,
 * mailto draft launcher + confirmation feedback, and WhatsApp pre-filled link.
 */
export function initContactPage({ prefillService = '', email = 'hammadfida1@gmail.com', onSuccess } = {}) {
  destroySubPages();
  runSubReveal();

  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const orgInput = document.getElementById('contact-org');
  const serviceInput = document.getElementById('contact-service');
  const msgInput = document.getElementById('contact-message');
  const errorEl = document.getElementById('contact-error');
  const feedbackEl = document.getElementById('contact-feedback');
  const draftLinkEl = document.getElementById('contact-draft-reopen');
  const whatsappBtn = document.getElementById('contact-whatsapp-btn');

  if (serviceInput && prefillService) {
    serviceInput.value = prefillService;
  }

  const updateWhatsAppHref = () => {
    if (!whatsappBtn) return;
    const name = nameInput?.value.trim() || '';
    const service = serviceInput?.value.trim() || '';
    const msg = msgInput?.value.trim() || '';
    const parts = [];
    if (name) parts.push(`Hi Hammad, I'm ${name}.`);
    else parts.push('Hi Hammad, I would like to discuss a project.');
    if (service) parts.push(`Service: ${service}.`);
    if (msg) parts.push(msg);

    const encoded = encodeURIComponent(parts.join(' '));
    whatsappBtn.setAttribute('href', `https://wa.me/923395121005?text=${encoded}`);
  };

  updateWhatsAppHref();

  if (whatsappBtn && onSuccess) {
    const onWhatsappClick = () => {
      setTimeout(() => onSuccess(), 160);
    };
    whatsappBtn.addEventListener('click', onWhatsappClick);
    subCleanups.push(() => whatsappBtn.removeEventListener('click', onWhatsappClick));
  }

  const inputs = [nameInput, emailInput, orgInput, serviceInput, msgInput].filter(Boolean);
  inputs.forEach((inp) => {
    const onInput = () => {
      errorEl?.classList.add('hidden');
      updateWhatsAppHref();
    };
    inp.addEventListener('input', onInput);
    subCleanups.push(() => inp.removeEventListener('input', onInput));
  });

  if (form) {
    const onSubmit = (e) => {
      e.preventDefault();

      const name = nameInput?.value.trim() || '';
      const senderEmail = emailInput?.value.trim() || '';
      const org = orgInput?.value.trim() || '';
      const service = serviceInput?.value.trim() || '';
      const message = msgInput?.value.trim() || '';

      if (!name) {
        if (errorEl) {
          errorEl.textContent = 'Please enter your name.';
          errorEl.classList.remove('hidden');
        }
        nameInput?.focus();
        return;
      }

      if (!senderEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
        if (errorEl) {
          errorEl.textContent = 'Please enter a valid email address.';
          errorEl.classList.remove('hidden');
        }
        emailInput?.focus();
        return;
      }

      if (!message) {
        if (errorEl) {
          errorEl.textContent = 'Please enter a short message about your project.';
          errorEl.classList.remove('hidden');
        }
        msgInput?.focus();
        return;
      }

      errorEl?.classList.add('hidden');

      const subject = `Project Inquiry from ${name}${org ? ` (${org})` : ''}`;
      const bodyLines = [
        `Name: ${name}`,
        `Email: ${senderEmail}`,
        `Organization: ${org || 'N/A'}`,
        `Service: ${service || 'General Inquiry'}`,
        '',
        'Message:',
        message,
      ];
      const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
        bodyLines.join('\n')
      )}`;

      if (draftLinkEl) {
        draftLinkEl.setAttribute('href', mailtoUrl);
      }
      if (feedbackEl) {
        feedbackEl.dataset.lastMailto = mailtoUrl;
        feedbackEl.classList.remove('hidden');
      }

      // Trigger mail client draft cleanly via anchor click
      const launcher = document.createElement('a');
      launcher.href = mailtoUrl;
      launcher.style.display = 'none';
      document.body.appendChild(launcher);
      launcher.click();
      launcher.remove();

      if (onSuccess) {
        setTimeout(() => onSuccess(), 160);
      }
    };

    form.addEventListener('submit', onSubmit);
    subCleanups.push(() => form.removeEventListener('submit', onSubmit));
  }
}
