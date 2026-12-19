// Tema claro/oscuro, recordado entre páginas
(function () {
  const saved = localStorage.getItem('tema') || 'dark';
  document.documentElement.dataset.theme = saved;
  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.querySelector('.tema');
    if (!btn) return;
    const label = () => btn.textContent = document.documentElement.dataset.theme === 'dark' ? 'Modo claro' : 'Modo oscuro';
    label();
    btn.addEventListener('click', () => {
      const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = t;
      localStorage.setItem('tema', t);
      label();
    });
  });
})();

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Red neuronal de fondo: capas de nodos con activaciones que viajan por las aristas
function neuralNet(canvas, { layers = [4, 7, 7, 5, 3], pulses = 14, opacity = 1, lastBig = false, jitter = 10, density = 0.55 } = {}) {
  const ctx = canvas.getContext('2d');
  let W, H, nodes = [], edges = [], live = [];
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

  function build() {
    const r = canvas.getBoundingClientRect();
    const dpr = devicePixelRatio || 1;
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nodes = []; edges = [];
    layers.forEach((n, li) => {
      const x = W * (0.08 + 0.84 * li / (layers.length - 1));
      for (let i = 0; i < n; i++) {
        nodes.push({ x, y: H * (i + 1) / (n + 1) + (li % 2 ? jitter : -jitter), l: li });
      }
    });
    nodes.forEach((a) => nodes.forEach((b) => {
      if (b.l === a.l + 1 && ((lastBig && b.l === layers.length - 1) || Math.random() < density)) edges.push([a, b]);
    }));
    live = Array.from({ length: pulses }, spawn);
  }
  function spawn() {
    const e = edges[Math.floor(Math.random() * edges.length)];
    return { e, t: Math.random(), v: 0.004 + Math.random() * 0.006 };
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const line = css('--linea'), rosa = css('--rosa'), b = css('--burdeos');
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = line; ctx.lineWidth = 1;
    edges.forEach(([a, c]) => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke(); });
    nodes.forEach((n) => {
      const big = lastBig && n.l === layers.length - 1;
      ctx.beginPath(); ctx.arc(n.x, n.y, big ? 10 : 4, 0, 7); ctx.fillStyle = big ? b : rosa; ctx.fill();
    });
    live.forEach((p, i) => {
      const [a, c] = p.e;
      const x = a.x + (c.x - a.x) * p.t, y = a.y + (c.y - a.y) * p.t;
      ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fillStyle = b; ctx.fill();
      if (!reduceMotion) { p.t += p.v; if (p.t > 1) live[i] = { ...spawn(), t: 0 }; }
    });
    ctx.globalAlpha = 1;
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  build(); draw();
  addEventListener('resize', build);
  new MutationObserver(() => reduceMotion && draw()).observe(document.documentElement, { attributes: true });
}

// Escribe texto carácter a carácter (o de golpe si se prefiere sin movimiento)
function typeInto(el, text, speed = 18) {
  return new Promise((res) => {
    if (reduceMotion) { el.textContent = text; return res(); }
    let i = 0;
    const tick = () => { el.textContent = text.slice(0, ++i); i < text.length ? setTimeout(tick, speed) : res(); };
    tick();
  });
}
const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));
