// Every scroll and entrance animation lives here, inside one gsap.matchMedia()
// so each breakpoint and the reduced-motion preference get their own set, and
// everything (tweens, ScrollTriggers, pins, SplitText) is reverted cleanly when
// the conditions change or the module is torn down.
//
// Motion grammar, one idea per gesture:
//   type rises out of a mask (lines, or letters for the wordmark)
//   frames are revealed like a facade going up: a clip wipes, the image settles
//   media drifts inside its frame (parallax) so the camera seems to keep moving
//   Verticality condenses its own width; Movement runs sideways and its clips
//   speed up with the reader's scroll; Night opens from a window to the city.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const WIPE_FROM = {
  up: 'inset(100% 0% 0% 0%)',
  left: 'inset(0% 0% 0% 100%)',
  right: 'inset(0% 100% 0% 0%)',
};
const OPEN = 'inset(0% 0% 0% 0%)';

export function initMotion({ motionAllowed, onReady }) {
  const doc = document.documentElement;
  const mm = gsap.matchMedia();

  mm.add(
    {
      desktop: '(min-width: 901px)',
      mobile: '(max-width: 900px)',
      motion: '(prefers-reduced-motion: no-preference)',
    },
    (ctx) => {
      const { desktop, motion } = ctx.conditions;
      const splits = [];
      const tickers = [];

      if (!motion) {
        // Reduced motion: final layout, no scrubbing, no pins, no entrances.
        onReady();
        return () => {};
      }

      /* ---------------- 1. Hero: one orchestrated opening ---------------- */
      const heroChars = SplitText.create('[data-hero-title] .fit', { type: 'chars', charsClass: 'char', mask: 'chars' });
      const heroLines = SplitText.create('[data-hero-sub], [data-hero-place]', { type: 'lines', linesClass: 'split-line', mask: 'lines' });
      splits.push(heroChars, heroLines);

      onReady();
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .fromTo('[data-hero-media] video', { scale: 1.16, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.6 }, 0)
        .from(heroChars.chars, { yPercent: 110, duration: 1.6, stagger: 0.05 }, 0.2)
        .from(heroLines.lines, { yPercent: 105, duration: 1.2, stagger: 0.08 }, 0.75)
        .from('[data-header]', { opacity: 0, y: -14, duration: 1.2 }, 1.0)
        .from('[data-hero-cue]', { opacity: 0, duration: 1 }, 1.3);

      // Leaving the hero: the camera sinks, the title lifts away, the frame darkens into the next section.
      gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
        .to('[data-hero-media]', { yPercent: 16, scale: 1.06, ease: 'none' }, 0)
        .to('[data-hero-content]', { yPercent: -18, opacity: 0.1, ease: 'none' }, 0)
        .to('[data-hero-shade]', { opacity: 0.9, ease: 'none' }, 0);

      /* ---------------- Horizontal track (desktop) ---------------- */
      let horiz = null;
      if (desktop) {
        doc.classList.add('has-hscroll');
        const track = $('[data-move-track]');
        const pin = $('[data-move-pin]');
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const range = { trigger: pin, start: 'top top', end: () => `+=${dist()}`, scrub: 1, invalidateOnRefresh: true };
        horiz = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { ...range, pin: true, anticipatePin: 1 } });
        gsap.fromTo('[data-move-word]', { xPercent: 8 }, { xPercent: -38, ease: 'none', scrollTrigger: { ...range } });
        gsap.fromTo('[data-move-progress]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { ...range } });
      }
      const inTrack = (el) => horiz && el.closest('[data-move-track]') && !el.closest('.m-intro');

      /* ---------------- 2. Headings and leads rise out of line masks ---------------- */
      $$('[data-split]').forEach((el) => {
        const s = SplitText.create(el, {
          type: 'lines',
          linesClass: 'split-line',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 130,
              duration: 1.35,
              ease: 'expo.out',
              stagger: 0.09,
              scrollTrigger: inTrack(el)
                ? { trigger: el, containerAnimation: horiz, start: 'left 82%', once: true }
                : { trigger: el.closest('.m-intro') ? '[data-movement]' : el, start: el.closest('.m-intro') ? 'top 62%' : 'top 86%', once: true },
            }),
        });
        splits.push(s);
      });

      $$('[data-fade]').forEach((el) => {
        const intro = el.closest('.m-intro');
        gsap.from(el, {
          opacity: 0,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: { trigger: intro ? '[data-movement]' : el, start: intro ? 'top 55%' : 'top 88%', once: true },
        });
      });

      /* ---------------- 3. Frames go up like facades ---------------- */
      $$('[data-wipe]').forEach((frame) => {
        const media = frame.querySelector('.frame__media > *');
        const st = inTrack(frame)
          ? { trigger: frame, containerAnimation: horiz, start: 'left 96%', once: true }
          : { trigger: frame, start: 'top 90%', once: true };
        gsap.timeline({ scrollTrigger: st })
          .fromTo(frame, { clipPath: WIPE_FROM[frame.dataset.wipe] || WIPE_FROM.up }, { clipPath: OPEN, duration: 1.6, ease: 'expo.inOut' }, 0)
          .fromTo(media, { scale: 1.3 }, { scale: 1, duration: 2.2, ease: 'expo.out' }, 0.15);
      });

      $$('[data-parallax]').forEach((el) => {
        gsap.fromTo(el, { yPercent: -6 }, {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: el.closest('.frame'), start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });

      /* Landscape panorama opens to the full width of the screen */
      const strip = { trigger: '[data-strip]', start: 'top bottom', end: 'center 55%', scrub: true };
      gsap.fromTo('[data-strip-frame]', { clipPath: desktop ? 'inset(0% 17% 0% 17%)' : 'inset(0% 9% 0% 9%)' }, { clipPath: OPEN, ease: 'none', scrollTrigger: strip });
      gsap.fromTo('[data-strip-media]', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: strip });

      /* ---------------- 4. Verticality: the word condenses and rises ---------------- */
      const vt = $('[data-vert-title]');
      gsap.timeline({ scrollTrigger: { trigger: vt, start: 'top 88%', end: 'top 12%', scrub: true } })
        .fromTo(vt, { '--wdth': 125 }, { '--wdth': 62, ease: 'none' }, 0)
        .fromTo(vt.firstElementChild, { scale: 1 }, { scale: desktop ? 1.55 : 1.35, ease: 'none' }, 0);

      $$('[data-depth]').forEach((col) => {
        const d = (+col.dataset.depth || 0) * (desktop ? 1 : 0.35);
        gsap.fromTo(col, { y: d }, {
          y: -d,
          ease: 'none',
          scrollTrigger: { trigger: '.vert__cols', start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });

      /* ---------------- 5. Movement: clips run faster when the reader scrolls faster ---------------- */
      const speedVids = $$('video[data-speed]');
      let target = 1;
      let rate = 1;
      ScrollTrigger.create({
        trigger: '[data-movement]',
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = Math.abs(self.getVelocity());
          target = Math.max(target, 1 + Math.min(v / 1300, 1.75));
        },
      });
      const speedTick = () => {
        target += (1 - target) * 0.035;
        rate += (target - rate) * 0.14;
        if (!motionAllowed()) return;
        for (const v of speedVids) {
          if (!v.paused && Math.abs(v.playbackRate - rate) > 0.03) v.playbackRate = rate;
        }
      };
      gsap.ticker.add(speedTick);
      tickers.push(speedTick);

      /* ---------------- 6. Closing (Austin): a window opens onto the city at dusk ---------------- */
      gsap.timeline({
        scrollTrigger: { trigger: '[data-closing]', start: 'top top', end: desktop ? '+=170%' : '+=120%', pin: true, scrub: 1, anticipatePin: 1 },
      })
        .fromTo('[data-closing-frame]', { clipPath: desktop ? 'inset(24% 32% 24% 32%)' : 'inset(22% 12% 30% 12%)' }, { clipPath: OPEN, ease: 'power2.inOut', duration: 1 }, 0)
        .fromTo('[data-closing-media]', { scale: 1.32 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
        .from('[data-cl-line]', { yPercent: 135, ease: 'expo.out', duration: 0.6, stagger: 0.17 }, 0.5)
        .from('[data-closing-note]', { opacity: 0, duration: 0.3, ease: 'none' }, 1.05)
        .to({}, { duration: 0.3 });

      gsap.fromTo('.foot__mark .fit', { yPercent: 35 }, {
        yPercent: 0,
        ease: 'none',
        scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: true },
      });

      return () => {
        tickers.forEach((t) => gsap.ticker.remove(t));
        splits.forEach((s) => s.revert());
        speedVids.forEach((v) => { v.playbackRate = 1; });
        doc.classList.remove('has-hscroll');
      };
    },
  );

  return {
    refresh: () => ScrollTrigger.refresh(),
    destroy: () => mm.revert(),
  };
}
