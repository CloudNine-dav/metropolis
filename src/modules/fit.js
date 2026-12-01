// Sets the font size of each [data-fit] element so its `.fit` child fills the
// element's width exactly: the wordmark is a measured object, not a guess.
export function fitText(root = document) {
  root.querySelectorAll('[data-fit]').forEach((el) => {
    const inner = el.querySelector('.fit');
    if (!inner) return;
    el.style.fontSize = '100px';
    const w = inner.getBoundingClientRect().width;
    const avail = el.clientWidth;
    if (w > 0 && avail > 0) el.style.fontSize = `${((100 * avail) / w).toFixed(3)}px`;
  });
}
