import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {projects} from '../src/portfolio/projects.js';
import {mkdir,writeFile,readFile} from 'node:fs/promises';

await build({
  entryPoints: ['src/portfolio/main.jsx'],
  outfile: 'assets/portfolio/app.js',
  bundle:true, minify:true, legalComments:'linked', jsx:'automatic',
  target:'es2020', external:['/assets/*'],
  define:{'process.env.NODE_ENV':'"production"'},
  banner:{js:'/*! KAYAZ portfolio · React Bits by David Haz, MIT + Commons Clause · See THIRD_PARTY_NOTICES.md */'}
});

const dependencies = ['react','react-dom','scheduler','@hugeicons/react','@hugeicons/core-free-icons','motion','motion-dom','motion-utils','framer-motion'];
const notices = await Promise.all(dependencies.map(async name => {
  const base='node_modules/'+name+'/LICENSE';
  const license = await readFile(base,'utf8').catch(()=>readFile(base+'.md','utf8'));
  return name+'\n'+license;
}));
await writeFile('assets/portfolio/licenses.txt', notices.join('\n\n'));

async function assetVersion(name) {
  return createHash('sha256').update(await readFile('assets/portfolio/'+name)).digest('hex').slice(0,12);
}
const jsVersion=await assetVersion('app.js');
const cssVersion=await assetVersion('app.css');

// Each URL has a static entry point. Reloads and bookmarked pages need no redirect.
const pages = [
  ['', 'KAYAZ','Explore KAYAZ projects, profile and R6 External.'],
  ['profile/','Profile · KAYAZ','KAYAZ’s profile, current activity and social links.'],
  ['projects/','Projects · KAYAZ','Explore KAYAZ’s projects and screenshots.'],
  ...projects.map(({path,name,description})=>[path.slice(1)+'/',name+' · KAYAZ',description]),
  ['external/','R6 External · KAYAZ','KAYAZ R6 External private access and application information.']
];
for (const [dir,title,description] of pages) {
  if(dir) await mkdir(dir,{recursive:true});
  await writeFile(dir+'index.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#101011">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="icon" href="/assets/kayaz-logo.png">
  <link rel="preload" href="/assets/portfolio/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/portfolio/app.css?v=${cssVersion}">
  <script defer src="/assets/portfolio/app.js?v=${jsVersion}"></script>
</head>
<body>
  <div id="root"></div>
  <noscript><h1>KAYAZ</h1>
    <a href="/external/access">R6 External</a> · <a href="/privacy">Privacy</a> · <a href="https://github.com/wowksies">GitHub</a>
  </noscript>
</body>
</html>
`);
}
