const root = document.documentElement;

const themeButton = document.querySelector('.cord');
const themeHint = document.querySelector('.theme-hint');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const themeColor = document.querySelector('meta[name="theme-color"]');
let changingTheme = false;
let pull = null;

function syncThemeControl() {
  const light = root.dataset.theme === 'light';
  themeButton.setAttribute('aria-checked', String(light));
  themeHint.textContent = light ? 'Pull for dark' : 'Pull for light';
  themeColor.content = light ? '#f5f6ef' : '#091316';
}

syncThemeControl();

function toggleTheme() {
  if (changingTheme) return;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';

  function applyTheme() {
    root.dataset.theme = next;
    syncThemeControl();
    try {
      localStorage.setItem('hammad-theme', next);
    } catch {
      // The theme still works for this visit when storage is unavailable.
    }
  }

  if (!document.startViewTransition || reduceMotion.matches) {
    applyTheme();
    return;
  }

  const handle = themeButton.querySelector('.cord-handle').getBoundingClientRect();
  const x = handle.left + handle.width / 2;
  const y = handle.top + handle.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  changingTheme = true;
  root.classList.add('theme-animating');
  const transition = document.startViewTransition(applyTheme);

  transition.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 720, easing: 'cubic-bezier(.75,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
    );
  }).catch(() => {
    // A skipped transition still applies the theme.
  });

  const finish = () => {
    changingTheme = false;
    root.classList.remove('theme-animating');
  };
  transition.finished.then(finish, finish);
}

themeButton.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0 || changingTheme) return;
  pull = { id: event.pointerId, x: event.clientX, y: event.clientY };
  themeButton.setPointerCapture(pull.id);
  themeButton.classList.add('is-dragging');
});

themeButton.addEventListener('pointermove', (event) => {
  if (pull?.id !== event.pointerId) return;
  const dy = event.clientY - pull.y;
  themeButton.style.setProperty('--pull', `${Math.min(72, Math.max(0, dy * .72))}px`);
  themeButton.classList.toggle('is-armed', dy >= 38);
});

function resetPull(event) {
  if (pull?.id !== event.pointerId) return;
  pull = null;
  themeButton.classList.remove('is-dragging', 'is-armed');
  themeButton.style.setProperty('--pull', '0px');
  if (themeButton.hasPointerCapture(event.pointerId)) themeButton.releasePointerCapture(event.pointerId);
}

themeButton.addEventListener('pointerup', (event) => {
  if (pull?.id !== event.pointerId) return;
  const dy = event.clientY - pull.y;
  const tap = Math.hypot(event.clientX - pull.x, dy) < 9;
  if (tap || dy >= 38) toggleTheme();
  resetPull(event);
});

themeButton.addEventListener('pointercancel', resetPull);
themeButton.addEventListener('lostpointercapture', resetPull);
themeButton.addEventListener('click', (event) => {
  if (event.detail === 0) toggleTheme();
});

const header = document.querySelector('.site-header');
const nav = document.querySelector('.main-nav');
const menuToggle = header.querySelector('.menu-toggle');
const mobileNav = window.matchMedia('(max-width: 1120px)');
const navigation = [...header.querySelectorAll('[data-section-link]')].map((link) => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
})).sort((first, second) =>
  first.section.compareDocumentPosition(second.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
);
let activeLink;
let navFrame = 0;

function updateNavigation() {
  navFrame = 0;
  header.classList.toggle('is-scrolled', window.scrollY > 24);
  const scanLine = window.scrollY + header.offsetHeight + 26;
  let current = navigation[0].link;

  for (const { link, section } of navigation) {
    let position = 0;
    for (let element = section; element; element = element.offsetParent) {
      position += element.offsetTop;
    }
    if (position > scanLine) break;
    current = link;
  }

  if (current !== activeLink) {
    activeLink?.removeAttribute('aria-current');
    current.setAttribute('aria-current', 'location');
    activeLink = current;
  }
}

function scheduleNavigationUpdate() {
  if (!navFrame) navFrame = requestAnimationFrame(updateNavigation);
}

function setMenuOpen(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
}

header.classList.add('nav-ready');
menuToggle.hidden = false;
activeLink = header.querySelector('[aria-current]');
updateNavigation();

window.addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
window.addEventListener('resize', scheduleNavigationUpdate, { passive: true });
window.addEventListener('hashchange', scheduleNavigationUpdate);
mobileNav.addEventListener('change', () => {
  if (mobileNav.matches && nav.contains(document.activeElement)) menuToggle.focus();
  setMenuOpen(false);
});

menuToggle.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') === 'false');
});

