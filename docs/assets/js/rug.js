'use strict';

/*
  A Turkmen carpet drawn knot by knot.
  Pattern: a grid of colour indexes, one per knot (built in plain JS below).
  Rug:     a WebGL canvas that lights every knot, remembers how the pile was
           brushed, and can roll the carpet up along its length.
*/

(function () {

  // wool colours
  const MADDER = 0, RED = 1, IVORY = 2, INDIGO = 3, DARK = 4, APRICOT = 5, TEAL = 6, GREEN = 7, DEEP = 8;
  const WOOL = [
    [128, 24, 32], [184, 42, 40], [236, 224, 203], [30, 40, 92], [36, 16, 20],
    [214, 126, 58], [44, 108, 116], [58, 112, 66], [108, 18, 27]
  ];


  // ---------- pattern ----------

  class Pattern {
    constructor(cols, rows, fill) {
      this.cols = cols;
      this.rows = rows;
      this.knots = new Uint8Array(cols * rows).fill(fill);
    }
    set(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 0 && y >= 0 && x < this.cols && y < this.rows) this.knots[y * this.cols + x] = c;
    }
    each(fn) {
      for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
        const c = fn(x, y);
        if (c !== undefined) this.knots[y * this.cols + x] = c;
      }
    }
    line(x0, y0, x1, y1, w, c) {
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        for (let a = -w / 2 + .5; a < w / 2; a++) for (let b = -w / 2 + .5; b < w / 2; b++) this.set(x + a, y + b, c);
      }
    }
  }

  // the octagonal medallion ("göl"), quartered in two alternating colourways
  function gol(p, cx, cy, a, b, quiet) {
    const oct = (nx, ny) => Math.max(nx, ny, (nx + ny) * .72);
    const ring = 1 / b;                                // one knot, measured from the centre
    for (let y = -b; y <= b; y++) for (let x = -a; x <= a; x++) {
      const ax = Math.abs(x), ay = Math.abs(y), nx = ax / a, ny = ay / b, o = oct(nx, ny);
      if (o > 1) continue;
      const i = oct(nx / .44, ny / .44), core = Math.max(nx, ny) / .2, turned = (nx + ny) / .28;
      if (quiet) {
        if (o > .92 || (i <= 1 && i > .78) || x === 0 || y === 0) p.set(cx + x, cy + y, DEEP);
        continue;
      }
      const q = x * y > 0;
      let c;
      if (o > 1 - ring) c = DARK;
      else if (o > 1 - 3 * ring) c = ((ax + ay) >> 1) % 3 === 0 ? IVORY : ((ax + ay) >> 1) % 3 === 1 ? APRICOT : INDIGO;
      else if (o > 1 - 4 * ring) c = DARK;
      else if (i <= 1) {
        const star = Math.min(core, turned);           // two crossed squares make the eight-pointed star
        if (i > 1 - 2 * ring) c = DARK;
        else if (i > 1 - 5 * ring) c = (ax + ay) % 4 < 2 ? IVORY : MADDER;
        else if (star < .45) c = RED;
        else if (star < .75) c = INDIGO;
        else if (star < 1.05) c = IVORY;
        else c = q ? DARK : INDIGO;
      }
      else if (x === 0 || y === 0) c = DARK;
      else c = q ? RED : IVORY;
      p.set(cx + x, cy + y, c);
    }
    if (quiet) return;
    // three clovers on stems in every quarter
    const r = a > 20 ? 1 : 0;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const q = sx * sy > 0, ink = q ? IVORY : INDIGO, eye = q ? INDIGO : RED;
      const spots = a > 24 ? [[.76, .2], [.57, .52], [.2, .74]] : r ? [[.7, .3], [.32, .68]] : [[.6, .5]];
      for (const [ux, uy] of spots) {
        const mx = Math.round(cx + sx * a * ux), my = Math.round(cy + sy * b * uy);
        p.line(cx + sx * a * ux * .72, cy + sy * b * uy * .72, mx, my, 1, ink);
        const step = 2 * r + 1;
        for (const [dx, dy] of [[0, 0], [step, 0], [-step, 0], [0, step], [0, -step]])
          for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++)
            if (Math.abs(x) + Math.abs(y) <= r) p.set(mx + dx + x, my + dy + y, dx || dy ? ink : eye);
      }
    }
  }

  // the smaller stepped diamond that sits between medallions
  function star(p, cx, cy, r, quiet) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const m = Math.abs(x) + Math.abs(y);
      if (m > r) continue;
      const t = m / r;
      const c = quiet ? (t > .8 || t < .3 ? DEEP : undefined)
        : t > .86 ? DARK : t > .6 ? IVORY : t > .45 ? DARK : t > .2 ? APRICOT : INDIGO;
      if (c !== undefined) p.set(cx + x, cy + y, c);
    }
  }

  function field(p, stepX, stepY, a, b) {
    const cx = Math.round(p.cols / 2), cy = Math.round(p.rows / 2);
    for (let j = -20; j <= 20; j++) for (let i = -20; i <= 20; i++) {
      gol(p, cx + i * stepX, cy + j * stepY, a, b, true);
      star(p, cx + (i + .5) * stepX, cy + (j + .5) * stepY, Math.round(b * .55), true);
    }
  }

  // nested border: guard stripe, main band of diamonds, guard stripe
  function border(p, w, ground) {
    const g = Math.max(2, Math.round(w * .18)), mid = w - 2 * g, period = Math.round(mid * 1.5);
    p.each((x, y) => {
      const ex = Math.min(x, p.cols - 1 - x), ey = Math.min(y, p.rows - 1 - y);
      const e = Math.min(ex, ey);
      if (e >= w) return undefined;
      const along = Math.abs(ex <= ey ? y - (p.rows >> 1) : x - (p.cols >> 1));
      if (e === 0 || e === w - 1) return DARK;
      if (ex < w && ey < w) {                          // corners carry one larger diamond
        const m = (Math.abs(ex - (w - 1) / 2) + Math.abs(ey - (w - 1) / 2)) / (w / 2);
        return m < .2 ? RED : m < .45 ? IVORY : m < .6 ? DARK : m < .85 ? APRICOT : m < 1 ? DARK : ground;
      }
      if (e < g || e >= w - g) return ((along >> 1) + e) % 3 === 0 ? INDIGO : ((along >> 1) + e) % 3 === 1 ? IVORY : RED;
      const u = Math.abs((along % period) - period / 2), v = Math.abs(e - (w - 1) / 2);
      const m = (u + v) / (mid / 2);
      if (m < .28) return IVORY;
      if (m < .52) return RED;
      if (m < .8) return INDIGO;
      if (m < 1) return DARK;
      return ground;
    });
  }


  // ---------- woven letters ----------

  const GLYPHS = {
    A: ['.XXXXXX.', 'XXXXXXXX', 'XX....XX', 'XX....XX', 'XX....XX', 'XXXXXXXX', 'XXXXXXXX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX'],
    B: ['XXXXXXX.', 'XXXXXXXX', 'XX....XX', 'XX....XX', 'XX....XX', 'XXXXXXX.', 'XXXXXXX.', 'XX....XX', 'XX....XX', 'XX....XX', 'XXXXXXXX', 'XXXXXXX.'],
    C: ['.XXXXXX.', 'XXXXXXXX', 'XX....XX', 'XX......', 'XX......', 'XX......', 'XX......', 'XX......', 'XX......', 'XX....XX', 'XXXXXXXX', '.XXXXXX.'],
    E: ['XXXXXXXX', 'XXXXXXXX', 'XX......', 'XX......', 'XX......', 'XXXXXX..', 'XXXXXX..', 'XX......', 'XX......', 'XX......', 'XXXXXXXX', 'XXXXXXXX'],
    G: ['.XXXXXX.', 'XXXXXXXX', 'XX....XX', 'XX......', 'XX......', 'XX..XXXX', 'XX..XXXX', 'XX....XX', 'XX....XX', 'XX....XX', 'XXXXXXXX', '.XXXXXX.'],
    H: ['XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XXXXXXXX', 'XXXXXXXX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX'],
    L: ['XX......', 'XX......', 'XX......', 'XX......', 'XX......', 'XX......', 'XX......', 'XX......', 'XX......', 'XX......', 'XXXXXXXX', 'XXXXXXXX'],
    M: Array(12).fill('XX....XX'),
    N: Array(12).fill('XX....XX'),
    O: ['.XXXXXX.', 'XXXXXXXX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XXXXXXXX', '.XXXXXX.'],
    R: ['XXXXXXX.', 'XXXXXXXX', 'XX....XX', 'XX....XX', 'XX....XX', 'XXXXXXXX', 'XXXXXXX.', 'XX......', 'XX......', 'XX......', 'XX......', 'XX......'],
    S: ['.XXXXXX.', 'XXXXXXXX', 'XX....XX', 'XX......', 'XX......', 'XXXXXXX.', '.XXXXXXX', '......XX', '......XX', 'XX....XX', 'XXXXXXXX', '.XXXXXX.'],
    U: ['XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XXXXXXXX', '.XXXXXX.'],
    V: Array(12).fill('........')
  };

  // slanted strokes run straight through the full height: x0, y0, x1, y1 (x in glyph units, y as a share of the height)
  const SLANTS = { V: [[1, 0, 1, .42], [7, 0, 7, .42], [1, .42, 4, 1.02], [7, .42, 4, 1.02]], N: [[1, .04, 7, .96]], M: [[1, 0, 4, .4], [7, 0, 4, .4]], R: [[3.4, .52, 7, 1.02]] };

  const wordWidth = (word, s, gap) => word.length * Math.round(8 * s) + (word.length - 1) * gap;

  // s: knots per glyph unit, h: height in knots. Only the stems stretch, so strokes stay even.
  function word(p, text, x0, y0, s, h, gap, ink, line) {
    const stroke = 2 * s, wide = Math.round(8 * s), stem = (h - 3 * stroke) / 2;
    const toSource = y => {
      if (y < stroke) return y / s;
      y -= stroke;
      if (y < stem) return 2 + y / stem * 3;
      y -= stem;
      if (y < stroke) return 5 + y / s;
      y -= stroke;
      if (y < stem) return 7 + y / stem * 3;
      return 10 + (y - stem) / s;
    };
    const mask = new Set();
    const w = wordWidth(text, s, gap);
    [...text].forEach((ch, n) => {
      const g = GLYPHS[ch], ox = n * (wide + gap), slants = SLANTS[ch] || [];
      const at = (x, y) => y >= 0 && y < 12 && x >= 0 && x < 8 && g[y][x] === 'X' ? 1 : 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < wide; x++) {
        const fx = (x + .5) / s - .5, fy = toSource(y + .5) - .5;
        const ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
        const v = (at(ix, iy) * (1 - tx) + at(ix + 1, iy) * tx) * (1 - ty) + (at(ix, iy + 1) * (1 - tx) + at(ix + 1, iy + 1) * tx) * ty;
        const slanted = slants.some(([ax, ay, bx, by]) => {
          const t = ((y + .5) / h - ay) / (by - ay);
          return t >= 0 && t <= 1 && Math.abs((x + .5) / s - ax - (bx - ax) * t) < 1.08;
        });
        if (v >= .45 || slanted) mask.add((y + 4) * (w + 8) + ox + x + 4);
      }
    });
    const o = s >= 2 ? 2 : 1;
    for (const k of mask) {
      const x = k % (w + 8) - 4, y = Math.floor(k / (w + 8)) - 4;
      for (let b = -o; b <= o; b++) for (let a = -o; a <= o; a++)
        if (Math.abs(a) + Math.abs(b) <= o + 1) p.set(x0 + x + a, y0 + y + b, line);
    }
    for (const k of mask) p.set(x0 + k % (w + 8) - 4, y0 + Math.floor(k / (w + 8)) - 4, ink);
  }


  // ---------- the carpets on this page ----------

  function heroPattern(cols, rows, cell) {
    const p = new Pattern(cols, rows, MADDER);
    const wide = cols > 150;
    const b = wide ? 16 : 9;
    field(p, 52, 40, 21, 15);
    const pad = wide ? 9 : 3;
    const left = b + pad;
    const inner = cols - 2 * left;
    const column = wide ? 50 : 0;
    const gap = wide ? 6 : 3;
    const s = Math.max(1, Math.floor((inner - column - 6 * gap) / 28) / 2);
    const copy = Math.round((cols * cell < 600 ? 208 : 140) / cell);   // knots kept calm for the real text
    const golRow = wide ? 0 : 44;
    const free = rows - 2 * b - pad * 2 - copy - golRow;
    const h = Math.min(s * 17 * (wide ? 1 : 2.4), Math.floor((free - gap * 1.6) / 2));
    const y1 = b + pad + golRow, y2 = y1 + h + Math.round(gap * 1.6);

    // calm ground behind the text
    for (let y = y2 + h + 3; y < rows - b; y++) for (let x = b; x < cols - b; x++) p.set(x, y, MADDER);

    word(p, 'ORUNOV', left, y1, s, h, gap, IVORY, DARK);
    word(p, 'BEGENCH', left, y2, s, h, gap, IVORY, DARK);

    if (wide) {
      const end = left + wordWidth('BEGENCH', s, gap);
      const room = cols - b - end, cx = end + Math.round(room / 2);
      const a = Math.min(34, Math.floor(room / 2) - 7), c = Math.round(a * .72);
      const n = Math.max(1, Math.floor((rows - 2 * b - 6) / (2 * c + 12)));
      const step = (rows - 2 * b) / n;
      for (let i = 0; i < n; i++) {
        gol(p, cx, Math.round(b + step * (i + .5)), a, c);
        if (i) for (const d of [-1, 0, 1]) star(p, cx + d * Math.round(a * .72), Math.round(b + step * i), 5);
      }
    } else {
      const cy = b + 23;
      gol(p, Math.round(cols * .29), cy, 23, 17);
      gol(p, Math.round(cols * .71), cy, 23, 17);
      star(p, cols >> 1, cy, 5);
    }
    border(p, b, MADDER);
    p.layout = { left: left / cols, right: wide ? 1 - (left + wordWidth('BEGENCH', s, gap)) / cols : left / cols, copy: (y2 + h + (wide ? 6 : 8)) / rows };
    return p;
  }

  function salamPattern(cols, rows) {
    const p = new Pattern(cols, rows, MADDER);
    const wide = cols > 150, b = wide ? 16 : 9;
    const gap = wide ? 7 : 4;
    field(p, 52, 40, 21, 15);
    const s = Math.max(1, Math.floor((cols - 2 * b - (wide ? 70 : 6) - 4 * gap) / 20) / 2);
    const h = Math.min(rows - 2 * b - (wide ? 16 : 40), wide ? s * 17 : 80);
    const w = wordWidth('SALAM', s, gap);
    const x = Math.round((cols - w) / 2), y = Math.round((rows - h) / 2);
    if (wide) {
      const room = x - b, a = Math.min(30, Math.floor(room / 2) - 7);
      if (a > 7) for (const cx of [b + room / 2, cols - b - room / 2]) gol(p, Math.round(cx), rows >> 1, a, Math.round(a * .72));
    }
    word(p, 'SALAM', x, y, s, h, gap, IVORY, DARK);
    border(p, b, MADDER);
    return p;
  }

  // working years as one woven strip: width of a block = months in the job
  function yearsPattern(blocks) {
    return function (cols, rows) {
      const p = new Pattern(cols, rows, DARK);
      const cy = (rows - 1) / 2;
      for (const { from, to, kind } of blocks) {
        const x0 = Math.round(from * cols), x1 = Math.round(to * cols), mid = (x0 + x1) / 2;
        for (let y = 0; y < rows; y++) for (let x = x0; x < x1; x++) {
          const e = Math.min(y, rows - 1 - y), side = Math.min(x - x0, x1 - 1 - x);
          const u = Math.abs(x + .5 - mid), v = Math.abs(y - cy);
          let c;
          if (side === 0) c = DARK;
          else if (e < 2) c = (x >> 1) % 2 ? IVORY : DARK;
          else if (kind === 0) { const m = ((u + v) >> 1) % 6; c = m < 2 ? IVORY : m < 3 ? DARK : RED; }
          else if (kind === 1) c = ((x + Math.abs((y % 12) - 6)) >> 1) % 4 < 2 ? APRICOT : DARK;
          else if (kind === 2) c = (u + v) % 10 < 4 ? IVORY : TEAL;
          else { const m = Math.abs((u % 28) - 14) + v; c = m < 3 ? IVORY : m < 6 ? RED : m < 9 ? IVORY : m < 11 ? DARK : m > 20 ? RED : INDIGO; }
          p.set(x, y, c);
        }
      }
      return p;
    };
  }


  // ---------- renderer ----------

  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

  const FRAG = `
  precision highp float;
  uniform vec2 size, grid, focus;
  uniform float px, roll, rad, fringe;
  uniform sampler2D pattern, pile, grain;
  const float PI = 3.14159265;

  // both read a 256 px tile of random greys: far cheaper than computing noise per pixel
  float hash(vec2 p){ return texture2D(grain, (p + .5) / 256.).r; }
  float noise(vec2 p){ return texture2D(grain, (p + .5) / 256.).r; }

  void main(){
    vec2 p = vec2(gl_FragCoord.x, size.y * px - gl_FragCoord.y) / px;
    vec2 screen = p;
    float cell = size.x / grid.x, woven = grid.y * cell;
    float back = 0., light = 1.;

    float d = (p.y - roll) / max(rad, .001);
    if (d > 1.) {                                      // floor in front of the roll
      gl_FragColor = vec4(0., 0., 0., .5 * exp(-(d - 1.) * 1.7) * smoothstep(0., 14., rad));
      return;
    }
    if (d > -1.) {                                     // the roll itself, reverse side out
      back = 1.;
      p.y = min(roll + rad * (PI - asin(d)), woven - 1.);
      light = .22 + .95 * max(0., -d * .5 + sqrt(1. - d * d) * .8);
    } else {
      light = 1. - .5 * exp((d + 1.) * 1.5) * smoothstep(0., 14., rad);
    }

    if (p.y > woven) {                                 // fringe
      float t = (p.y - woven) / fringe;
      float n = floor(p.x / 5.);
      float x = fract((p.x + sin(t * 3. + hash(vec2(n, 3.)) * 6.) * 1.3 * t) / 5.) - .5;
      float end = .72 + .28 * hash(vec2(n, 9.));
      float a = smoothstep(.36, .24, abs(x)) * step(t, end);
      float s = (1. - abs(x) * 1.5) * (.8 + .2 * sin((p.y + x * 6.) * 1.6)) * light;
      gl_FragColor = vec4(vec3(.91, .87, .78) * s * a, a);
      return;
    }

    vec2 k = p / cell;
    vec2 lay = texture2D(pile, k / grid).ra * 2. - 1.;  // which way the pile lies
    vec2 q = k;
    if (back < .5) q += -lay * .42 + (vec2(noise(k * 2.3), noise(k * 2.3 + 40.)) - .5) * .34;
    vec2 id = clamp(floor(q), vec2(0.), grid - 1.);
    vec2 f = fract(q) - .5;
    vec3 wool = texture2D(pattern, (id + .5) / grid).rgb;

    float tone = .9 + .2 * hash(id) ;                                  // every knot dyed a little differently
    tone *= .9 + .2 * noise(vec2(id.x * .012, id.y * .11));            // bands of a new dye lot
    if (back > .5) {
      tone *= 1.02 - .5 * smoothstep(.2, .5, abs(f.y)) - .16 * smoothstep(.3, .5, abs(f.x));
      wool = mix(wool, vec3(dot(wool, vec3(.33))), .12);
    } else {
      float tuft = 1. - smoothstep(.24, .7, length(f * vec2(1., 1.1)));
      tone *= .52 + .62 * tuft;
      tone *= .84 + .32 * noise(vec2(q.x * 7. + lay.x * q.y * 3., q.y * 2.6));   // fibres
      tone *= 1. + .4 * dot(lay, vec2(-.5, -.85));                      // sheen of brushed pile
      float w = sin(k.x * .021 + k.y * .034) + sin(k.x * .043 - k.y * .017 + 2.);
      tone *= 1. + .05 * w;                                            // it never lies perfectly flat
      vec2 v = screen / size;
      tone *= 1.16 - .34 * distance(v, vec2(.28, .12));
    }
    float in_ = step(focus.x, p.x / size.x) * step(p.x / size.x, focus.y);
    vec3 c = wool * tone * light * mix(.32, 1., in_);
    gl_FragColor = vec4(c, 1.);
  }`;

  class Rug {
    constructor(canvas, build, opts) {
      this.canvas = canvas;
      this.build = build;
      this.opts = Object.assign({ cell: (w, h) => w < 700 || h > w ? w / 126 : Math.min(5, h / 130), fringe: 0, brush: true }, opts);
      const gl = this.gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
      if (!gl) throw new Error('no webgl');
      this.setup();
      this.roll = Infinity;
      this.focus = [0, 1];
      this.visible = false;
      canvas.addEventListener('webglcontextlost', e => e.preventDefault());
      canvas.addEventListener('webglcontextrestored', () => { this.setup(); this.resize(true); });
      new ResizeObserver(() => this.resize()).observe(canvas);
      new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.draw(); }, { rootMargin: '100px' }).observe(canvas);
      this.resize();
      if (this.opts.brush) this.listen(this.opts.surface || canvas);
    }

    setup() {
      const gl = this.gl, prog = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(prog, s);
      }
      gl.linkProgram(prog);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(prog, 'a');
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      this.u = {};
      for (const n of ['size', 'grid', 'px', 'roll', 'rad', 'fringe', 'pattern', 'pile', 'grain', 'focus']) this.u[n] = gl.getUniformLocation(prog, n);
      this.tex = [gl.NEAREST, gl.LINEAR].map((filter, i) => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, t);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        return t;
      });
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 256, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, Uint8Array.from({ length: 65536 }, () => Math.random() * 256));
    }

    resize(force) {
      const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
      if (!w || !h || (!force && w === this.w && h === this.h)) return;
      this.w = w; this.h = h;
      this.scale();
      this.cols = Math.round(w / this.opts.cell(w, h));
      this.cell = w / this.cols;
      this.rows = Math.ceil((h - this.opts.fringe) / this.cell);
      this.length = this.opts.fringe ? this.rows * this.cell + this.opts.fringe : h;
      const p = this.pattern = this.build(this.cols, this.rows, this.cell);
      const gl = this.gl, rgb = new Uint8Array(p.knots.length * 3);
      p.knots.forEach((c, i) => rgb.set(WOOL[c], i * 3));
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, p.cols, p.rows, 0, gl.RGB, gl.UNSIGNED_BYTE, rgb);
      // the pile already carries a few strokes when you arrive
      this.pile = new Uint8Array(p.knots.length * 2);
      for (let y = 0, i = 0; y < p.rows; y++) for (let x = 0; x < p.cols; x++) {
        const a = Math.sin(x * .031 + Math.sin(y * .05) * 1.4) * .9 + Math.sin(y * .043 + x * .012) * .8 + 1.4;
        this.pile[i++] = 128 + Math.cos(a) * 52;
        this.pile[i++] = 128 + Math.sin(a) * 52;
      }
      this.uploadPile();
      if (this.opts.onlayout) this.opts.onlayout(this);
      this.draw();
    }

    uploadPile() {
      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, this.cols, this.rows, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, this.pile);
    }

    // a hand passing over the carpet lays the pile down in the direction it moves
    listen(surface) {
      let last = null;
      surface.addEventListener('pointermove', e => {
        const r = this.canvas.getBoundingClientRect();
        const x = (e.clientX - r.left) / this.cell, y = (e.clientY - r.top) / this.cell;
        if (last && (y < this.rows && y >= 0)) this.stroke(last[0], last[1], x, y);
        last = [x, y];
      }, { passive: true });
      surface.addEventListener('pointerleave', () => { last = null; });
      surface.addEventListener('pointerdown', () => { last = null; });
    }

    stroke(x0, y0, x1, y1) {
      const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
      if (len < .2) return;
      const R = this.cols > 150 ? 11 : 7, ux = dx / len, uy = dy / len, n = Math.min(60, Math.ceil(len / 3));
      for (let i = 1; i <= n; i++) {
        const cx = x0 + dx * i / n, cy = y0 + dy * i / n;
        for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(this.rows - 1, cy + R); y++)
          for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(this.cols - 1, cx + R); x++) {
            const m = 1 - Math.hypot(x - cx, y - cy) / R;
            if (m <= 0) continue;
            const a = Math.min(1, m * 1.5) * .55, j = (y * this.cols + x) * 2;
            this.pile[j] += (128 + ux * 120 - this.pile[j]) * a;
            this.pile[j + 1] += (128 + uy * 120 - this.pile[j + 1]) * a;
          }
      }
      this.dirty = true;
      this.draw();
    }

    // a slow device gets a slightly softer carpet instead of a stuttering one
    pace(now) {
      const gap = now - this.last;
      this.last = now;
      if (!(gap < 100)) return;
      this.slow = Math.max(0, (this.slow || 0) + (gap > 24 ? 1 : -1));
      if (this.slow < 20 || this.px <= .7) return;
      this.slow = 0;
      this.quality = (this.quality || 1) * .8;
      this.scale();
    }

    scale() {
      // sharp, but never more pixels than a phone or an old laptop can light smoothly
      this.px = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (this.w * this.h))) * (this.quality || 1);
      this.canvas.width = Math.round(this.w * this.px);
      this.canvas.height = Math.round(this.h * this.px);
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    // how thick the roll is once everything past `roll` is wound onto it
    radius(roll) { return Math.sqrt(Math.max(0, this.length - roll) * (this.w < 700 ? 4 : 7)); }

    draw() {
      if (this.queued || !this.pattern) return;
      this.queued = true;
      requestAnimationFrame(now => {
        this.queued = false;
        if (!this.visible) return;
        this.pace(now);
        const gl = this.gl, u = this.u;
        if (this.dirty) { this.uploadPile(); this.dirty = false; }
        const roll = Math.min(this.roll, this.length + 1);
        gl.uniform2f(u.size, this.w, this.h);
        gl.uniform2f(u.grid, this.cols, this.rows);
        gl.uniform2f(u.focus, this.focus[0], this.focus[1]);
        gl.uniform1f(u.px, this.px);
        gl.uniform1f(u.roll, roll);
        gl.uniform1f(u.rad, this.radius(roll));
        gl.uniform1f(u.fringe, this.opts.fringe || 1);
        gl.uniform1i(u.pattern, 0);
        gl.uniform1i(u.pile, 1);
        gl.uniform1i(u.grain, 2);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      });
    }
  }


  // ---------- small woven pictures for running text ----------

  const ICONS = {
    films: [INDIGO, IVORY, ['...........', '..##.......', '..####.....', '..######...', '..########.', '..#########', '..########.', '..######...', '..####.....', '..##.......', '...........']],
    trains: [IVORY, INDIGO, ['....#.#....', '...#...#...', '...#####...', '...#...#...', '..#.....#..', '..#######..', '..#.....#..', '.#.......#.', '.#########.', '.#.......#.', '...........']],
    gift: [RED, IVORY, ['...........', '..##...##..', '.#..#.#..#.', '..#######..', '.####.####.', '.####.####.', '...........', '.####.####.', '.####.####.', '.####.####.', '.####.####.']],
    book: [GREEN, IVORY, ['...........', '...........', '.###...###.', '#...#.#...#', '#....#....#', '#....#....#', '#....#....#', '#....#....#', '.###.#.###.', '....###....', '...........']]
  };

  function icon(name) {
    const [ground, ink, art] = ICONS[name], n = 15, s = 6;
    const c = document.createElement('canvas');
    c.width = c.height = n * s;
    const g = c.getContext('2d');
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const edge = Math.min(x, y, n - 1 - x, n - 1 - y);
      const lit = art[y - 2] && art[y - 2][x - 2] === '#';
      const rgb = WOOL[lit ? ink : edge === 0 ? DARK : ground];
      const t = .86 + ((x * 7 + y * 13) % 5) * .05;
      g.fillStyle = `rgb(${rgb.map(v => v * t * .62 | 0)})`;
      g.fillRect(x * s, y * s, s, s);
      g.fillStyle = `rgb(${rgb.map(v => Math.min(255, v * t) | 0)})`;
      g.beginPath();
      g.arc((x + .5) * s, (y + .5) * s, s * .49, 0, 7);
      g.fill();
    }
    return c.toDataURL();
  }

  window.Carpet = { Rug, icon, heroPattern, salamPattern, yearsPattern };
})();
