// Herramientas para dibujar pixel art nítido (sin suavizado).
"use strict";
function lienzo(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
function R(g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
// elipse rellena
function E(g, c, cx, cy, rx, ry = rx) {
  g.fillStyle = c;
  for (let y = Math.floor(cy - ry); y < Math.ceil(cy + ry); y++) {
    const d = (y + .5 - cy) / ry; if (d < -1 || d > 1) continue;
    const h = rx * Math.sqrt(1 - d * d), a = Math.round(cx - h), b = Math.round(cx + h);
    if (b > a) g.fillRect(a, y, b - a, 1);
  }
}
// polígono relleno
function P(g, c, pts) {
  g.fillStyle = c;
  let y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.floor(y0); y < y1; y++) {
    const yc = y + .5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= yc) !== (by <= yc)) xs.push(ax + (yc - ay) * (bx - ax) / (by - ay));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) g.fillRect(a, y, b - a, 1); }
  }
}
// línea de grosor w
function L(g, c, x0, y0, x1, y1, w = 1) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  for (let i = 0; i <= n; i++) R(g, c, x0 + (x1 - x0) * i / n - (w >> 1), y0 + (y1 - y0) * i / n - (w >> 1), w, w);
}
function azar(s) { s = (s % 2147483646) || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }
function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function mezcla(a, b, t) { const A = rgb(a), B = rgb(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); }
const sombra = (c, t = .35) => mezcla(c, "#2a0c30", t);
const claro = (c, t = .35) => mezcla(c, "#ffd49a", t);

// contorno oscuro alrededor de todo lo dibujado
function contorno(cv, color = "#2a0f14") {
  const g = cv.getContext("2d"), w = cv.width, h = cv.height;
  const d = g.getImageData(0, 0, w, h), a = d.data, s = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) s[i] = a[i * 4 + 3] > 140 ? 1 : 0;
  const [r, gg, b] = rgb(color);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (s[i]) continue;
    if ((x > 0 && s[i - 1]) || (x < w - 1 && s[i + 1]) || (y > 0 && s[i - w]) || (y < h - 1 && s[i + w])) { a[i * 4] = r; a[i * 4 + 1] = gg; a[i * 4 + 2] = b; a[i * 4 + 3] = 255; }
  }
  g.putImageData(d, 0, 0);
  return cv;
}

// copia con los colores de la noche
function anochecer(cv, tipo) {
  const out = lienzo(cv.width, cv.height), g = out.getContext("2d");
  g.drawImage(cv, 0, 0);
  const d = g.getImageData(0, 0, out.width, out.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3]) continue;
    const r = a[i], v = a[i + 1], b = a[i + 2];
    if (tipo === "gente") { a[i] = r * .82 + 4; a[i + 1] = v * .77 + 8; a[i + 2] = b * .84 + 28; }
    else if (tipo === "media") { a[i] = r * .66 + 6; a[i + 1] = v * .58 + 14; a[i + 2] = b * .68 + 40; }
    else if (v >= r * .74 && v > b * 1.3) { a[i] = r * (tipo === "obj" ? .3 : .17); a[i + 1] = v * .56 + 10; a[i + 2] = b * .82 + 52; }
    else if (tipo === "obj") { a[i] = r * .6 + 6; a[i + 1] = v * .55 + 18; a[i + 2] = b * .72 + 48; }
    else { a[i] = r * .48 + 6; a[i + 1] = v * .53 + 22; a[i + 2] = b * .76 + 58; }
  }
  g.putImageData(d, 0, 0);
  return out;
}

// objeto del escenario: se dibuja una vez y se guarda en versión de día y de noche
function objeto(w, h, dibuja, o = {}) {
  const { borde = "#2a0f14", luces = null, tipo = "obj", ax = w / 2, ay = h } = o;
  const dia = lienzo(w + 2, h + 2), g = dia.getContext("2d");
  g.translate(1, 1); dibuja(g); g.setTransform(1, 0, 0, 1, 0, 0);
  if (borde) contorno(dia, borde);
  const noche = anochecer(dia, tipo);
  if (luces) for (const [cv, on] of [[dia, false], [noche, true]]) { const c = cv.getContext("2d"); c.translate(1, 1); luces(c, on); c.setTransform(1, 0, 0, 1, 0, 0); }
  return { dia, noche, ax: Math.round(ax) + 1, ay: Math.round(ay) + 1 };
}