header.addEventListener('click', (event) => {
  if (event.target.closest('a, .theme-control')) setMenuOpen(false);
});

document.addEventListener('click', (event) => {
  if (!header.contains(event.target)) setMenuOpen(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menuToggle.getAttribute('aria-expanded') !== 'true') return;
  setMenuOpen(false);
  menuToggle.focus();
});

const reel = document.querySelector('.hero-reel');
const reelToggle = document.querySelector('.reel-toggle');
const reelLabel = reelToggle.querySelector('.reel-label');
let reelWanted = !reduceMotion.matches && !navigator.connection?.saveData;
let reelVisible = !('IntersectionObserver' in window);
let reelReady = false;

function refreshReelControl() {
  const playing = !reel.paused;
  reelToggle.classList.toggle('is-playing', playing);
  reelLabel.textContent = playing ? 'Pause reel' : 'Play reel';
  reelToggle.setAttribute('aria-label', playing ? 'Pause background reel' : 'Play background reel');
}

function updateReel() {
  if (!reelReady || !reelWanted || !reelVisible || document.hidden) {
    reel.pause();
    return;
  }
  if (!reel.hasAttribute('src')) reel.src = reel.dataset.src;
  reel.play().catch(refreshReelControl);
}

reelToggle.hidden = false;
reel.addEventListener('play', refreshReelControl);
reel.addEventListener('pause', refreshReelControl);
reel.addEventListener('error', () => {
  reelToggle.hidden = true;
});

reelToggle.addEventListener('click', () => {
  reelWanted = reel.paused;
  reelReady = true;
  updateReel();
});

reduceMotion.addEventListener('change', (event) => {
  if (event.matches) {
    reelWanted = false;
    updateReel();
  }
});

document.addEventListener('visibilitychange', updateReel);

function scheduleReel() {
  const enableReel = () => {
    reelReady = true;
    updateReel();
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(enableReel, { timeout: 1500 });
  else window.setTimeout(enableReel, 0);
}

if (document.readyState === 'complete') scheduleReel();
else window.addEventListener('load', scheduleReel, { once: true });

if ('IntersectionObserver' in window) {
  const mediaObserver = new IntersectionObserver(([entry]) => {
    reelVisible = entry.isIntersecting;
    updateReel();
  });
  mediaObserver.observe(reel);

  if (!reduceMotion.matches) {
    const sectionObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      });
    }, { threshold: .12 });
    document.querySelectorAll('.section:not(.expertise)').forEach((section) => sectionObserver.observe(section));

    root.classList.add('motion-items');
    const itemObserver = new IntersectionObserver((entries, observer) => {
      let entering = 0;
      entries.forEach((entry) => {
        const item = entry.target;
        const isStackCard = item.classList.contains('tech-stack-card');
        if (!entry.isIntersecting) {
          if (isStackCard) item.classList.remove('stack-in-view');
          return;
        }
        if (entry.intersectionRatio < .12 || item.classList.contains('stack-in-view')) return;
        const interval = isStackCard ? .14 : .085;
        item.style.setProperty('--reveal-delay', `${Math.min(entering, 3) * interval}s`);
        item.classList.add('has-entered');
        if (isStackCard) item.classList.add('stack-in-view');
        else observer.unobserve(item);
        entering += 1;
      });
    }, { threshold: [0, .12] });

    document.querySelectorAll('.project, .tech-stack-card, .timeline > li, .credential-card')
      .forEach((item) => itemObserver.observe(item));
  }
}

