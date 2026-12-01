// Interface around the content: the motion switch, the mobile menu, section
// highlighting in the nav and anchor scrolling.

export function initChrome({ getLenis, onMotionChange, motionAllowed }) {
  const cleanups = [];
  const on = (el, type, fn, opts) => {
    el.addEventListener(type, fn, opts);
    cleanups.push(() => el.removeEventListener(type, fn, opts));
  };

  /* Motion switch (also the WCAG pause control for every moving clip) */
  const toggle = document.querySelector('[data-motion-toggle]');
  const label = document.querySelector('[data-motion-label]');
  const paint = () => {
    const paused = !motionAllowed();
    toggle.setAttribute('aria-pressed', String(paused));
    label.textContent = paused ? 'Tocar vídeos' : 'Pausar vídeos';
  };
  on(toggle, 'click', () => { onMotionChange(); paint(); });
  paint();

  /* Anchor scrolling through Lenis when it is running */
  const scrollTo = (target) => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else target.scrollIntoView({ behavior: 'auto' });
  };
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    on(a, 'click', (e) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? document.body : document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      closeMenu(false);
      scrollTo(target);
      if (id !== '#top') {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });

  /* Mobile menu */
  const menu = document.querySelector('[data-menu]');
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  function openMenu() {
    menu.hidden = false;
    openBtn.setAttribute('aria-expanded', 'true');
    getLenis()?.stop();
    menu.querySelector('a')?.focus();
  }
  function closeMenu(restoreFocus = true) {
    if (menu.hidden) return;
    menu.hidden = true;
    openBtn.setAttribute('aria-expanded', 'false');
    getLenis()?.start();
    if (restoreFocus) openBtn.focus();
  }
  on(openBtn, 'click', openMenu);
  on(closeBtn, 'click', () => closeMenu());
  on(document, 'keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* Current section in the nav */
  const links = [...document.querySelectorAll('.nav a')];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.setAttribute('aria-current', String(l.getAttribute('href') === `#${e.target.id}`)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  // Watch whichever sections the nav links point at.
  links.forEach((l) => {
    const s = document.getElementById(l.getAttribute('href').slice(1));
    s && spy.observe(s);
  });
  const heroSpy = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) links.forEach((l) => l.setAttribute('aria-current', 'false'));
  }, { rootMargin: '-45% 0px -50% 0px' });
  heroSpy.observe(document.getElementById('top'));

  return {
    paint,
    destroy() {
      cleanups.forEach((fn) => fn());
      spy.disconnect();
      heroSpy.disconnect();
    },
  };
}
