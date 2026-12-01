import { defineConfig } from 'vite';
import { readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import path from 'node:path';

// Browsers refuse module scripts and stylesheets fetched from file://, so a
// normal build only works behind a server. This plugin folds the bundled JS
// and CSS (fonts already inlined as data URIs) into dist/index.html, which then
// opens with a double click as well as from any host. Videos and images stay
// as sibling files next to it.
function standaloneHtml() {
  let outDir;
  return {
    name: 'standalone-html',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const htmlPath = path.join(outDir, 'index.html');
      let html = readFileSync(htmlPath, 'utf8');
      const used = [];
      const read = (rel) => {
        const file = path.join(outDir, rel);
        used.push(file);
        return readFileSync(file, 'utf8');
      };

      // The source page sends file:// visitors here; the built page must not redirect again.
      html = html.replace(/<!--file-redirect-->[\s\S]*?<!--\/file-redirect-->\s*/, '');

      html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/g, (_, rel) =>
        `<style>${read(rel).replace(/<\/style/gi, '<\\/style')}</style>`);

      html = html.replace(/<script type="module"[^>]*src="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/g, (_, rel) =>
        `<script type="module">${read(rel).replace(/<\/script/gi, '<\\/script')}</script>`);

      // Anything left referencing ./assets/ means the bundle split; keep those files.
      if (/\.\/assets\//.test(html)) {
        this.warn('dist/index.html still references ./assets/; leaving that folder in place.');
      } else {
        used.forEach((f) => rmSync(f));
        const assets = path.join(outDir, 'assets');
        if (!readdirSync(assets).length) rmSync(assets, { recursive: true });
      }
      writeFileSync(htmlPath, html);
    },
  };
}

export default defineConfig({
  // Relative paths: the build works from any subfolder (e.g. user.github.io/metropolis/).
  base: './',
  build: {
    // Fonts go into the CSS as data URIs; every other asset stays a file.
    assetsInlineLimit: (file) => file.endsWith('.woff2'),
  },
  plugins: [standaloneHtml()],
});