function initExpertiseScroll(section) {
  const board = section.querySelector('.expertise-board');
  const cards = [...board.querySelectorAll('.expertise-card')];
  const routePaths = board.querySelectorAll('.expertise-route path');
  const stacked = window.matchMedia('(max-width: 760px)');
  let centers = [];
  let visible = false;
  let activeCard = null;
  let frame = 0;

  function update() {
    frame = 0;
    if (!visible || reduceMotion.matches) return;

    const readingLine = window.innerHeight * .58 - board.getBoundingClientRect().top;
    const progress = Math.max(0, Math.min(1, readingLine / centers.at(-1)));
    board.style.setProperty('--expertise-remaining', 1 - progress);

    const index = centers.findIndex((center, i) => readingLine <= (center + (centers[i + 1] ?? Infinity)) / 2);
    const next = readingLine >= 0 && readingLine <= board.offsetHeight ? cards[index] : null;
    if (next === activeCard) return;
    activeCard?.removeAttribute('data-active');
    next?.setAttribute('data-active', '');
    activeCard = next;
  }

  function scheduleUpdate() {
    if (visible && !reduceMotion.matches && !frame) frame = requestAnimationFrame(update);
  }

  function measureRoute() {
    const pins = cards.map((card) => ({ x: card.offsetLeft + card.offsetWidth / 2, y: card.offsetTop }));
    centers = pins.map((pin, i) => pin.y + cards[i].offsetHeight / 2);
    const first = pins[0];
    let path;

    if (stacked.matches) {
      path = `M ${first.x} 0 V ${pins.at(-1).y}`;
    } else {
      path = `M 0 ${first.y + 83} C ${first.x * .3} ${first.y + 95}, ${first.x * .72} ${first.y + 2}, ${first.x} ${first.y}`;
      for (let i = 1; i < pins.length; i += 1) {
        const from = pins[i - 1];
        const to = pins[i];
        const bend = (to.y - from.y) * .62;
        path += ` C ${from.x} ${from.y + bend}, ${to.x} ${to.y - bend}, ${to.x} ${to.y}`;
      }
    }

    routePaths.forEach((line) => line.setAttribute('d', path));
    scheduleUpdate();
  }

  measureRoute();
  if ('ResizeObserver' in window) {
    new ResizeObserver(measureRoute).observe(board);
    window.addEventListener('resize', scheduleUpdate, { passive: true });
  } else {
    window.addEventListener('resize', measureRoute, { passive: true });
  }

  if ('IntersectionObserver' in window) {
    section.classList.add('expertise-scroll');
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      scheduleUpdate();
    }).observe(board);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    reduceMotion.addEventListener('change', scheduleUpdate);
  }
}

initExpertiseScroll(document.querySelector('#expertise'));

const filters = document.querySelector('.filters');
const filterButtons = [...filters.querySelectorAll('button')];
const projects = [...document.querySelectorAll('.project')];
const workInProgress = document.querySelector('#projects-in-development');
const showProjects = document.querySelector('.project-more');
const filterStatus = document.querySelector('#filter-status');
const mobileProjects = window.matchMedia('(max-width: 720px)');
const featuredProjectCount = 4;
let projectFilter = 'all';
let allProjectsExpanded = false;

function updateProjects(announce = false) {
  const matching = projects.filter((project) =>
    projectFilter === 'all' || project.dataset.category.split(' ').includes(projectFilter));
  const canCollapse = mobileProjects.matches && projectFilter === 'all' && matching.length > featuredProjectCount;
  const visible = canCollapse && !allProjectsExpanded ? matching.slice(0, featuredProjectCount) : matching;

  projects.forEach((project) => { project.hidden = !visible.includes(project); });
  workInProgress.hidden = !visible.some((project) => workInProgress.contains(project));
  showProjects.hidden = !canCollapse;
  showProjects.setAttribute('aria-expanded', String(allProjectsExpanded));
  showProjects.textContent = allProjectsExpanded ? 'Show fewer projects' : 'View all projects';
  filterButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === projectFilter)));
  if (announce) filterStatus.textContent = `${visible.length} of ${matching.length} projects shown`;
  scheduleNavigationUpdate();
}

function revealLinkedProject() {
  const target = projects.find((project) => '#' + project.id === location.hash);
  if (!target) return;
  projectFilter = 'all';
  allProjectsExpanded = true;
  updateProjects();
  if (document.readyState === 'complete') target.scrollIntoView();
}

