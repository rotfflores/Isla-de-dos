// La isla: el suelo (se pinta una sola vez), dónde va cada cosa y por dónde se camina.
"use strict";
const MW = 480, MH = 1700, HORIZONTE = 96;
const libreMapa = new Uint8Array(MW * MH);

// ---------- forma de la isla ----------
const costaIzq = y => 24 + 8 * Math.sin(y / 61) + 4 * Math.sin(y / 23) + (y > 1010 && y < 1210 ? 20 * Math.sin((y - 1010) / 200 * Math.PI) : 0);
const costaDer = y => 456 + 8 * Math.sin(y / 47) + 4 * Math.sin(y / 19 + 2);
const costaSur = x => 1636 + 8 * Math.sin(x / 37) + 4 * Math.sin(x / 13);
const costaNorte = x => x < 140 ? 344 + 5 * Math.sin(x / 11) : x < 390 ? 352 : 356 + 5 * Math.sin(x / 17);
const distCosta = (x, y) => Math.min(x - costaIzq(y), costaDer(y) - x, y - costaNorte(x), costaSur(x) - y);

const hash = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function ruido(x, y, e) {
  const gx = Math.floor(x / e), gy = Math.floor(y / e), fx = x / e - gx, fy = y / e - gy, s = t => t * t * (3 - 2 * t);
  const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
  return a + (b - a) * s(fx) + (c - a) * s(fy) + (a - b - c + d) * s(fx) * s(fy);
}

// empedrado irregular (celdas de Voronoi) con luz arriba y sombra abajo
function empedrado(g, x0, y0, w, h, celda, colores, clr, osc, junta, semilla) {
  const a = azar(semilla), cols = Math.ceil(w / celda) + 2, filas = Math.ceil(h / celda) + 2, pts = [];
  for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) pts.push([(i - .5 + (j % 2) * .5 + (a() - .5) * .75) * celda, (j - .5 + (a() - .5) * .75) * celda * .82]);
  const id = new Int32Array(w * h).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let d1 = 1e9, d2 = 1e9, k = 0;
    const jj = Math.round(y / (celda * .82) + .5), ii = Math.round(x / celda + .5);
    for (let j = Math.max(0, jj - 2); j <= Math.min(filas - 1, jj + 2); j++) for (let i = Math.max(0, ii - 2); i <= Math.min(cols - 1, ii + 2); i++) {
      const p = pts[j * cols + i], d = Math.hypot(p[0] - x, (p[1] - y) * 1.15);
      if (d < d1) { d2 = d1; d1 = d; k = j * cols + i; } else if (d < d2) d2 = d;
    }
    if (d2 - d1 > 1.7 && x > 0 && y > 0 && x < w - 1 && y < h - 1) id[y * w + x] = k;
  }
  const img = g.getImageData(x0, y0, w, h), p = img.data, C = colores.map(rgb), L1 = rgb(clr), O1 = rgb(osc), J = rgb(junta);
  const en = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? -1 : id[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = id[y * w + x], i = (y * w + x) * 4;
    let c;
    if (k < 0) c = J;
    else if (en(x, y - 1) !== k || en(x, y - 2) !== k || en(x - 1, y - 1) !== k) c = L1;
    else if (en(x, y + 1) !== k || en(x, y + 2) !== k || en(x + 1, y + 1) !== k) c = O1;
    else {
      c = C[(k * 7 + semilla) % C.length];
      const r = hash(x0 + x, y0 + y);
      if (r < .05) c = L1.map((v, n) => (v + c[n]) >> 1); else if (r > .93) c = O1.map((v, n) => (v + c[n]) >> 1);
    }
    p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; p[i + 3] = 255;
  }
  g.putImageData(img, x0, y0);
}

const SENDERO = [
  [[241, 1478], [242, 1450], [272, 1406], [316, 1380], [318, 1304], [290, 1288], [252, 1292], [222, 1250], [208, 1170], [190, 1118], [140, 1100], [98, 1122]],
  [[140, 1100], [236, 1082], [300, 1046], [344, 988], [276, 992], [248, 918], [250, 834], [298, 782], [348, 742], [348, 640], [344, 600], [300, 560], [244, 538], [240, 492]],
  [[240, 402], [240, 348]]
];

