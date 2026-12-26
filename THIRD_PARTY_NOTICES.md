# Third-party notices

## React Bits

The portfolio and storefront use React Bits
components (https://reactbits.dev):

- **LatticeLoader**, **RefineFrame**, **BranchedMenu** and **Topography** in `src/portfolio/` use the supplied React Bits source, adapted for interactive card content, navigation links and a terrain fallback.
- **[Floating Lines](https://reactbits.dev/backgrounds/floating-lines)** in `src/portfolio/FloatingLines.jsx` and its CSS, adapted with a pixel budget, static frame for reduced motion and a fallback indicator.
- **BounceCards** in `src/portfolio/` uses the supplied React Bits source for the music picker.
- **BlurText** and **TiltedCard** in `src/portfolio/` animate the title and project thumbnails.
- **PromptBar** and **ThoughtLine** in `src/portfolio/` use the supplied React Bits source for the HyperVisor replay. PromptBar is adapted for scripted input and ThoughtLine uses a custom animated glyph.
- **[StatusMark](https://reactbits.dev/micro/status-mark)** in `src/portfolio/StatusMark.jsx` uses the running and done states, with the arc driven by the replay clock.
- **[ClickSpark](https://reactbits.dev/animations/click-spark)** in `src/portfolio/BuildReplay.jsx` adapts the line burst to SVG for the scripted cursor clicks.
- **CRTWarp** - `src/crt-warp.js` (upstream React component ported to a plain DOM
  mount; shaders, uniforms and defaults unchanged), bundled to
  `assets/crt-warp.js`. The port draws through `ogl` rather than `three`, which
  this site already bundles, so no second WebGL library ships to the browser.
- **PixelCard** - `src/pixel-card.js` (upstream React component ported to a plain
  DOM mount; pixel class, variant table and defaults unchanged), bundled to
  `assets/pixel-card.js`
- **NeonLogo** - `src/neon-logo.js` (PNG-only DOM adaptation of the React
  component with reduced-motion support and a static image fallback), bundled
  to `assets/neon-logo.js` for the R6 External wordmark.
- **TechText** - `src/tech-text.js` (upstream React component ported to a plain
  DOM mount; glyph layout, dash outlines, specks, selection frame, drag springs
  and every default unchanged), bundled to `assets/tech-text.js`. It draws the
  storefront slogan and the profile name.

Licence: **MIT + Commons Clause License Condition v1.0**

```
Copyright (c) 2026 David Haz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, and distribute the Software as part of an
application, website, or product, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

## Commons Clause Restriction

You may use this Software, including for any commercial purpose, so long as you
do not sell, sublicense, or redistribute the components themselves - whether
alone, in a bundle, or as a ported version.

## No Warranty

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The Commons Clause means the effect is used here as part of this site and is not
resold or redistributed as a component.

## npm packages

Bundled into `assets/crt-warp.js`: `ogl` (MIT). The TechText and PixelCard
bundles have no dependencies.

Hugeicons React and Core Free Icons, React, React DOM, Scheduler, Motion and Framer Motion are bundled in
`assets/portfolio/app.js`. Their licenses are in `assets/portfolio/licenses.txt`.

The Inter font uses the SIL Open Font License, included in
`assets/portfolio/inter-license.txt`. The GitHub, Discord and TikTok icons
in `src/portfolio/brands.json` use SVG path data from
[Font Awesome Free](https://fontawesome.com/license/free) by Fonticons, Inc.
under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Dev tooling only: `esbuild` (MIT), `pngjs` (MIT).

## Claude replay artwork

The static Claude mark in `src/portfolio/brands.json` comes from
[Simple Icons 15.18.0](https://github.com/simple-icons/simple-icons/blob/15.18.0/icons/claude.svg)
(CC0). Claude is a trademark of Anthropic.

`src/portfolio/ClaudeSpark.jsx` adapts the eight measured keyframes and polar
interpolation from [claude-spark-morph](https://github.com/TerryYu12/claude-spark-morph)
to the playback clock.

MIT License

Copyright (c) 2026 TerryYu12

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Replay cursor

The pointer shape and motion in `src/portfolio/BuildReplay.jsx` are adapted from
[Matinee](https://github.com/benhowdle89/matinee).

MIT License

Copyright (c) 2026 Ben Howdle

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR ARISING OUT OF OR IN CONNECTION
WITH THE SOFTWARE.