filters.hidden = false;
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    projectFilter = button.dataset.filter;
    updateProjects(true);
  });
});

showProjects.addEventListener('click', () => {
  allProjectsExpanded = !allProjectsExpanded;
  updateProjects(true);
  if (allProjectsExpanded) {
    const heading = projects[featuredProjectCount].querySelector('h3');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    projects[featuredProjectCount].scrollIntoView({ block: 'nearest' });
  } else {
    showProjects.scrollIntoView({ block: 'nearest' });
  }
});

mobileProjects.addEventListener('change', () => {
  if (projects.slice(featuredProjectCount).some((project) => project.contains(document.activeElement))) {
    allProjectsExpanded = true;
  }
  updateProjects();
});
window.addEventListener('hashchange', revealLinkedProject);
if (projects.some((project) => '#' + project.id === location.hash)) revealLinkedProject();
else updateProjects();

function initCredentialSlider(slider) {
  const track = slider.querySelector('.credential-scroll');
  const list = track.querySelector('.credential-list');
  const originals = [...list.children];
  const previous = slider.querySelector('.credential-prev');
  const next = slider.querySelector('.credential-next');
  const motion = slider.querySelector('.credential-motion');
  const speed = 50;
  let position = 0;
  let loopWidth = 0;
  let step = 0;
  let frame = 0;
  let lastFrame = null;
  let animation = null;
  let gesture = null;
  let suppressClick = false;
  let visible = false;
  let hovering = false;
  let keyboardInside = false;
  let autoplay = true;
  let touchCard = null;
  let touchTimer = null;

  const copies = originals.map((card) => {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.setAttribute('data-credential-copy', '');
    copy.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
    copy.querySelectorAll('a').forEach((link) => { link.tabIndex = -1; });
    copy.querySelector('.credential-toggle').remove();
    return copy;
  });
  const allCards = [...originals, ...copies];
  list.append(...copies);
  track.classList.add('is-enhanced');
  track.classList.toggle('is-marquee', !reduceMotion.matches);

  function wrap(value) {
    return ((value % loopWidth) + loopWidth) % loopWidth;
  }

  function paint() {
    if (loopWidth && !reduceMotion.matches) list.style.setProperty('--credential-offset', -wrap(position) + 'px');
  }

  function canAutoScroll() {
    return visible && autoplay && !reduceMotion.matches && !hovering && !keyboardInside &&
      !gesture && !touchCard && touchTimer === null;
  }

  function schedule() {
    if (!frame && !document.hidden && (animation || canAutoScroll())) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = 0;
    if (animation) {
      animation.started ??= now;
      const progress = Math.min(1, (now - animation.started) / 400);
      position = animation.from + (animation.to - animation.from) * (1 - (1 - progress) ** 3);
      if (progress === 1) animation = null;
    } else if (canAutoScroll() && lastFrame !== null) {
      position += speed * Math.min(now - lastFrame, 64) / 1000;
    }

    if (loopWidth && !animation && !gesture) position = wrap(position);
    paint();
    lastFrame = animation || canAutoScroll() ? now : null;
    schedule();
  }

  function measure() {
    const start = originals[0].getBoundingClientRect().left;
    const newStep = originals[1].getBoundingClientRect().left - start;
    const width = reduceMotion.matches ? newStep * originals.length : copies[0].getBoundingClientRect().left - start;
    if (!width || !newStep) return;
    if (loopWidth && width !== loopWidth) position = wrap(position) * width / loopWidth;
    if (width !== loopWidth) animation = null;
    loopWidth = width;
    step = width / originals.length;
    if (gesture) gesture.origin = position;
    syncControls();
    paint();
    schedule();
  }

  function syncControls() {
    const native = reduceMotion.matches;
    const atStart = track.scrollLeft <= 1;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    previous.setAttribute('aria-disabled', String(native && atStart));
    next.setAttribute('aria-disabled', String(native && atEnd));
    motion.hidden = native;
    motion.textContent = autoplay ? 'Pause auto-scroll' : 'Resume auto-scroll';
  }

  function waitAfterTouch() {
    clearTimeout(touchTimer);
    touchTimer = setTimeout(() => {
      touchTimer = null;
      lastFrame = null;
      schedule();
    }, 2800);
  }

  function showDetails(card, expanded) {
    card.classList.toggle('is-flipped', expanded);
    card.querySelector('.credential-toggle')?.setAttribute('aria-expanded', String(expanded));
    card.querySelector('.credential-front').setAttribute('aria-hidden', String(expanded));
    const details = card.querySelector('.credential-back');
    const preview = details.querySelector('template');
    if (expanded && preview) preview.replaceWith(preview.content);
    details.setAttribute('aria-hidden', String(!expanded));
    details.inert = !expanded;
  }

  function dismissTouchCard() {
    if (!touchCard) return;
    showDetails(touchCard, false);
    touchCard = null;
    waitAfterTouch();
  }

  function scrollCard(direction) {
    if (!step) return;
    dismissTouchCard();
    if (reduceMotion.matches) {
      const position = track.scrollLeft;
      const end = track.scrollWidth - track.clientWidth;
      if (direction < 0 ? position <= 1 : position >= end - 1) return;
      track.scrollLeft = (Math.round(position / step) + direction) * step;
      syncControls();
      return;
    }
    const to = (Math.round((animation?.to ?? position) / step) + direction) * step;
    animation = { from: position, to, started: null };
    schedule();
  }

  previous.addEventListener('click', () => scrollCard(-1));
  next.addEventListener('click', () => scrollCard(1));
  motion.addEventListener('click', () => {
    autoplay = !autoplay;
    lastFrame = null;
    syncControls();
    schedule();
  });
  track.addEventListener('scroll', syncControls, { passive: true });
  track.addEventListener('keydown', (event) => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    scrollCard(event.key === 'ArrowLeft' ? -1 : 1);
  });

  track.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') hovering = true;
  });
  track.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse') return;
    hovering = false;
    lastFrame = null;
    if (gesture && !gesture.moved) finishGesture(event);
    schedule();
  });

  track.addEventListener('focusin', (event) => {
    keyboardInside = event.target.matches(':focus-visible');
    if (!keyboardInside || reduceMotion.matches) return;
    animation = null;
    if (event.target === track) return;
    const card = event.target.closest('.credential-card');
    if (!card || card.hasAttribute('data-credential-copy')) return;

    const bounds = card.getBoundingClientRect();
    const rail = track.getBoundingClientRect();
    if (bounds.left < rail.left - 1 || bounds.right > rail.right + 1) {
      animation = null;
      position = originals.indexOf(card) * step;
      paint();
    }
  });
  track.addEventListener('focusout', (event) => {
    if (track.contains(event.relatedTarget)) return;
    keyboardInside = false;
    lastFrame = null;
    schedule();
  });

  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch' && event.target.closest('.credential-toggle')) event.preventDefault();
    if (reduceMotion.matches || !event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    animation = null;
    const touch = event.pointerType !== 'mouse';
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: position, moved: false, touch };
    if (touch) waitAfterTouch();
  });

  track.addEventListener('pointermove', (event) => {
    if (gesture?.id !== event.pointerId) return;
    const distance = event.clientX - gesture.x;
    if (!gesture.moved) {
      if (Math.abs(distance) < 6 || (gesture.touch && Math.abs(event.clientY - gesture.y) > Math.abs(distance))) return;
      gesture.moved = true;
      dismissTouchCard();
      const hovered = track.querySelector('.credential-card.is-flipped');
      if (hovered) showDetails(hovered, false);
      track.dataset.dragging = '';
      track.setPointerCapture(event.pointerId);
    }
    if (event.cancelable) event.preventDefault();
    position = gesture.origin - distance;
    paint();
  });

  function finishGesture(event) {
    if (gesture?.id !== event.pointerId) return;
    suppressClick = gesture.moved;
    if (gesture.touch) waitAfterTouch();
    gesture = null;
    delete track.dataset.dragging;
    lastFrame = null;
    schedule();
  }

  track.addEventListener('pointerup', finishGesture);
  track.addEventListener('pointercancel', finishGesture);
  track.addEventListener('lostpointercapture', finishGesture);
  track.addEventListener('click', (event) => {
    if (!suppressClick || event.detail === 0) return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  document.addEventListener('pointerdown', (event) => {
    if (touchCard && !track.contains(event.target)) dismissTouchCard();
  });

  allCards.forEach((card, index) => {
    const button = card.querySelector('.credential-toggle');
    if (button) button.hidden = false;
    showDetails(card, false);

    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' && !gesture?.moved) showDetails(card, true);
    });
    card.addEventListener('pointerleave', (event) => {
      const details = card.querySelector('.credential-back');
      if (event.pointerType === 'mouse' && card !== touchCard && !details.contains(document.activeElement)) showDetails(card, false);
    });
    card.addEventListener('click', (event) => {
      if (event.target.closest('a')) return;
      const expanded = card.classList.contains('is-flipped');
      if (event.pointerType === 'mouse') {
        showDetails(card, true);
      } else if (event.detail) {
        dismissTouchCard();
        if (!expanded) {
          touchCard = card;
          if (!reduceMotion.matches && track.clientWidth < card.offsetWidth * 1.5) {
            const originalIndex = index % originals.length;
            position = originalIndex * step;
            touchCard = originals[originalIndex];
            paint();
          }
          showDetails(touchCard, true);
        }
        waitAfterTouch();
      } else {
        showDetails(card, !expanded);
      }
    });
    card.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (card === touchCard) dismissTouchCard();
      const details = card.querySelector('.credential-back');
      if (details.contains(document.activeElement)) button?.focus({ preventScroll: true });
      showDetails(card, false);
    });
    card.addEventListener('focusout', (event) => {
      if (card !== touchCard && !card.contains(event.relatedTarget) && !card.matches(':hover')) showDetails(card, false);
    });
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      lastFrame = null;
      schedule();
    }).observe(track);
  } else {
    visible = true;
  }

  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(track);
  else window.addEventListener('resize', measure);
  document.addEventListener('visibilitychange', () => {
    lastFrame = null;
    schedule();
  });
  reduceMotion.addEventListener('change', () => {
    const native = reduceMotion.matches;
    const offset = native ? wrap(animation?.to ?? position) : track.scrollLeft;
    animation = null;
    if (!native) track.scrollLeft = 0;
    track.classList.toggle('is-marquee', !native);
    if (native) track.scrollLeft = offset;
    else position = offset;
    lastFrame = null;
    measure();
  });

  slider.querySelector('.credential-controls').hidden = false;
  measure();
}

