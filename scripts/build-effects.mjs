   
                                                                               
                                                                           
              
  
                             
   
import esbuild from 'esbuild';

const effects = [
  {
    entry: 'src/neon-logo.js',
    outfile: 'assets/neon-logo.js',
    component: 'NeonLogo'
  },
  {
    entry: 'src/crt-warp.js',
    outfile: 'assets/crt-warp.js',
    component: 'CRTWarp'
  },
  {
    entry: 'src/pixel-card.js',
    outfile: 'assets/pixel-card.js',
    component: 'PixelCard'
  },
  {
    entry: 'src/tech-text.js',
    outfile: 'assets/tech-text.js',
    component: 'TechText'
  }
];

for (const effect of effects) {
  if (process.argv[2] && process.argv[2] !== effect.component) continue;
  await esbuild.build({
    bundle: true,
    minify: true,
    format: 'iife',
    target: ['es2020'],
    legalComments: 'none',
    logLevel: 'info',
    entryPoints: [effect.entry],
    outfile: effect.outfile,
    banner: {
      js: `/*! KAYAZ storefront effect. ${effect.component} is adapted from React Bits, reactbits.dev - MIT + Commons Clause, (c) 2026 David Haz. See THIRD_PARTY_NOTICES.md */`
    }
  });
}
