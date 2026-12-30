// Assembles dist/: static pages from site/ and public/, plus esbuild bundles of the JS and CSS.
import { cpSync, rmSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';

const root = path.resolve(import.meta.dirname, '..');
const site = path.join(root, 'site');
const out = path.join(root, 'dist');
const three = path.join(site, 'vendor/three-0.170.0');

rmSync(out, { recursive: true, force: true });
cpSync(path.join(root, 'public'), out, { recursive: true });
cpSync(site, out, {
  recursive: true,
  // the 3D room stays in site/ but is not published
  filter: (from) => ![path.join(site, 'src'), path.join(site, 'room.html'), path.join(site, 'media/room')].includes(from) && !from.endsWith('.DS_Store'),
});

const plugin = {
  name: 'site-resolve',
  setup(build) {
    // self-hosted three.js
    build.onResolve({ filter: /^three$/ }, () => ({ path: path.join(three, 'three.module.min.js') }));
    build.onResolve({ filter: /^three\/addons\// }, (a) => ({ path: path.join(three, 'addons', a.path.slice(13)) }));
    // src/room/* imports ../mac2015 and ../../lib, which live outside src/
    build.onResolve({ filter: /^\.\.\/mac2015\// }, (a) => ({ path: path.join(site, 'mac2015', a.path.split('?')[0].slice(11)) }));
    build.onResolve({ filter: /^\.\.\/\.\.\/lib\// }, (a) => ({ path: path.join(root, 'lib', a.path.split('?')[0].slice(10)) }));
    build.onResolve({ filter: /^\.\.\/profile-data\.js/ }, () => ({ path: path.join(site, 'src/profile-data.js') }));
    build.onResolve({ filter: /\?v=/ }, (a) => ({ path: path.resolve(a.resolveDir, a.path.split('?')[0]) }));
  },
};

const js = (entry, name, outdir) =>
  esbuild.build({
    absWorkingDir: site,
    entryPoints: { [name]: entry },
    outdir: path.join(out, outdir),
    bundle: true,
    splitting: true,
    format: 'esm',
    minify: true,
    target: 'es2022',
    chunkNames: 'chunk-[name]-[hash]',
    plugins: [plugin],
  });

await js('src/site.js', 'site', 'dist');

for (const [src, dest] of [['src/site.css', 'dist/site.css']]) {
  const skin = src === 'src/site.css' ? readFileSync(path.join(site, 'src/skin.css'), 'utf8') : '';
  const { code } = await esbuild.transform(readFileSync(path.join(site, src), 'utf8') + skin, { loader: 'css', minify: true });
  writeFileSync(path.join(out, dest), code);
}

// résumé page
for (const f of ['resume-viewer.js', 'ext.js']) copyFileSync(path.join(site, 'src', f), path.join(out, f));
copyFileSync(path.join(out, 'dist/site.css'), path.join(out, 'site.css'));
console.log('built dist/');