initCredentialSlider(document.querySelector('.credential-slider'));

const studies = {
  kps: {
    summary: 'I built a school management portal for Khatoon-e-Pakistan Government Girls Secondary School in Karachi.',
    details: [
      'Staff manage enrolment, attendance and timetables in one portal.',
      'Teachers enter exam marks for principal approval.',
      'Parents view published results for their linked children.',
    ],
  },
  whatsapp: {
    summary: 'I built a personal assistant on WhatsApp to make everyday work possible from a chat.',
    details: [
      'WhatsApp Business API provides the messaging interface.',
      'n8n connects the agent to Gmail, Google Contacts and Google Calendar.',
      'The assistant uses these integrations to support daily email, contact and calendar tasks.',
    ],
  },
  commerce: {
    summary: 'I deployed an e-commerce assistant on Instagram to support conversations that also involve voice messages, orders and payment receipts.',
    details: [
      'Handles customer questions and voice messages.',
      'Uses n8n and Meta API integrations to support order management.',
      'Uses OCR for payment confirmation.',
    ],
  },
  counslo: {
    summary: 'I built a study-abroad and admissions platform for Counslo.',
    details: [
      'Translate admissions and application support needs into technical workflows.',
      'Support students as they discover universities and manage their applications.',
      'Provide a staff workspace for handling admissions, built with Next.js and Supabase.',
    ],
  },
  manager: {
    summary: 'For my BSCS final-year project, I built a mobile app to help teams allocate work and suggest deadlines.',
    details: [
      'Uses team capacity when proposing task assignments and deadlines.',
      'Built with Flutter, Dart, Firebase and agentic AI.',
      'Final-year project grade: A−.',
    ],
  },
};

