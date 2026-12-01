// Video loading and playback.
// - Nothing below the fold is requested until it comes within ~1.5 screens.
// - Phones and constrained connections get the lighter "-m" encodes.
// - A clip plays only while it is on screen, and only while motion is allowed.
// - If a clip fails, its frame keeps the poster as a still.

const small = window.matchMedia('(max-width: 900px)');
const conn = navigator.connection || {};
const lite = () => small.matches || conn.saveData === true || /(^|-)2g|3g/.test(conn.effectiveType || '');

export function initMedia({ allowed }) {
  const videos = [...document.querySelectorAll('video.v')];
  const visible = new Set();

  const frameOf = (v) => v.closest('.frame') || v.parentElement;

  const markFailed = (v) => {
    const f = frameOf(v);
    f && f.classList.add('is-failed');
  };

  const play = (v) => {
    if (!allowed() || document.hidden || !v.dataset.ready) return;
    const p = v.play();
    if (p && p.catch) p.catch(() => {}); // autoplay refused: the poster stays
  };

  const load = (v) => {
    if (v.dataset.ready) return;
    v.dataset.ready = '1';
    if (!v.dataset.src) return; // the hero ships its src in the markup
    const poster = (lite() && v.dataset.posterM) || v.dataset.poster;
    if (poster) {
      v.poster = poster;
      const f = frameOf(v);
      f && f.style.setProperty('--poster', `url("${poster}")`);
    }
    v.preload = 'auto';
    v.src = (lite() && v.dataset.srcM) || v.dataset.src;
    v.load();
  };

  videos.forEach((v) => {
    v.muted = true; // required for autoplay; set as a property too for Safari
    v.addEventListener('error', () => markFailed(v));
    v.addEventListener('playing', () => frameOf(v)?.classList.add('is-playing'), { once: true });
    if (v.hasAttribute('data-eager')) load(v);
  });

  const loader = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      load(e.target);
      loader.unobserve(e.target);
      if (visible.has(e.target)) play(e.target);
    });
  }, { rootMargin: '150% 60% 150% 60%' });

  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) {
        visible.add(v);
        load(v);
        play(v);
      } else {
        visible.delete(v);
        v.pause();
      }
    });
  }, { rootMargin: '5% 0px 5% 0px', threshold: 0 });

  videos.forEach((v) => {
    if (!v.hasAttribute('data-eager')) loader.observe(v);
    watcher.observe(v);
  });

  const onVisibility = () => {
    if (document.hidden) videos.forEach((v) => v.pause());
    else visible.forEach(play);
  };
  document.addEventListener('visibilitychange', onVisibility);

  return {
    videos,
    sync() {
      if (allowed()) visible.forEach(play);
      else videos.forEach((v) => v.pause());
    },
    destroy() {
      loader.disconnect();
      watcher.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