function pintarSuelo() {
  const c = lienzo(MW, MH), g = c.getContext("2d", { willReadFrequently: true });
  // 1. pasto, arena y orilla
  const img = g.createImageData(MW, MH), p = img.data;
  const pon = (i, col, alfa = 255) => { p[i] = col[0]; p[i + 1] = col[1]; p[i + 2] = col[2]; p[i + 3] = alfa; };
  const K = ["#80692a", "#73622a", "#8b7430", "#665828", "#9a8234", "#d89674", "#eab08a", "#b8785e", "#f4c8b4", "#8c5c94", "#6c4c8c", "#5c447c", "#5a5828"].map(rgb);
  for (let y = 300; y < MH; y++) for (let x = 0; x < MW; x++) {
    const d = distCosta(x, y) + (ruido(x, y, 9) - .5) * 4;
    if (d < -17) continue;
    const i = (y * MW + x) * 4, r = hash(x, y), arenoso = y > 1462 + 12 * Math.sin(x / 41) + (ruido(x, y, 6) - .5) * 12;
    if (d < 0) pon(i, d > -3 ? K[8] : d > -8 ? K[9] : d > -12 ? K[10] : K[11], d > -12 ? 255 : 170);
    else if (d < 8 || arenoso) pon(i, r < .05 ? K[6] : r > .95 ? K[7] : K[5]);
    else {
      const n = ruido(x, y, 34) + (ruido(x + 99, y, 11) - .5) * .35;
      pon(i, d < 10 ? K[12] : r < .035 ? K[3] : r > .975 ? K[4] : n > .62 ? K[1] : n < .36 ? K[2] : K[0]);
    }
  }
  g.putImageData(img, 0, 0);
  const a = azar(41);
  const enPasto = (x, y) => distCosta(x, y) > 12 && y < 1455;
  // sombras largas del atardecer
  for (let i = 0; i < 150; i++) {
    const x = 30 + a() * 420, y = 360 + a() * 1090, l = 18 + a() * 40, gr = 2 + a() * 5;
    if (enPasto(x, y) && enPasto(x + l, y + l * .4)) P(g, "rgba(62,22,58,.22)", [[x, y], [x + 6, y - 1], [x + l + 6, y + l * .38], [x + l, y + l * .38 + gr]]);
  }
  // matitas y florecitas
  for (let i = 0; i < 1500; i++) {
    const x = Math.round(20 + a() * 440), y = Math.round(356 + a() * 1100);
    if (!enPasto(x, y)) continue;
    const col = a() < .55 ? "#565020" : "#b09434";
    R(g, col, x, y, 1, 2); R(g, col, x - 2, y - 2, 1, 2); R(g, col, x + 2, y - 2, 1, 2); R(g, col, x - 1, y - 1, 1, 1); R(g, col, x + 1, y - 1, 1, 1);
  }
  for (let i = 0; i < 130; i++) {
    const x = Math.round(30 + a() * 420), y = Math.round(365 + a() * 1070);
    if (!enPasto(x, y)) continue;
    const col = ["#f4e4d8", "#f0a0b8", "#8c9ce8", "#ffd060"][i % 4];
    R(g, col, x - 1, y, 3, 1); R(g, col, x, y - 1, 1, 3); R(g, "#d07820", x, y, 1, 1);
  }
  // 2. senderos de tierra
  const dist = new Float32Array(MW * MH).fill(99);
  for (const linea of SENDERO) for (let s = 0; s < linea.length - 1; s++) {
    const [ax, ay] = linea[s], [bx, by] = linea[s + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    for (let y = Math.max(0, Math.min(ay, by) - 30); y < Math.min(MH, Math.max(ay, by) + 30); y++) for (let x = Math.max(0, Math.min(ax, bx) - 30); x < Math.min(MW, Math.max(ax, bx) + 30); x++) {
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)), d = Math.hypot(x - ax - t * dx, y - ay - t * dy), i = y * MW + x;
      if (d < dist[i]) dist[i] = d;
    }
  }
  const s = g.getImageData(0, 0, MW, MH), q = s.data, T = ["#e07840", "#f08c4c", "#c86438", "#a45230", "#f8a460", "#6a5426"].map(rgb);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const i = y * MW + x;
    if (dist[i] > 27 || !q[i * 4 + 3] || distCosta(x, y) < 2) continue;
    const w = 19 + (ruido(x, y, 8) - .5) * 7, d = dist[i], r = hash(x + 7, y + 3);
    const col = d < w - 4 ? (r < .04 ? T[4] : r > .95 ? T[2] : ruido(x, y, 15) > .55 ? T[1] : T[0]) : d < w - 1 ? T[2] : d < w + 1 ? T[3] : d < w + 3 && r < .6 ? T[5] : null;
    if (col) { q[i * 4] = col[0]; q[i * 4 + 1] = col[1]; q[i * 4 + 2] = col[2]; }
  }
  g.putImageData(s, 0, 0);
  for (let i = 0; i < 500; i++) { const x = Math.round(a() * MW), y = Math.round(a() * MH); if (dist[y * MW + x] < 13) { R(g, "#f4a870", x, y, 3, 1); R(g, "#a85434", x, y + 1, 3, 1); } }

  // 3. plaza de adoquines
  for (let y = 1096, f = 0; y < 1322; y += 9, f++) for (let x = 180 - (f % 2) * 7; x < 392; x += 14) {
    if (hash(x, y) < .07 && (x < 202 || x > 366 || y < 1118 || y > 1300)) continue;
    const col = ["#9a6a8e", "#8c628a", "#a87692", "#845a82"][(hash(x + 1, y) * 4) | 0];
    R(g, "#5c3a5c", x, y, 14, 9); R(g, col, x + 1, y + 1, 12, 7); R(g, "#d4949a", x + 2, y + 1, 10, 1); R(g, "#70486e", x + 2, y + 7, 10, 1);
  }
  // tierra frente a la cabaña y arena del jardín de faroles
  const mancha = (x, y, rx, ry, c1, c2) => { E(g, c2, x, y, rx + 3, ry + 3); E(g, c1, x, y, rx, ry); for (let i = 0; i < rx * ry / 14; i++) { const t = a() * 6.28, d = Math.sqrt(a()); R(g, a() < .5 ? c2 : claro(c1, .25), x + Math.cos(t) * d * rx, y + Math.sin(t) * d * ry, 2, 1); } };
  mancha(150, 1092, 78, 26, "#b07c68", "#8c6450"); mancha(100, 1124, 46, 24, "#b07c68", "#8c6450"); mancha(196, 1150, 26, 40, "#b07c68", "#8c6450");

  // 4. muro de contención y escalera al mirador
  const xi = Math.round(costaIzq(470)) + 4, xd = Math.round(costaDer(470)) - 4;
  for (const [x0, x1] of [[xi, 196], [284, xd]]) {
    empedrado(g, x0, 448, x1 - x0, 46, 17, ["#b0627a", "#a85a74", "#bc6c7c", "#9c5272"], "#ee9c78", "#70386a", "#3e1e44", x0 + 3);
    for (let x = x0; x < x1; x += 18) { const w = Math.min(18, x1 - x); R(g, "#3e1e44", x, 440, w, 11); R(g, "#c87c84", x + 1, 441, w - 2, 9); R(g, "#f8b488", x + 1, 441, w - 2, 3); R(g, "#8c4c70", x + 1, 448, w - 2, 2); }
    R(g, "rgba(52,14,50,.45)", x0, 494, x1 - x0, 4); R(g, "rgba(52,14,50,.22)", x0, 498, x1 - x0, 6);
  }
  R(g, "#3e1e44", 194, 396, 92, 100);
  for (let i = 0; i < 12; i++) { const y = 398 + i * 8; R(g, "#e49884", 209, y, 62, 5); R(g, "#ffc498", 209, y, 62, 2); R(g, "#94506c", 209, y + 5, 62, 3); R(g, "#5c2c54", 209, y + 7, 62, 1); for (let x = 216 + (i % 2) * 11; x < 268; x += 22) R(g, "#b86c78", x, y + 2, 1, 3); }
  for (const x of [194, 269]) {
    for (let y = 398; y < 494; y += 16) { R(g, "#3e1e44", x, y, 17, 16); R(g, "#c07884", x + 1, y + 1, 15, 14); R(g, "#f4ac88", x + 1, y + 1, 15, 3); R(g, "#f4ac88", x + 1, y + 1, 3, 14); R(g, "#864a6c", x + 13, y + 4, 3, 11); }
    for (const y of [390, 482]) { R(g, "#3e1e44", x - 2, y, 21, 16); R(g, "#d0868a", x - 1, y + 1, 19, 13); R(g, "#ffbc90", x - 1, y + 1, 19, 4); R(g, "#864a6c", x - 1, y + 11, 19, 3); }
  }
  const hoja = (x, y, c1, c2) => { P(g, "#3c2a18", [[x - 5, y], [x, y - 4], [x + 5, y], [x, y + 5]]); P(g, c1, [[x - 4, y], [x, y - 3], [x + 4, y], [x, y + 4]]); R(g, c2, x - 2, y - 1, 3, 1); };
  for (const [bx, by, n] of [[194, 414, 9], [286, 420, 9], [60, 452, 7], [132, 450, 5], [352, 450, 7], [420, 454, 5], [184, 446, 6], [296, 446, 6]]) {
    for (let i = 0; i < n * 2; i++) hoja(Math.round(bx + (a() - .5) * 12), Math.round(by + i * 2.6 + a() * 3), a() < .5 ? "#a88c28" : "#7c7424", "#e8c844");
  }
  for (const [x, y] of [[193, 430], [288, 444], [62, 462], [354, 462]]) { for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) E(g, "#fdf4ec", x + dx, y + dy, 2.2); E(g, "#f0a830", x, y, 1.6); }
  for (const x of [202, 278]) for (let i = -3; i <= 3; i++) { L(g, "#3c3418", x, 394, x + i * 4, 380 + Math.abs(i) * 2, 3); L(g, i % 2 ? "#b8a030" : "#8c8428", x, 393, x + i * 4, 381 + Math.abs(i) * 2); }

  // 5. terraza del mirador: losas con piedras
  R(g, "#4a2248", 92, 244, 296, 112);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) empedrado(g, 97 + i * 48, 250 + j * 50, 46, 48, 25, ["#bc6c80", "#ae627c", "#c6767e", "#a45a78"], "#fca47c", "#763c6c", "#582a58", 11 + i * 5 + j * 31);
  R(g, "#f4a484", 92, 350, 296, 2); R(g, "#8c4668", 92, 352, 296, 6); R(g, "#3e1e44", 92, 358, 296, 2);
  for (let x = 100; x < 384; x += 24) R(g, "#3e1e44", x, 352, 1, 6);
  R(g, "rgba(52,14,50,.35)", 94, 360, 126, 5); R(g, "rgba(52,14,50,.35)", 260, 360, 126, 5);

  // 6. laguna
  const lag = (x, y) => Math.hypot((x - 372) / 102, (y - 878) / 66) + (ruido(x, y, 16) - .5) * .34;
  const l = g.getImageData(252, 796, 228, 170), m = l.data, A = ["#c88c74", "#f4bcac", "#7860a0", "#544c94", "#40408a", "#8c84c0"].map(rgb);
  for (let y = 0; y < 170; y++) for (let x = 0; x < 228; x++) {
    const d = lag(x + 252, y + 796); if (d > 1.14) continue;
    const i = (y * 228 + x) * 4, col = d > 1.05 ? A[0] : d > 1 ? A[1] : d > .86 ? A[2] : d > .66 ? A[3] : (hash((x >> 3), y) < .07 && y % 5 === 0) ? A[5] : A[4];
    m[i] = col[0]; m[i + 1] = col[1]; m[i + 2] = col[2]; m[i + 3] = 255;
  }
  g.putImageData(l, 252, 796);
  for (const [x, y, flor] of [[318, 846, 1], [336, 862, 0], [430, 852, 0], [444, 896, 1], [304, 890, 0], [356, 826, 0], [436, 910, 0]]) {
    E(g, "#22301c", x, y, 10, 6); E(g, "#4c7c34", x, y, 9, 5); E(g, "#74a040", x - 2, y - 1, 5, 2.5); P(g, "#40408a", [[x, y], [x + 10, y - 2], [x + 8, y + 3]]);
    if (flor) { for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [-2, -3], [3, -3]]) E(g, "#f08cb0", x + dx - 1, y + dy - 2, 2.6, 2); E(g, "#ffd860", x - 1, y - 3, 2); }
  }

  // 7. muro y escalones del jardín de faroles
  for (let x = 200; x < 472; x++) {
    if (x >= 316 && x < 380) continue;
    const y = 634 + Math.round(3 * Math.sin(x / 11));
    if (distCosta(x, y + 20) < 6) continue;
    const t = Math.floor((x + 3) / 13), j = (x + 3) % 13;
    R(g, "#3e1e48", x, y - 1, 1, 37); R(g, j === 0 ? "#4c2858" : ["#8e5886", "#865282", "#985e8a"][t % 3], x, y + 5, 1, 29); if (j === 1 || j === 2) R(g, "#c48498", x, y + 6, 1, 27);
    for (const [jy, des] of [[14, 0], [24, 6]]) { if ((x + des) % 26 < 24) R(g, "#4c2858", x, y + jy, 1, 2); R(g, "#b4789a", x, y + jy + 2, 1, 1); }
    R(g, "#e0a098", x, y, 1, 3); R(g, "#b87c90", x, y + 3, 1, 3); R(g, "rgba(52,14,50,.35)", x, y + 36, 1, 5);
  }
  R(g, "#3e1e48", 316, 630, 64, 52);
  for (let i = 0; i < 6; i++) { const y = 631 + i * 8; R(g, "#bc80a0", 324, y, 48, 5); R(g, "#ecaca4", 324, y, 48, 2); R(g, "#70406c", 324, y + 5, 48, 3); }
  for (const x of [317, 373]) { for (let y = 631; y < 678; y += 12) { R(g, "#c08c9c", x, y, 6, 10); R(g, "#ecb4a4", x, y, 6, 3); } for (let i = 0; i < 12; i++) hoja(x + 3, 638 + i * 3, i % 2 ? "#5c6c2c" : "#46582c", "#94a444"); for (const y of [644, 664]) { E(g, "#fdf4ec", x + 3, y, 3); E(g, "#f0a830", x + 3, y, 1.4); } }

  // 8. muelle
  R(g, "rgba(30,10,40,.35)", 160, 1610, 60, 86);
  R(g, "#3c1808", 162, 1598, 55, 98);
  for (let y = 1600; y < 1694; y += 10) { R(g, "#b4622e", 164, y, 51, 8); R(g, "#e8924a", 164, y, 51, 2); R(g, "#783818", 164, y + 6, 51, 2); for (const x of [169, 209]) { R(g, "#3c1808", x, y + 3, 2, 2); } R(g, "#8c4820", 178 + (y % 30), y + 4, 12, 1); }
  R(g, "#6c3014", 164, 1598, 3, 98); R(g, "#6c3014", 212, 1598, 3, 98);
  for (const [x, y, r] of [[196, 1622, 5], [204, 1630, 3.5], [188, 1632, 3]]) { E(g, "#4c2c4c", x, y, r + 1, r); E(g, "#b49cb4", x, y - 1, r, r - 1); E(g, "#e0ccd4", x - 1, y - 2, r * .5, r * .35); }
  // conchitas y piedritas en la arena
  for (let i = 0; i < 90; i++) { const x = 40 + a() * 400, y = 1485 + a() * 130; if (distCosta(x, y) > 6 && (x < 155 || x > 225)) { const t = a(); R(g, t < .5 ? "#a06c70" : "#f4c4b0", x, y, t < .2 ? 4 : 2, t < .2 ? 3 : 2); R(g, "#8c5860", x, y + 2, 3, 1); } }
  // huerto detrás de la cerca
  R(g, "#7c4a3c", 100, 874, 124, 46);
  for (let y = 882; y < 918; y += 13) { R(g, "#5c3028", 102, y + 5, 120, 3); for (let x = 108; x < 220; x += 14) { L(g, "#c89050", x, y - 7, x, y + 5); E(g, "#34502a", x, y, 6, 5); E(g, "#5c8434", x - 1, y - 2, 4, 3); for (const [dx, dy] of [[-2, 1], [3, -1]]) if (hash(x + dx, y) > .3) { E(g, "#d83828", x + dx, y + dy, 2.2); R(g, "#ffa070", x + dx - 1, y + dy - 1, 1, 1); } } }
  return c;
}