const caseDialog = document.querySelector('.case-dialog');
const caseBody = document.querySelector('#case-body');
const caseTitle = document.querySelector('#case-title');
const caseCategory = document.querySelector('#case-category');

if (typeof caseDialog.showModal === 'function') {
  document.querySelectorAll('[data-case]').forEach((trigger) => {
    trigger.hidden = false;
    trigger.addEventListener('click', (event) => {
      const isCaseLink = trigger instanceof HTMLAnchorElement;
      if (isCaseLink && (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey)) return;
      if (isCaseLink) event.preventDefault();

      const study = studies[trigger.dataset.case];
      const project = trigger.closest('.project');
      caseTitle.textContent = project.querySelector('h3').textContent;
      caseCategory.textContent = project.querySelector('.project-type').textContent;

      const summary = document.createElement('p');
      summary.textContent = study.summary;
      const list = document.createElement('ul');
      study.details.forEach((detail) => {
        const item = document.createElement('li');
        item.textContent = detail;
        list.append(item);
      });
      caseBody.replaceChildren(summary, list);

      if (isCaseLink) {
        const fullCase = document.createElement('a');
        fullCase.href = trigger.href;
        fullCase.className = 'button primary';
        fullCase.textContent = 'Read full case study';
        caseBody.append(fullCase);
      }

      const liveLink = project.querySelector('.project-live-link');
      if (liveLink) {
        const link = liveLink.cloneNode(true);
        link.className = 'button secondary';
        caseBody.append(link);
      }

      caseDialog.showModal();
    });
  });

  caseDialog.addEventListener('click', (event) => {
    if (event.target !== caseDialog) return;
    const bounds = caseDialog.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) caseDialog.close();
  });
}

