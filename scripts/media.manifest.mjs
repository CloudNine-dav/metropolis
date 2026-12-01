// Single source of truth for every clip and still on the page.
// `fetch-videos.mjs` downloads the Mixkit sources listed here, and
// `optimize-videos.mjs` grades, trims, crops and encodes them into public/.
//
// Every Mixkit clip below was checked on its own page and is published under
// the "Mixkit Stock Video Free License" (https://mixkit.co/license/#videoFree).
// Clips marked "Restricted License" on Mixkit were left out on purpose.

// res: download a resolution other than 1080p (saved as <id>-<res>.mp4).
export const SOURCES = {
  4383: { slug: 'city-of-tokyo-at-night-4383' },
  4401: { slug: 'crowds-of-people-cross-a-street-junction-4401' },
  41539: { slug: 'aerial-view-above-the-skyscrapers-of-a-city-41539' },
  41541: { slug: 'aerial-panorama-over-the-buildings-of-a-big-city-41541' },
  40680: { slug: 'huge-building-covered-by-windows-shot-from-below-40680' },
  40690: { slug: 'elegant-building-in-the-city-in-a-shot-from-below-40690' },
  4170: { slug: 'corporate-and-business-buildings-in-the-city-4170' },
  40673: { slug: 'upward-view-from-a-corner-of-a-big-city-40673' },
  4409: { slug: 'modern-buildings-at-dusk-4409' },
  4169: { slug: 'people-walking-in-front-of-a-building-4169' },
  4454: { slug: 'people-in-the-subway-hall-in-tokyo-4454' },
  98: { slug: 'person-walking-on-crosswalk-98' },
  4400: { slug: 'city-of-arts-and-sciences-in-valencia-4400' },
  49845: { slug: 'aerial-view-of-the-glass-corporate-buildings-of-a-big-49845', res: 2160 },
  40654: { slug: 'night-panorama-of-the-skyscrapers-of-a-big-city-40654' },
};

export const mixkitPage = (slug) => `https://mixkit.co/free-stock-video/${slug}/`;
export const mixkitFile = (id, res = 1080) => `https://assets.mixkit.co/videos/${id}/${id}-${res}.mp4`;
export const sourceName = (id) => (SOURCES[id]?.res ? `${id}-${SOURCES[id].res}.mp4` : `${id}.mp4`);

// Grade: the brief's palette is concrete, graphite and steel, so colour is
// pulled down to a trace. Night footage keeps a little more of its sodium light.
const GRADE = 'eq=saturation=0.32:contrast=1.07:brightness=-0.012:gamma=0.98';
const GRADE_NIGHT = 'eq=saturation=0.42:contrast=1.06:brightness=-0.01';

// crop: a CSS-like aspect the frame is cut to before scaling ('w:h'), centred
// unless `x`/`y` (0..1) say otherwise. sizes: [desktop width, mobile width].
// Optional per clip: crf, maxrate [desktop, mobile], preset, x264 params, posterQ.
export const CLIPS = [
  // Opening: Rainbow Bridge over Tokyo Bay at night, a locked-off time-lapse shot
  // natively in 1080p. Encoded at its own resolution (no upscaling) with a high
  // bitrate ceiling and adaptive quantisation tuned for dark frames.
  { name: 'hero', src: 4383, start: 0, dur: 10, sizes: [1920, 1280], crf: 20, maxrate: ['7M', '4M'],
    preset: 'slower', x264: 'aq-mode=3', grade: GRADE_NIGHT, posterQ: 82 },
  { name: 'landscape-aerial', src: 41539, start: 4, dur: 10, sizes: [1920, 960] },
  { name: 'landscape-panorama', src: 41541, start: 2, dur: 12, crop: '2.39:1', y: 0.42, sizes: [1920, 960] },
  { name: 'vertical-monolith', src: 40680, start: 0, dur: 10.5, crop: '2:3', sizes: [720, 480] },
  { name: 'vertical-canopy', src: 40690, start: 0, dur: 9, crop: '2:3', y: 0.6, sizes: [720, 480] },
  { name: 'vertical-lattice', src: 4170, start: 0, dur: 10, crop: '2:3', x: 0.72, sizes: [720, 480] },
  { name: 'movement-columns', src: 4169, start: 2, dur: 10, sizes: [1280, 854] },
  { name: 'movement-subway', src: 4454, start: 0, dur: 10.5, crop: '4:5', sizes: [864, 576] },
  { name: 'movement-crossing', src: 98, start: 0, dur: 9, sizes: [1280, 854] },
  // A dense crowd time-lapse: small sizes and firm bitrate caps keep it light.
  { name: 'movement-shibuya', src: 4401, start: 0, dur: 8, crop: '1:1', sizes: [800, 560], maxrate: ['2.5M', '1.2M'] },
  { name: 'perspective-valencia', src: 4400, start: 0, dur: 8.2, sizes: [1600, 960] },
  { name: 'perspective-dusk', src: 4409, start: 4, dur: 15.5, crop: '3:4', x: 0.72, sizes: [810, 540] },
  // Downtown Austin at dusk, downscaled from the 4K original.
  { name: 'night', src: 49845, start: 8, dur: 12, sizes: [1920, 1280], crf: 22, maxrate: ['5M', '3M'], grade: GRADE_NIGHT },
];

// Stills for the editorial gallery, pulled from frames of the same footage.
// at: seconds into the source; widths: AVIF/WebP widths written.
export const STILLS = [
  { name: 'still-corner', src: 40673, at: 3.2, crop: '3:2', widths: [800, 1400] },
  { name: 'still-night-towers', src: 40654, at: 5, crop: '1:1', y: 0, widths: [640, 1080], grade: 'eq=saturation=0.4:contrast=1.12:gamma=1.3:brightness=0.02' },
  { name: 'still-twist', src: 41539, at: 26, crop: '4:5', x: 0.2, widths: [640, 1080] },
  { name: 'still-diagrid', src: 4169, at: 0.5, crop: '2:1', y: 0, widths: [800, 1600] },
];

export { GRADE, GRADE_NIGHT };