// ---------- colocación de objetos ----------
function crearMundo() {
  const cosas = [], bloques = [], luces = [];
  const pon = (s, x, y, o = {}) => { const e = { s, x, y, ...o }; cosas.push(e); if (o.bloque) bloques.push(o.bloque); return e; };
  const lampara = (x, y) => { pon(O.farolDoble(), x, y, { bloque: [x - 7, y - 9, 14, 10], sombra: [13, 4] }); for (const dx of [-15, 15]) luces.push({ x: x + dx, y: y - 49, r: 50, i: 1 }, { x: x + dx, y: y - 8, r: 40, i: .8 }); };

  // mirador
  pon(O.balaustrada(288), 240, 258);
  pon(O.poste(86), 100, 262); pon(O.poste(86), 380, 262);
  const banca = pon(O.banca(), 262, 302, { bloque: [222, 286, 82, 16], sombra: [46, 6], id: "banca" });
  pon(O.maceta(), 142, 308, { bloque: [119, 294, 48, 14], sombra: [26, 5] });
  lampara(340, 414);
  pon(O.faro(), 60, 400, { bloque: [0, 330, 118, 78], calidez: .8 });
  pon(O.coral(), 384, 398); pon(O.coral(), 120, 436); pon(O.flores("#f4f0ec", "#ffffff", 4), 152, 432); pon(O.flores("#e87898", "#ffc0d0", 5), 346, 434);
  pon(O.mata(2), 434, 412, { bloque: [420, 402, 28, 10] }); pon(O.espigas(), 134, 384);
  pon(O.flores("#f4f0ec", "#ffffff", 8), 176, 514); pon(O.flores("#f4f0ec", "#ffffff", 9), 306, 516);
  lampara(314, 596);

  // jardín de faroles
  pon(O.faroles(90, 2), 282, 628);
  pon(O.faroles(96, 4), 276, 796, { bloque: [228, 788, 10, 9] }); bloques.push([314, 788, 10, 9]);
  for (const x of [265, 300]) luces.push({ x: x + 0, y: 596, r: 30, i: .9 });
  for (let i = 0; i < 4; i++) luces.push({ x: 244 + i * 21, y: 758, r: 28, i: .8 });
  pon(O.espigas(), 214, 568); pon(O.coral(), 214, 700); pon(O.estaca(), 402, 606, { bloque: [396, 598, 12, 8] });
  pon(O.flores("#d83848", "#ff8088", 11), 424, 556); pon(O.flores("#5c78d8", "#a0b8ff", 12), 440, 566); pon(O.flores("#d83848", "#ff8088", 13), 232, 768); pon(O.flores("#5c78d8", "#a0b8ff", 14), 420, 742);

  // laguna
  pon(O.muellecito(), 388, 938, { plano: true });
  pon(O.botas(), 298, 958); pon(O.floresAzules(), 314, 990); pon(O.piedra(36, 3), 272, 958, { bloque: [256, 946, 32, 12] });
  pon(O.estaca(), 440, 1012, { bloque: [434, 1004, 12, 8] }); pon(O.espigas(), 270, 846); pon(O.espigas(), 462, 940);

  // huerto
  pon(O.cerca(130), 162, 928, { bloque: [97, 874, 130, 54] });
  pon(O.cabana(), 170, 1072, { bloque: [114, 1030, 114, 44], calidez: .35 });
  pon(O.gallinero(), 132, 1228, { bloque: [90, 1186, 84, 40], sombra: [48, 7] });
  pon(O.cubeta(), 192, 1184, { bloque: [183, 1176, 18, 8] }); pon(O.barril(), 214, 1164, { bloque: [200, 1154, 28, 10], sombra: [15, 4] }); pon(O.paca(), 66, 1208, { bloque: [50, 1198, 34, 10] });

  // plaza
  pon(O.campana(), 296, 1152, { bloque: [270, 1140, 52, 12], sombra: [30, 5] });
  pon(O.toldo(), 374, 1134, { bloque: [353, 1122, 44, 12] });
  pon(O.casa(), 176, 1358, { bloque: [146, 1320, 62, 40], calidez: .5 });
  pon(O.arco(), 318, 1352, { bloque: [274, 1334, 24, 18] }); bloques.push([338, 1334, 24, 18]);
  pon(O.jardinera(), 238, 1346, { bloque: [204, 1332, 68, 14] });
  pon(O.arbusto(), 196, 1394, { bloque: [156, 1374, 80, 20] });
  luces.push({ x: 160, y: 1290, r: 40, i: 1 }, { x: 200, y: 1330, r: 34, i: 1 }, { x: 318, y: 1330, r: 40, i: .7 });

  // muelle
  pon(O.cobertizoPesca(), 316, 1558, { bloque: [272, 1518, 94, 42], calidez: .6 });
  pon(O.barrilFarol(), 146, 1568, { bloque: [128, 1554, 36, 16], sombra: [19, 5] }); luces.push({ x: 141, y: 1540, r: 46, i: 1 });
  pon(O.salvavidas(), 252, 1612, { bloque: [232, 1598, 40, 16], sombra: [24, 5] });
  pon(O.cangrejo(), 324, 1622); pon(O.concha(), 296, 1608);
  for (const [x, y] of [[162, 1650], [217, 1650], [162, 1698], [217, 1698]]) pon(O.posteMuelle(32), x, y);
  pon(O.piedra(34, 2), 96, 1604, { bloque: [80, 1594, 32, 10] }); pon(O.piedra(24, 4), 390, 1586, { bloque: [378, 1578, 24, 8] });
  pon(O.piedra(20, 6), 118, 1612);

  // árboles y matas
  const arboles = [[44, 560], [96, 604], [146, 552], [420, 556], [446, 660], [42, 700], [76, 800], [134, 762], [168, 848], [62, 896], [444, 776], [446, 1052], [398, 1096], [440, 1178], [424, 1286], [58, 1284], [100, 1346], [46, 1426], [92, 1452], [412, 1420], [442, 1466], [398, 1034], [86, 660], [424, 700], [120, 520], [398, 516]];
  arboles.forEach(([x, y], i) => pon(O.arbol(1 + i % 4), x, y, { bloque: [x - 8, y - 8, 16, 9], sombra: [27, 8] }));
  const matas = [[200, 536], [288, 522], [380, 480 + 36], [60, 640], [170, 690], [130, 660], [190, 760], [110, 840], [200, 888], [420, 1000], [380, 1176], [72, 1040 + 190], [400, 1350], [120, 1420], [190, 1470], [356, 1446], [70, 1500], [430, 1520], [450, 620], [60, 950]];
  matas.forEach(([x, y], i) => pon(i % 3 === 0 ? O.espigas() : i % 3 === 1 ? O.mata(i) : O.flores(["#f0a0b8", "#f4f0ec", "#ffd060", "#8c9ce8"][i % 4], "#ffffff", i + 3), x, y));
  return { cosas, bloques, luces, banca };
}

