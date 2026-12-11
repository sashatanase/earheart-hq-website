// The red thread: one path built from the positions of [data-a] anchors on the page,
// drawn progressively as the reader scrolls. Ported from the canvas design.
const ACCENT = "#E5364E";
const INK_C = "#131313";
const NS = "http://www.w3.org/2000/svg";

function buildPath(root) {

      if (!root) return null;
      const R = root.getBoundingClientRect();
      const W = Math.round(R.width), H = Math.round(R.height);
      const q = (name) => {
        const e = root.querySelector('[data-a="' + name + '"]');
        if (!e) throw new Error('missing anchor ' + name);
        const b = e.getBoundingClientRect();
        const l = b.left - R.left, t = b.top - R.top;
        return { l: l, t: t, r: l + b.width, b: t + b.height, w: b.width, h: b.height, cx: l + b.width / 2, cy: t + b.height / 2 };
      };
      if (W < 900) return null;
      const accent = ACCENT;
      const INK = INK_C;
      const PI = Math.PI;
      const subs = []; let cur = null; const nodes = [];
      const move = (x, y) => { cur = [[x, y, 0]]; subs.push(cur); };
      const to = (x, y) => cur.push([x, y, 0]);
      const corner = (x, y, rad) => cur.push([x, y, rad]);
      const last = () => cur[cur.length - 1];
      const arc = (cx, cy, rad, a0, a1) => {
        const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * rad / 5));
        for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; to(cx + rad * Math.cos(a), cy + rad * Math.sin(a)); }
      };
      const bez = (p3, d0, d3, tension) => {
        const p0 = last();
        const dist = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) * (tension || 0.42);
        const n0 = Math.hypot(d0[0], d0[1]) || 1, n3 = Math.hypot(d3[0], d3[1]) || 1;
        const p1 = [p0[0] + d0[0] / n0 * dist, p0[1] + d0[1] / n0 * dist];
        const p2 = [p3[0] - d3[0] / n3 * dist, p3[1] - d3[1] / n3 * dist];
        for (let i = 1; i <= 28; i++) {
          const t = i / 28, u = 1 - t;
          to(u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
             u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]);
        }
      };
      const GL = 24, GR = W - 24, CR = 28;

      // 1. Hero: a tangle over "messy", a wave that calms beside "it lands", a flat line under "clean"
      const hero = q('s-hero'), messy = q('messy'), lands = q('lands'), clean = q('clean');
      const sx = W - 64, sy = hero.t + 18;
      nodes.push({ x: sx, y: sy, r: 6, f: accent });
      move(sx, sy);
      const tl = messy.l - messy.w * 0.12, tr = W - 96;
      const tcx = (tl + tr) / 2, tcy = messy.cy + messy.h * 0.06, rx = (tr - tl) / 2 * 0.86, ry = messy.h * 0.6;
      const tang = (t) => [tcx + rx * Math.sin(1.15 * t + 3.6) + rx * 0.16 * Math.sin(3.3 * t), tcy + ry * Math.sin(2.05 * t + 0.4) + ry * 0.3 * Math.cos(4.1 * t)];
      const T1 = PI * 2 * 2.6;
      const tan = (t) => { const a = tang(t - 0.01), b = tang(t + 0.01); return [b[0] - a[0], b[1] - a[1]]; };
      bez(tang(0), [-1, 0.5], tan(0));
      for (let i = 1; i <= 170; i++) { const p = tang(T1 * i / 170); to(p[0], p[1]); }
      const xe = W - 190;
      const wsx = Math.min(lands.r + 70, xe - 260);
      bez([wsx, lands.cy], tan(T1), [1, 0]);
      for (let x = wsx + 4; x <= xe; x += 4) {
        const u = (x - wsx) / (xe - wsx);
        const amp = lands.h * 0.62 * Math.pow(1 - u, 1.5) * Math.min(1, u * 8);
        to(x, lands.cy + amp * Math.sin((x - wsx) * 0.072));
      }
      const yU = clean.b + 22;
      const ur = (yU - lands.cy) / 2;
      arc(xe, lands.cy + ur, ur, -PI / 2, PI / 2);
      corner(GL, yU, CR);

      // 2. Product: the spoken wave runs into the recorder, a straight line comes out
      const stream = q('stream'), pill = q('pill'), panel = q('panel');
      corner(GL, pill.cy, CR);
      const jx0 = stream.l + 70, jx1 = pill.l - 10;
      to(jx0 - 14, pill.cy);
      for (let x = jx0; x <= jx1; x += 3) {
        const env = Math.min(1, (x - jx0) / 70) * (0.5 + 0.5 * Math.min(1, (jx1 - x) / 60));
        to(x, pill.cy + 30 * env * (0.5 * Math.sin(x * 0.11) + 0.3 * Math.sin(x * 0.047 + 1) + 0.38 * Math.sin(x * 0.23 + 2)));
      }
      to(jx1, pill.cy);
      to(pill.cx, pill.cy); to(pill.cx, panel.t);
      nodes.push({ x: pill.cx, y: panel.t, r: 7, f: accent });
      const px = panel.l + 64, py = panel.b + 56;
      to(pill.cx, panel.cy); to(px, panel.cy);
      corner(px, py, CR); corner(GL, py, CR);

      // 3. Try live: the line detours around the button
      const btn = q('trybtn');
      const pad = 16, bc = btn.r - btn.h / 2, br = btn.h / 2 + pad;
      corner(GL, btn.t - pad, 20); to(bc, btn.t - pad);
      arc(bc, btn.cy, br, -PI / 2, PI / 2);
      corner(GL, btn.b + pad, 20);

      // 4. Features: the line performs each feature as it passes
      const g = [0, 1, 2, 3, 4, 5, 6].map((i) => q('g' + i));
      const hash = (i) => { const v = Math.sin(i * 127.1 + 3.3) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
      const glyph = (i, box, dir) => {
        const y = box.cy, c = box.l + 130, pts = [];
        const P = (x, yy) => pts.push([x, yy]);
        P(c - 130, y);
        if (i === 0) { // typing is a tight coil going nowhere; speaking stretches into an arrow
          for (let k = 0; k <= 100; k++) { const a = k / 100 * 2 * PI * 3.2; P(c - 116 + k * 0.88 + 12 * Math.sin(a), y - 12 * Math.cos(a)); }
          P(c + 4, y); P(c + 116, y);
          P(c + 100, y - 10); P(c + 116, y); P(c + 100, y + 10); P(c + 116, y);
        }
        if (i === 1) { // the room's noise on the left, the clean voice it keeps on the right
          for (let x = -122; x <= -16; x += 4) P(c + x, y + 30 * hash(x) * Math.min(1, (x + 126) / 14) * Math.min(1, (-x - 12) / 14));
          P(c - 8, y);
          for (let x = 8; x <= 118; x += 3) P(c + x, y + 17 * Math.sin((x - 8) * 0.14) * Math.min(1, (118 - x) / 12));
        }
        if (i === 2) { // a globe: circle, equator, meridian
          P(c - 46, y);
          for (let k = 0; k <= 64; k++) { const a = PI + 2 * PI * k / 64; P(c + 46 * Math.cos(a), y + 46 * Math.sin(a)); }
          P(c + 46, y); P(c + 20, y);
          for (let k = 0; k <= 56; k++) { const a = 2 * PI * k / 56; P(c + 20 * Math.cos(a), y - 46 * Math.sin(a)); }
          P(c + 46, y);
        }
        if (i === 3) { // one clean stroke: a check
          P(c - 84, y); P(c - 62, y - 16);
          P(c - 22, y + 38); P(c + 46, y - 48);
          for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t; P(u * u * (c + 46) + 2 * u * t * (c + 64) + t * t * (c + 130), u * u * (y - 48) + 2 * u * t * y + t * t * y); }
        }
        if (i === 4) { // an open dictionary: covers, pages, spine
          P(c - 104, y); P(c - 84, y + 34); P(c - 84, y - 16);
          for (let k = 1; k <= 10; k++) { const t = k / 10, u = 1 - t; P(u * u * (c - 84) + 2 * u * t * (c - 42) + t * t * c, u * u * (y - 16) + 2 * u * t * (y - 42) + t * t * (y - 16)); }
          P(c, y + 34); P(c - 84, y + 34); P(c, y + 34); P(c, y - 16);
          for (let k = 1; k <= 10; k++) { const t = k / 10, u = 1 - t; P(u * u * c + 2 * u * t * (c + 42) + t * t * (c + 84), u * u * (y - 16) + 2 * u * t * (y - 42) + t * t * (y - 16)); }
          P(c + 84, y + 34); P(c, y + 34); P(c + 84, y + 34); P(c + 104, y);
        }
        if (i === 5) { // a selection box around the spoken command, then the rewrite sparks
          const s5 = q('sel');
          const x0 = s5.l - 10, x1 = s5.r + 10, y0 = s5.t - 8, y1 = s5.b + 8;
          P(x0, y); P(x0, y0); P(x1, y0); P(x1, y1); P(x0, y1); P(x0, y0); P(x1, y0);
          const scx = Math.min(x1 + 44, c + 104), scy = y - 30;
          P(scx - 17, scy);
          P(scx - 6, scy - 6); P(scx, scy - 17); P(scx + 6, scy - 6); P(scx + 17, scy);
          P(scx + 6, scy + 6); P(scx, scy + 17); P(scx - 6, scy + 6); P(scx - 17, scy);
          P(scx - 6, scy + 6); P(scx, scy + 17); P(scx + 6, scy + 6); P(scx + 17, scy);
        }
        if (i === 6) { // music plays loud, you start talking, it drops to 20%
          for (let x = -122; x <= -14; x += 3) P(c + x, y + 26 * Math.sin((x + 122) * 0.16) * Math.min(1, (x + 126) / 12));
          P(c - 8, y); P(c - 8, y - 38); P(c - 8, y);
          for (let x = 2; x <= 118; x += 3) P(c + x, y + 6 * Math.sin((x - 2) * 0.16) * Math.min(1, (118 - x) / 10));
        }
        P(c + 130, y);
        if (dir < 0) pts.reverse();
        pts.forEach((p) => to(p[0], p[1]));
      };
      if (Math.abs(g[0].cy - g[3].cy) < 2 && Math.abs(g[4].cy - g[6].cy) < 2 && g[4].cy > g[0].cy + 40) {
        corner(GL, g[0].cy, CR);
        glyph(0, g[0], 1); glyph(1, g[1], 1); glyph(2, g[2], 1); glyph(3, g[3], 1);
        corner(GR, g[0].cy, CR); corner(GR, g[4].cy, CR);
        glyph(6, g[6], -1); glyph(5, g[5], -1); glyph(4, g[4], -1);
        corner(GL, g[4].cy, CR);
      }

      // 5. Cleanup style: the line frames what you said
      const demo = q('demo');
      const m = 22;
      corner(GL, demo.t - m, CR); corner(demo.r + m, demo.t - m, CR); corner(demo.r + m, demo.b + m, CR); corner(demo.l - m, demo.b + m, CR);
      const spine = demo.l - m;

      // 6. Swap model: the line is the cable through every model
      [0, 1, 2, 3].forEach((i) => { const row = q('m' + i); nodes.push({ x: spine, y: row.cy, r: 9, f: i === 0 ? accent : INK }); });

      // 7. Private: the thread draws the computer nothing leaves
      const lap = q('laptop');
      const mw = Math.min(400, lap.w * 0.72), mh = mw * 0.8;
      const mx0 = lap.cx - mw / 2, mx1 = lap.cx + mw / 2, my0 = lap.t + 4, my1 = my0 + mh;
      const sm = (my0 + my1) / 2;
      const ix0 = mx0 + 26, ix1 = mx1 - 26, iy0 = my0 + 24, iy1 = my1 - 34;
      to(spine, sm);
      to(mx0, sm);
      corner(mx0, my0, 30); corner(mx1, my0, 30); corner(mx1, my1, 30); corner(mx0, my1, 30);
      to(mx0, sm);
      to(ix0, sm);
      corner(ix0, iy0, 16); corner(ix1, iy0, 16); corner(ix1, iy1, 16); corner(ix0, iy1, 16);
      to(ix0, sm);
      to(mx0, sm); to(spine, sm);

      // 8. FAQ: a question mark
      const faq = q('s-faq'), qm = q('qmark');
      const yC = faq.t + 52;
      corner(spine, yC, CR); corner(GL, yC, CR);
      const hr = 58, hx = qm.l + hr + 40, hy = qm.t + hr + 6;
      corner(GL, hy + 44, 22); corner(hx - hr, hy + 44, 22);
      to(hx - hr, hy);
      arc(hx, hy, hr, PI, 2 * PI);
      bez([hx, hy + hr * 1.9], [0, 1], [0, 1], 0.6);
      to(hx, qm.b - 36);
      nodes.push({ x: hx, y: qm.b - 10, r: 7, f: accent });

      // 9. GitHub: the releases sit on the commit line
      const gh = q('s-gh'), r0 = q('c0');
      const gx = r0.l - 26;
      corner(hx, gh.t + 44, CR); corner(gx, gh.t + 44, CR);
      [0, 1, 2].forEach((i) => { const row = q('c' + i); nodes.push({ x: gx, y: row.cy, r: 7, f: i === 0 ? accent : INK }); });

      // 10. Contact: it ends in a heart
      const ct = q('s-contact'), heart = q('heart');
      const s = heart.w / 34, hcx = heart.cx, hcy = heart.t + 13.5 * s;
      const yK = ct.t + 56;
      corner(gx, yK, CR); corner(hcx, yK, CR);
      to(hcx, hcy - 5 * s);
      for (let i = 1; i <= 140; i++) {
        const t = i / 140 * 2 * PI;
        to(hcx + 16 * Math.pow(Math.sin(t), 3) * s, hcy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s);
      }
      to(hcx, hcy + 3 * s);
      nodes.push({ x: hcx, y: hcy + 3 * s, r: 9, f: accent });

      // Round the corners and write the path
      let d = '';
      subs.forEach((sub) => {
        const out = [];
        for (let i = 0; i < sub.length; i++) {
          const c = sub[i];
          if (c[2] > 0 && i > 0 && i < sub.length - 1) {
            const a = sub[i - 1], b = sub[i + 1];
            const d1 = Math.hypot(a[0] - c[0], a[1] - c[1]), d2 = Math.hypot(b[0] - c[0], b[1] - c[1]);
            const k = Math.min(c[2], d1 / 2, d2 / 2);
            if (k < 1) { out.push([c[0], c[1]]); continue; }
            const p0 = [c[0] + (a[0] - c[0]) / d1 * k, c[1] + (a[1] - c[1]) / d1 * k];
            const p2 = [c[0] + (b[0] - c[0]) / d2 * k, c[1] + (b[1] - c[1]) / d2 * k];
            for (let j = 0; j <= 10; j++) { const t = j / 10, u = 1 - t; out.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]]); }
          } else out.push([c[0], c[1]]);
        }
        d += out.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
      });
      return { d: d, nodes: nodes, W: W, H: H };
}