const musicControls = document.querySelector('.music-controls');
const track = document.querySelector('#portfolio-music');
const soundButton = document.querySelector('.music-sound');
const soundLabel = soundButton.querySelector('.music-label');
const pauseButton = document.querySelector('.music-pause');
const musicStatus = document.querySelector('.music-status');
let musicStarted = false;

function syncMusicControls() {
  pauseButton.hidden = !musicStarted;
  pauseButton.textContent = track.paused ? 'Resume music' : 'Pause music';
  soundLabel.textContent = musicStarted ? (track.muted ? 'Unmute music' : 'Mute music') : 'Play music';
  if (musicStarted) soundButton.dataset.muted = String(track.muted);
  else delete soundButton.dataset.muted;
}

function playMusic() {
  musicStatus.textContent = '';
  track.play().catch((error) => {
    if (error.name !== 'AbortError') musicStatus.textContent = 'Music could not play. Please try again.';
    syncMusicControls();
  });
}

musicControls.hidden = false;

soundButton.addEventListener('click', () => {
  if (musicStarted) {
    track.muted = !track.muted;
  } else {
    track.muted = false;
    playMusic();
  }
});

pauseButton.addEventListener('click', () => {
  if (track.paused) playMusic();
  else track.pause();
});

track.addEventListener('playing', () => {
  musicStarted = true;
  syncMusicControls();
});

track.addEventListener('pause', syncMusicControls);
track.addEventListener('volumechange', syncMusicControls);
track.addEventListener('ended', () => {
  musicStarted = false;
  syncMusicControls();
});

if ('serviceWorker' in navigator) { window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); }); }

document.querySelectorAll('.education-list .credential-card').forEach((card) => {
  const btn = card.querySelector('.credential-toggle');
  const back = card.querySelector('.credential-back');
  const setFlipped = (state) => {
    card.classList.toggle('is-flipped', state);
    if (btn) btn.setAttribute('aria-expanded', String(state));
    if (back) {
      back.setAttribute('aria-hidden', String(!state));
      if (state) back.removeAttribute('inert');
      else back.setAttribute('inert', '');
    }
  };
  card.addEventListener('click', () => {
    setFlipped(!card.classList.contains('is-flipped'));
  });
  if (btn) {
    btn.removeAttribute('hidden');
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setFlipped(!card.classList.contains('is-flipped'));
      }
    });
  }
});