// sombra suave bajo cada objeto, pintada en el suelo
function pintarSombras(suelo, cosas) {
  const g = suelo.getContext("2d");
  for (const c of cosas) if (c.sombra) E(g, "rgba(50,10,52,.3)", c.x + 5, c.y - 1, c.sombra[0], c.sombra[1]);
}

// ---------- por dónde se puede caminar ----------
function crearColisiones(bloques) {
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    let ok = distCosta(x, y) > 5;
    if (y >= 1590 && x >= 169 && x <= 209 && y < 1690) ok = true;
    if (x >= 102 && x <= 378 && y >= 268 && y <= 352) ok = true;
    else if (y < 362) ok = false;
    if (y >= 352 && y <= 362) ok = x > 214 && x < 266 ? true : x > 120 && x < 378 && ok;
    if (y >= 362 && y < 440) ok = ok && x > 34 && x < 446;
    if (y >= 436 && y < 500) ok = x > 213 && x < 267;
    if (y >= 796 && y < 946 && x > 252 && Math.hypot((x - 372) / 102, (y - 878) / 66) < 1.12) ok = false;
    if (y >= 630 && y < 670 && x >= 196 && !(x > 327 && x < 369) && x < 470) ok = false;
    libreMapa[y * MW + x] = ok ? 1 : 0;
  }
  for (const [bx, by, w, h] of bloques) for (let y = Math.max(0, by); y < Math.min(MH, by + h); y++) for (let x = Math.max(0, bx); x < Math.min(MW, bx + w); x++) libreMapa[y * MW + x] = 0;
}
