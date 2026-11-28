import { defineConfig } from 'astro/config';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Every page is served at a URL ending in "/" (dist/work/index.html -> /work/),
// and the host redirects "/work" to "/work/". Links written as "/work" would make
// Google follow a redirect on every internal link, so after the build this adds
// the trailing slash to internal page links. Files with an extension, such as
// /logo.png or /sitemap.xml, are left alone, as are #anchors and ?queries.
const trailingSlashLinks = () => ({
  name: 'trailing-slash-links',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const root = fileURLToPath(dir);
      const files = (await readdir(root, { recursive: true })).filter((f) => f.endsWith('.html'));
      const pattern = /(href=")(\/[^"#?]*[^/"#?])(?=["#?])/g;
      for (const f of files) {
        const path = join(root, f);
        const html = await readFile(path, 'utf8');
        const out = html.replace(pattern, (m, attr, url) =>
          /\.[a-z0-9]{2,12}$/i.test(url) ? m : `${attr}${url}/`,
        );
        if (out !== html) await writeFile(path, out);
      }
    },
  },
});

// Static output: `npm run build` writes plain HTML/CSS/JS to dist/.
export default defineConfig({
  site: 'https://rastgarx.com',
  trailingSlash: 'ignore',
  // Fetch internal pages on hover so the transition hands over quickly.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [trailingSlashLinks()],
});