export function initThread() {
  const root = document.getElementById("top");
  const svg = document.getElementById("thr-svg");
  const path = document.getElementById("thr");
  const shadow = document.getElementById("thrs");
  const nodesG = document.getElementById("thr-nodes");
  const tip = document.getElementById("tip");
  const tipg = document.getElementById("tipg");
  if (!root || !svg || !path) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let key = "", table = null, total = 0, stepLen = 10, introEff = 0, cur = null, shown = -1;

  function measure() {
    total = path.getTotalLength();
    const step = stepLen;
    const n = Math.max(2, Math.ceil(total / step));
    const run = new Array(n + 1);
    let mx = -1e9, introAt = -1;
    for (let i = 0; i <= n; i++) {
      const p = path.getPointAtLength(Math.min(total, i * step));
      if (p.y > mx) mx = p.y;
      run[i] = mx;
      if (introAt < 0 && i > 20 && p.x <= 26) introAt = i;
    }
    // Flat stretches (loops, horizontal runs) get their own band of scroll so they draw gradually.
    const eff = new Array(n + 1);
    let i0 = 0;
    while (i0 <= n) {
      let j = i0;
      while (j < n && run[j + 1] - run[i0] < 1) j++;
      const band = Math.min((j - i0) * step * 0.3, 280);
      for (let k = i0; k <= j; k++) eff[k] = run[i0] + (j > i0 ? band * (k - i0) / (j - i0) : 0);
      i0 = j + 1;
    }
    for (let i = 1; i <= n; i++) if (eff[i] < eff[i - 1]) eff[i] = eff[i - 1];
    introEff = introAt > 0 ? eff[Math.min(n, introAt + 6)] : 0;
    table = eff; shown = -1;
  }

  function rebuild() {
    let res = null;
    try { res = buildPath(root); } catch (e) { console.error("thread:", e); }
    if (!res) { svg.style.display = "none"; table = null; key = ""; return; }
    svg.style.display = "";
    const k = res.d + "|" + res.H;
    if (k === key) return;
    key = k;
    svg.setAttribute("width", String(res.W));
    svg.setAttribute("height", String(res.H));
    path.setAttribute("d", res.d);
    shadow.setAttribute("d", res.d);
    nodesG.replaceChildren(...res.nodes.map((n) => {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", n.x.toFixed(1)); c.setAttribute("cy", n.y.toFixed(1)); c.setAttribute("r", String(n.r));
      c.setAttribute("fill", n.f); c.setAttribute("stroke", ACCENT); c.setAttribute("stroke-width", "3");
      return c;
    }));
    measure();
  }

  function tick() {
    requestAnimationFrame(tick);
    if (!table) return;
    const r = svg.getBoundingClientRect();
    const vh = innerHeight;
    let len = total;
    if (!reduced && r.height > vh * 1.3) {
      const target = Math.max(vh * 0.72 - r.top, introEff || 0);
      if (table[0] > target) len = 0;
      else {
        let lo = 0, hi = table.length - 1;
        while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (table[mid] <= target) lo = mid; else hi = mid - 1; }
        len = Math.min(total, lo * stepLen);
      }
      if (r.bottom <= vh + 8) len = total;
    }
    if (cur == null) cur = (!reduced && r.height > vh * 1.3) ? 0 : len;
    cur += Math.max(-90, Math.min(90, (len - cur) * 0.12));
    if (Math.abs(cur - shown) < 0.4) return;
    shown = cur;
    const dash = total + " " + total, off = String(Math.max(0, total - cur));
    path.style.strokeDasharray = dash; path.style.strokeDashoffset = off;
    shadow.style.strokeDasharray = dash; shadow.style.strokeDashoffset = off;
    if (cur > 4 && cur < total - 4) {
      const p = path.getPointAtLength(cur);
      tip.setAttribute("cx", p.x); tip.setAttribute("cy", p.y);
      tipg.setAttribute("cx", p.x); tipg.setAttribute("cy", p.y);
    } else {
      tip.setAttribute("cx", -40); tip.setAttribute("cy", -40);
      tipg.setAttribute("cx", -40); tipg.setAttribute("cy", -40);
    }
  }

  rebuild();
  [300, 1200, 3000].forEach((ms) => setTimeout(rebuild, ms));
  document.fonts?.ready.then(rebuild);
  let rt = 0;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(rebuild, 120); });
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(rebuild, 120); }).observe(root);
  requestAnimationFrame(tick);
}
