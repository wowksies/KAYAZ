import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import {projects} from '../src/portfolio/projects.js';
import {discordProfile} from '../src/portfolio/discord.js';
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
  ['', 'KAYAZ','Explore KAYAZ’s projects and profile.'],
  ['profile/','Profile · KAYAZ','KAYAZ’s profile, current activity and social links.'],
  ['projects/','Projects · KAYAZ','Explore KAYAZ’s projects and screenshots.'],
  ...projects.map(project=>[project.path.slice(1)+'/',project.name+' · KAYAZ',project.description,project])
];

function fallbackMedia({src, width, height, alt, caption, video, linkToFile}) {
  const media = video
    ? `<video src="${src}" width="${width}" height="${height}" aria-label="${alt}" controls playsinline preload="metadata"></video>`
    : `<img src="${src}" width="${width}" height="${height}" alt="${alt}" loading="lazy">`;
  const content = linkToFile ? `<a href="${src}">${media}</a>` : media;
  return `<figure>${content}${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
}

function fallback(dir, project) {
  if (dir==='projects/') {
    return projects.map(item=>`<p><a href="${item.path}">${item.name}</a> · ${item.kind}</p>`).join('\n    ');
  }
  if (!project) return '';
  const lines = [`<p>${project.description}</p>`];
  if (project.sellSource) lines.push(`<p><a href="${discordProfile}">Contact on Discord</a></p>`);
  if (project.link) lines.push(`<p><a href="${project.link}">View on GitHub</a></p>`);
  lines.push(fallbackMedia({...project.cover, linkToFile: !project.features}));
  if (project.test) lines.push(fallbackMedia({...project.test, linkToFile:true}));
  if (project.features) {
    const links = project.features.map(({id,name})=>`<a href="#${id}">${name}</a>`);
    lines.push(`<nav aria-label="Project features">${links.join(' · ')}</nav>`);
  }
  for (const {id,name,summary,groups,media} of project.features || []) {
    const sections = Object.entries(groups).map(([label,rows])=>{
      const items = rows.map(row=>`<li>${row.join(' · ')}</li>`);
      return `<h3>${label}</h3><ul>${items.join('')}</ul>`;
    });
    lines.push(`<section id="${id}"><h2>${name}</h2>${summary ? `<p>${summary}</p>` : ''}${sections.join('')}${media.map(fallbackMedia).join('')}</section>`);
  }
  return lines.join('\n    ');
}

for (const [dir,title,description,project] of pages) {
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
  <noscript><div class="fallback"><h1>${title}</h1>${fallback(dir,project)}
    <nav><a href="/">Home</a> · <a href="/projects">Projects</a> · <a href="/profile">Profile</a> · <a href="/privacy">Privacy</a> · <a href="${discordProfile}">Discord</a> · <a href="https://github.com/wowksies">GitHub</a></nav>
  </div></noscript>
</body>
</html>
`);
}
