// NeonLogo by David Haz (React Bits), adapted for the KAYAZ wordmark.
// MIT + Commons Clause, see THIRD_PARTY_NOTICES.md.

import { trackProximity } from './logo-proximity.js';

const FLOOR = 34;
const MAX_RENDER_DIM = 2400;
const GROW_SECONDS = 0.9;
const FLARE_LEAD = 1;
const FLARE_HOLD = 0.95;
const FLARE_SECONDS = 2.2;
// From the shadow at the foot of each stroke to the eagle's warm white.
const KAYAZ_COLORS = ['#660d19', '#a31722', '#d92329', '#fa3933', '#ff6050', '#ff9980', '#ffceba', '#fff6ec'];

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uField;
uniform sampler2D uInk;
uniform sampler2D uPalette;
uniform vec2 uRes;
uniform vec3 uBase;
uniform float uGain;
uniform float uGrow;
uniform vec3 uHand;
uniform vec3 uRadii;
uniform float uCool;
uniform float uSwell;
uniform float uPress;
uniform vec4 uFlare;
uniform float uFlareWidth;
uniform float uOpacity;
out vec4 outColor;

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;
  float field = min(texture(uField, uv).r * uGain, 1.0);
  float f = field * uGrow;
  vec2 dv = frag - uHand.xy;
  float d2 = dot(dv, dv);
  float on = uHand.z;
  float intensity = uPress;
  if (on > 0.002) {
    f = min(f * (1.0 + uSwell * on * exp(-d2 / (uRadii.z * uRadii.z))), 1.0);
    float r = sqrt(d2) / uRadii.x;
    float k = r < 0.45 ? mix(1.0, 0.6, r / 0.45) : mix(0.6, 0.0, clamp((r - 0.45) / 0.55, 0.0, 1.0));
    f *= 1.0 - uCool * on * k;
    float t = clamp(1.0 - d2 / (uRadii.y * uRadii.y), 0.0, 1.0);
    intensity = max(intensity, on * t * t * (3.0 - 2.0 * t));
  }
  if (uFlare.z > 0.0) {
    float fd = length(frag - uFlare.xy);
    float lead = clamp((uFlare.z - fd) / uFlareWidth + 0.5, 0.0, 1.0);
    float trail = clamp((uFlare.w - fd) / uFlareWidth + 0.5, 0.0, 1.0);
    lead = lead * lead * (3.0 - 2.0 * lead);
    trail = trail * trail * (3.0 - 2.0 * trail);
    intensity = max(intensity, lead * (1.0 - trail));
  }
  // Keep the pointed serifs and counters crisp beneath the softer heat field.
  vec4 mask = texture(uInk, uv);
  float ink = smoothstep(0.08, 0.92, mask.a);
  // Light the top-left edges of each letter, independently of the moving heat.
  vec2 slope = vec2(dFdx(field), dFdy(field)) * uRes.y;
  float bevel = clamp(dot(slope, vec2(0.036, -0.07)), -1.0, 1.0);
  float height = smoothstep(0.18, 0.82, uv.y + 0.055 * (0.5 - uv.x));
  float shine = exp(-pow(abs(uv.y - 0.64 + 0.09 * (uv.x - 0.5)) * 14.0, 2.0));
  float warmth = max(0.0, field * uGrow - f);
  float tone = 0.24 + 0.48 * height + 0.16 * shine + 0.25 * bevel;
  // Separate the moving highlight from the resting palette for full contrast.
  tone += 0.42 * intensity + 0.35 * warmth;
  float ramp = mix(0.14, 1.0, clamp(tone, 0.0, 1.0));
  vec3 heat = texture(uPalette, vec2((ramp * 255.0 + 0.5) / 256.0, 0.5)).rgb;
  float glow = (0.46 + 0.48 * intensity) * smoothstep(0.0, 0.86, field) * uGrow;
  vec3 rim = mix(vec3(0.94, 0.055, 0.035), vec3(1.0, 0.35, 0.14), intensity);
  vec3 face = mix(uBase, heat, 0.92 + 0.08 * intensity);
  vec3 rgb = mix(rim, face, ink);
  float alpha = mix(glow, 1.0, ink * smoothstep(0.05, 0.45, uGrow)) * uOpacity;
  outColor = vec4(rgb * alpha, alpha);
}`;

const UNIFORMS = [
  'uField',
  'uInk',
  'uPalette',
  'uRes',
  'uBase',
  'uGain',
  'uGrow',
  'uHand',
  'uRadii',
  'uCool',
  'uSwell',
  'uPress',
  'uFlare',
  'uFlareWidth',
  'uOpacity'
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const compileShader = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
};

const startProgram = gl => {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = vertex && fragment ? gl.createProgram() : null;
  if (!vertex || !fragment || !program) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    return null;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  return { program, vertex, fragment };
};

const finishProgram = (gl, job) => {
  const { program, vertex, fragment } = job;
  const linked = gl.getProgramParameter(program, gl.LINK_STATUS);
  if (!linked && !gl.isContextLost()) {
    const broken = [vertex, fragment].filter(shader => !gl.getShaderParameter(shader, gl.COMPILE_STATUS));
    if (broken.length) broken.forEach(shader => console.error(gl.getShaderInfoLog(shader)));
    else console.error(gl.getProgramInfoLog(program));
  }
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!linked) {
    gl.deleteProgram(program);
    return null;
  }
  const uniforms = {};
  for (const name of UNIFORMS) uniforms[name] = gl.getUniformLocation(program, name);
  return { program, uniforms };
};

const makeTexture = gl => {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  return texture;
};

const strokeWidth = (paint, width, height, box) => {
  const scale = Math.min(1, 220 / Math.max(box[2], box[3], 1));
  const w = Math.max(2, Math.round(width * scale));
  const h = Math.max(2, Math.round(height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return 0;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  paint(context, 0);
  const data = context.getImageData(0, 0, w, h).data;
  const far = 1e6;
  const dist = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) dist[i] = data[i * 4 + 3] > 127 ? far : 0;
  const d2 = Math.SQRT2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!dist[i]) continue;
      let v = dist[i];
      if (x > 0) v = Math.min(v, dist[i - 1] + 1);
      if (y > 0) {
        v = Math.min(v, dist[i - w] + 1);
        if (x > 0) v = Math.min(v, dist[i - w - 1] + d2);
        if (x < w - 1) v = Math.min(v, dist[i - w + 1] + d2);
      }
      dist[i] = v;
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (!dist[i]) continue;
      let v = dist[i];
      if (x < w - 1) v = Math.min(v, dist[i + 1] + 1);
      if (y < h - 1) {
        v = Math.min(v, dist[i + w] + 1);
        if (x < w - 1) v = Math.min(v, dist[i + w + 1] + d2);
        if (x > 0) v = Math.min(v, dist[i + w - 1] + d2);
      }
      dist[i] = v;
    }
  }
  const inside = [];
  for (let i = 0; i < w * h; i++) if (dist[i] > 0 && dist[i] < far) inside.push(dist[i]);
  if (!inside.length) return 0;
  inside.sort((a, b) => a - b);
  return (2 * inside[Math.floor(inside.length * 0.92)]) / scale;
};

// Keep the effect aligned with the fallback image at every viewport size.
const buildField = (canvas, container, images, settings, width, height) => {
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.fillStyle = '#000';
  context.fillRect(0, 0, width, height);
  const rect = container.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const layers = images.map(image => {
    const bounds = image.getBoundingClientRect();
    const fit = Math.min(bounds.width / image.naturalWidth, bounds.height / image.naturalHeight);
    const w = image.naturalWidth * fit;
    const h = image.naturalHeight * fit;
    const x = bounds.left - rect.left + (bounds.width - w) / 2;
    const y = bounds.top - rect.top + (bounds.height - h) / 2;
    return {image, x:x * width / rect.width, y:y * height / rect.height,
            w:w * width / rect.width, h:h * height / rect.height};
  });
  const paint = (target, offset) => {
    for (const {image, x, y, w, h} of layers) target.drawImage(image, x - offset, y, w, h);
  };
  const box = [width / 2, height / 2, width, height];
  const unit = Math.sqrt(width * height) / 139;
  const stroke = strokeWidth(paint, width, height, box);
  const blurUnit = stroke > 0 ? Math.min(unit, stroke / 17) : unit;
  const offset = width * 3 + 64;
  context.shadowColor = '#fff';
  context.shadowBlur = (6 + settings.softness * 16) * blurUnit;
  context.shadowOffsetX = offset;
  context.shadowOffsetY = 0;
  paint(context, offset);
  paint(context, offset);
  context.shadowColor = 'transparent';
  return { unit, box, paint };
};

const measureGain = canvas => {
  const probe = document.createElement('canvas');
  const scale = Math.min(1, 320 / Math.max(canvas.width, canvas.height));
  probe.width = Math.max(1, Math.round(canvas.width * scale));
  probe.height = Math.max(1, Math.round(canvas.height * scale));
  const context = probe.getContext('2d', { willReadFrequently: true });
  if (!context) return 1;
  context.drawImage(canvas, 0, 0, probe.width, probe.height);
  const data = context.getImageData(0, 0, probe.width, probe.height).data;
  let peak = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i] > peak) peak = data[i];
  return peak > 0 ? clamp(235 / peak, 1, 4) : 1;
};

function mountNeonLogo(container, images) {
  const canvas = container.querySelector('canvas');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wantsStill = () => document.documentElement.dataset.motion
    ? document.documentElement.dataset.motion === 'off'
    : motion.matches;
  let reduce = wantsStill();
  const settings = {
    colors: KAYAZ_COLORS, baseColor: '#f4ede8',
    heat: 0.44, radius: 0.88, softness: 0.22, swell: 0.12, speed: 1.95,
    idle: 'drift', igniteOnClick: true, interactive: true, opacity: 1
  };
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'default'
  });
  if (!gl) return undefined;
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  let job = startProgram(gl);
  if (!job) return undefined;
  let surface = null;
  if (!parallel) {
    surface = finishProgram(gl, job);
    job = null;
    if (!surface) return undefined;
  }
  const vao = gl.createVertexArray();
  const fieldTexture = makeTexture(gl);
  const inkTexture = makeTexture(gl);
  const paletteTexture = makeTexture(gl);
  const fieldCanvas = document.createElement('canvas');
  const probe = document.createElement('canvas');
  probe.width = 1;
  probe.height = 1;
  const probeContext = probe.getContext('2d', { willReadFrequently: true });
  const state = {
    width: 1,
    height: 1,
    ratio: 1,
    fieldKey: '',
    paletteKey: '',
    base: [1, 1, 1],
    baseKey: '',
    gain: 1,
    unit: 1,
    box: [0, 0, 0, 0],
    grow: reduce ? 1 : 0,
    growing: !reduce,
    pointer: null,
    hand: { x: 0, y: 0, tx: 0, ty: 0, power: 0, placed: false },
    drift: 0,
    release: 1,
    anchor: null,
    pressed: false,
    flare: null
  };
  let raf = 0;
  let last = 0;
  let visible = true;
  let alive = true;
  let lost = false;

  const toRgb = (value, fallback) => {
    if (!probeContext || !value) return fallback;
    const css = /^[0-9a-f]{3,8}$/i.test(value) ? `#${value}` : value;
    probeContext.clearRect(0, 0, 1, 1);
    probeContext.fillStyle = '#000000';
    probeContext.fillStyle = css;
    probeContext.fillRect(0, 0, 1, 1);
    const [r, g, b] = probeContext.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
  };

  const syncPalette = s => {
    const key = s.colors.join('|');
    if (key === state.paletteKey) return;
    state.paletteKey = key;
    const stops = s.colors.map(color => toRgb(color, [255, 255, 255]));
    if (stops.length === 1) stops.push(stops[0]);
    const table = new Uint8Array(256 * 4);
    for (let i = FLOOR; i < 256; i++) {
      const x = ((i - FLOOR) / (255 - FLOOR)) * (stops.length - 1);
      const k = Math.min(stops.length - 2, Math.floor(x));
      const f = x - k;
      for (let c = 0; c < 3; c++) table[i * 4 + c] = Math.round(stops[k][c] + (stops[k + 1][c] - stops[k][c]) * f);
      table[i * 4 + 3] = Math.round(255 * clamp((i - FLOOR) / 26, 0, 1));
    }
    gl.bindTexture(gl.TEXTURE_2D, paletteTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, table);
  };

  const syncBase = s => {
    if (s.baseColor === state.baseKey) return;
    state.baseKey = s.baseColor;
    state.base = toRgb(s.baseColor, [244, 237, 232]).map(v => v / 255);
  };

  const syncField = () => {
    const s = settings;
    const key = `${canvas.width}x${canvas.height}|${s.softness}`;
    if (key === state.fieldKey) return true;
    const built = buildField(fieldCanvas, container, images, s, canvas.width, canvas.height);
    if (!built) return false;
    state.fieldKey = key;
    state.unit = built.unit;
    state.box = built.box;
    state.gain = measureGain(fieldCanvas);
    gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, fieldCanvas);
    // Reuse the scratch surface for an unblurred copy of the exact PNG mask.
    const ctx = fieldCanvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    built.paint(ctx, 0);
    gl.bindTexture(gl.TEXTURE_2D, inkTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, fieldCanvas);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    return true;
  };

  const render = () => {
    if (!surface || lost) return;
    const s = settings;
    syncPalette(s);
    syncBase(s);
    if (!syncField()) return;
    const u = surface.uniforms;
    const r = state.ratio;
    const spread = s.radius;
    const unit = state.unit;
    const hand = state.hand;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(surface.program);
    gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, paletteTexture);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, inkTexture);
    gl.uniform1i(u.uInk, 2);
    gl.uniform1i(u.uField, 0);
    gl.uniform1i(u.uPalette, 1);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform3f(u.uBase, state.base[0], state.base[1], state.base[2]);
    gl.uniform1f(u.uGain, state.gain);
    const grow = state.grow;
    gl.uniform1f(u.uGrow, grow * grow * (3 - 2 * grow));
    gl.uniform3f(u.uHand, hand.x * r, canvas.height - hand.y * r, hand.power);
    gl.uniform3f(
      u.uRadii,
      (60 + s.heat * 50) * unit * spread,
      (95 + s.heat * 55) * unit * spread,
      62 * unit * spread
    );
    gl.uniform1f(u.uCool, 0.35 + s.heat * 0.55);
    gl.uniform1f(u.uSwell, 0.75 * s.swell);
    gl.uniform1f(u.uPress, state.pressed ? 1 : 0);
    const flare = state.flare;
    const flareWidth = 70 * unit;
    if (flare) {
      const [cx, cy, bw, bh] = state.box;
      const fx = flare.x * r;
      const fy = flare.y * r;
      const reach =
        Math.max(
          Math.hypot(fx - (cx - bw / 2), fy - (cy - bh / 2)),
          Math.hypot(fx - (cx + bw / 2), fy - (cy - bh / 2)),
          Math.hypot(fx - (cx - bw / 2), fy - (cy + bh / 2)),
          Math.hypot(fx - (cx + bw / 2), fy - (cy + bh / 2))
        ) +
        flareWidth * 1.5;
      const lead = clamp(flare.age / FLARE_LEAD, 0, 1);
      const trail = clamp((flare.age - FLARE_HOLD) / (FLARE_SECONDS - FLARE_HOLD), 0, 1);
      const leadFront = reach * (1 - (1 - lead) * (1 - lead)) - flareWidth;
      const trailFront = trail > 0 ? reach * trail * trail * (3 - 2 * trail) - flareWidth : -1e6;
      gl.uniform4f(u.uFlare, fx, canvas.height - fy, Math.max(leadFront, 0.001), trailFront);
    } else {
      gl.uniform4f(u.uFlare, 0, 0, 0, 0);
    }
    gl.uniform1f(u.uFlareWidth, flareWidth);
    gl.uniform1f(u.uOpacity, s.opacity);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    if (grow > 0.55 && !gl.isContextLost()) container.classList.add('ready');
  };

  const resize = () => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const base = 2; // Small wordmark, supersample for crisp edges even at 1x.
    const longest = Math.max(width, height) * base;
    const ratio = longest > MAX_RENDER_DIM ? (base * MAX_RENDER_DIM) / longest : base;
    const pixelWidth = Math.max(1, Math.round(width * ratio));
    const pixelHeight = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    state.width = width;
    state.height = height;
    state.ratio = pixelHeight / height;
    render();
  };

  const ready = () => {
    if (surface) return true;
    if (!job || !parallel || !gl.getProgramParameter(job.program, parallel.COMPLETION_STATUS_KHR)) return false;
    surface = finishProgram(gl, job);
    job = null;
    return Boolean(surface);
  };

  const driftTarget = () => {
    const [cx, cy, bw, bh] = state.box;
    const r = state.ratio || 1;
    const t = state.drift;
    return {
      x: (cx + Math.sin(t * 0.53) * bw * 0.42 + Math.sin(t * 1.31 + 1.7) * bw * 0.06) / r,
      y: (cy + Math.sin(t * 0.79 + 0.6) * bh * 0.32) / r
    };
  };

  const frame = now => {
    raf = 0;
    if (!alive || !visible || document.hidden || lost) return;
    if (!ready()) {
      if (job) raf = requestAnimationFrame(frame);
      return;
    }
    const s = settings;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (state.growing) {
      state.grow = Math.min(1, state.grow + dt / GROW_SECONDS);
      if (state.grow >= 1) state.growing = false;
    }
    const hand = state.hand;
    const pointer = state.pointer;
    const hovering = s.interactive && pointer !== null;
    const drifting = !hovering && s.idle === 'drift' && !reduce;
    let want = 0;
    if (hovering) {
      hand.tx = pointer.x;
      hand.ty = pointer.y;
      state.anchor = { x: hand.x, y: hand.y };
      state.release = 0;
      want = pointer.power;
    } else if (drifting) {
      state.drift += dt * s.speed;
      state.release = Math.min(1, state.release + dt / 1.4);
      const spot = driftTarget();
      const blend = state.release * state.release * (3 - 2 * state.release);
      const from = state.anchor || spot;
      hand.tx = from.x + (spot.x - from.x) * blend;
      hand.ty = from.y + (spot.y - from.y) * blend;
      want = state.grow;
    }
    if (!hand.placed && want) {
      hand.x = hand.tx;
      hand.y = hand.ty;
      hand.placed = true;
    }
    const follow = reduce ? 1 : 1 - Math.exp(-13 * dt);
    hand.x += (hand.tx - hand.x) * follow;
    hand.y += (hand.ty - hand.y) * follow;
    // Fade brightness even in reduced-motion mode, without moving the glow.
    hand.power += (want - hand.power) * (1 - Math.exp(-(want > hand.power ? 14 : 7) * dt));
    if (!want && hand.power < 0.004) {
      hand.power = 0;
      hand.placed = false;
    }
    if (state.flare) {
      state.flare.age += dt;
      if (state.flare.age >= FLARE_SECONDS) state.flare = null;
    }
    render();
    const settling =
      state.growing ||
      Math.abs(want - hand.power) > 0.004 ||
      Math.abs(hand.tx - hand.x) > 0.05 ||
      Math.abs(hand.ty - hand.y) > 0.05 ||
      Boolean(state.flare) ||
      drifting;
    if (settling) raf = requestAnimationFrame(frame);
    else last = 0;
  };

  const wake = () => {
    if (!raf && alive && visible && !document.hidden && !lost) raf = requestAnimationFrame(frame);
  };

  const locate = event => {
    const rect = container.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    return { x, y, inside: x >= 0 && y >= 0 && x <= rect.width && y <= rect.height };
  };

  const untrack = trackProximity(container, spot => {
    state.pointer = spot;
    if (!spot) state.pressed = false;
    wake();
  });

  const onPointerDown = event => {
    const s = settings;
    if (!s.interactive || !s.igniteOnClick || event.button !== 0) return;
    const spot = locate(event);
    if (!spot.inside) return;
    if (reduce) state.pressed = true;
    else state.flare = { x: spot.x, y: spot.y, age: 0 };
    wake();
  };

  const onPointerUp = () => {
    if (!state.pressed) return;
    state.pressed = false;
    wake();
  };

  const onVisibility = () => {
    last = 0;
    wake();
  };

  const onLost = event => {
    event.preventDefault();
    container.classList.remove('ready');
    lost = true;
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const onRestored = () => {
    cleanup();
    mountNeonLogo(container, images);
  };
  const onMotion = () => {
    reduce = wantsStill();
    state.grow = 1;
    state.growing = false;
    state.flare = null;
    state.pressed = false;
    state.hand.power = 0;
    state.hand.placed = false;
    last = 0;
    wake();
  };
  motion.addEventListener('change', onMotion);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const intersection = new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting);
    if (visible) {
      last = 0;
      wake();
    }
  });
  intersection.observe(container);
  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  function cleanup() {
    alive = false;
    cancelAnimationFrame(raf);
    motion.removeEventListener('change', onMotion);
    resizeObserver.disconnect();
    intersection.disconnect();
    untrack();
    container.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    document.removeEventListener('visibilitychange', onVisibility);
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onRestored);
  }
  resize();
  wake();
}

for (const el of document.querySelectorAll('[data-neon-logo]')) {
  const images = Array.from(el.querySelectorAll('img'));
  // Keep the original images in place if decoding or WebGL initialization fails.
  Promise.all(images.map(image => image.decode()))
    .then(() => mountNeonLogo(el, images))
    .catch(error => console.warn('[neon-logo] using static artwork', error));
}
