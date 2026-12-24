// Todo el arte del juego se dibuja aquí con código (no usa imágenes).
const MW = 480, MH = 820;
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
function azar(semilla) { return () => (semilla = (semilla * 16807) % 2147483647) / 2147483647; }
function lienzo(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

function disco(g, c, cx, cy, r, aplasta = 1) {
  const ry = Math.round(r * aplasta);
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(r * Math.sqrt(1 - (y * y) / (ry * ry + 1)));
    R(g, c, cx - w, cy + y, w * 2, 1);
  }
}

function piedras(g, x, y, w, h, base, luz, sombra, semilla) {
  const r = azar(semilla);
  R(g, sombra, x, y, w, h);
  for (let j = 0, fila = 0; j < h; j += 10, fila++) {
    let i = fila % 2 ? -7 : 0;
    while (i < w) {
      const an = 11 + Math.floor(r() * 9), x0 = Math.max(0, i), x1 = Math.min(w, i + an), al = Math.min(9, h - j);
      if (x1 - x0 > 2 && al > 2) {
        R(g, base, x + x0 + 1, y + j + 1, x1 - x0 - 1, al - 1);
        R(g, luz, x + x0 + 2, y + j + 1, x1 - x0 - 3, 1);
      }
      i += an;
    }
  }
}

function arbol(g, x, y) {
  disco(g, "rgba(20,20,40,.3)", x + 5, y + 2, 13, .4);
  R(g, "#5a3220", x - 3, y - 12, 6, 14);
  disco(g, "#1f4a38", x, y - 22, 15, .85);
  disco(g, "#2f6a44", x - 3, y - 25, 11, .85);
  disco(g, "#4d8a4a", x - 5, y - 28, 6, .8);
}

function flores(g, x, y, color) {
  [[0, 0], [7, 2], [3, -4], [11, -2]].forEach(([a, b]) => {
    R(g, "#2f6a44", x + a, y + b + 2, 1, 3);
    R(g, color, x + a - 1, y + b, 3, 3);
    R(g, "#ffe9a0", x + a, y + b + 1, 1, 1);
  });
}

function casa(g, x, y, w, pared, techo, techo2) {
  disco(g, "rgba(20,10,30,.3)", x + w / 2 + 6, y + 2, w / 2 + 4, .2);
  R(g, "#3b1c14", x - 1, y - 33, w + 2, 34);
  R(g, pared, x, y - 32, w, 32);
  for (let i = 6; i < w; i += 7) R(g, "rgba(0,0,0,.13)", x + i, y - 32, 1, 32);
  for (let f = 0; f < 22; f += 2) {
    const m = Math.max(0, 14 - f);
    R(g, f % 4 ? techo : techo2, x - 6 + m, y - 54 + f, w + 12 - m * 2, 2);
  }
  R(g, "#3b1c14", x - 6, y - 32, w + 12, 2);
  R(g, "#3b1c14", x + 7, y - 19, 13, 19); R(g, "#8a4a26", x + 8, y - 18, 11, 18); R(g, "#ffd25a", x + 16, y - 9, 2, 2);
  R(g, "#3b1c14", x + w - 20, y - 22, 13, 12); R(g, "#ffd66b", x + w - 19, y - 21, 11, 10);
  R(g, "#8a4a26", x + w - 14, y - 21, 1, 10); R(g, "#8a4a26", x + w - 19, y - 16, 11, 1);
}

function poste(g, x, y) {
  disco(g, "rgba(20,10,30,.3)", x + 3, y + 1, 6, .4);
  R(g, "#2a1c2c", x - 1, y - 24, 3, 25); R(g, "#2a1c2c", x - 3, y - 1, 7, 3);
  R(g, "#2a1c2c", x - 4, y - 33, 9, 10); R(g, "#ffd25a", x - 2, y - 31, 5, 6); R(g, "#fff3b0", x - 1, y - 30, 2, 3);
}

function banca(g, x, y) {
  R(g, "#4a2414", x - 22, y - 18, 44, 14);
  for (let i = 0; i < 3; i++) R(g, "#b8652c", x - 21, y - 17 + i * 4, 42, 3);
  R(g, "#4a2414", x - 23, y - 4, 46, 6); R(g, "#d98036", x - 22, y - 3, 44, 3);
  R(g, "#4a2414", x - 19, y + 2, 4, 6); R(g, "#4a2414", x + 15, y + 2, 4, 6);
}

function faro(g, x, y) {
  disco(g, "rgba(20,10,30,.35)", x + 8, y + 2, 30, .3);
  for (let i = 0; i < 84; i++) {
    const w = Math.round(22 - i * .09), banda = Math.floor(i / 14) % 2;
    R(g, "#3b1424", x - w - 1, y - i, w * 2 + 2, 1);
    R(g, banda ? "#efe3da" : "#b8323c", x - w, y - i, w * 2, 1);
    R(g, "rgba(40,0,50,.25)", x + w / 3, y - i, w - w / 3, 1);
  }
  R(g, "#3b1c14", x - 9, y - 20, 18, 21); R(g, "#8a4a26", x - 8, y - 18, 16, 18);
  R(g, "#ffd66b", x - 4, y - 46, 8, 10); R(g, "#ffd66b", x - 3, y - 68, 6, 8);
  R(g, "#2a1c2c", x - 19, y - 88, 38, 5);
  R(g, "#2a1c2c", x - 12, y - 104, 24, 16); R(g, "#6d6a80", x - 9, y - 102, 18, 14);
  for (let i = 0; i < 12; i++) R(g, i % 3 ? "#8e2a38" : "#b8323c", x - 16 + i, y - 105 - i, 32 - i * 2, 1);
  R(g, "#2a1c2c", x - 1, y - 123, 2, 7);
}

// ---------- Personajes ----------
// (x, y) es el punto entre los pies.
function persona(g, x, y, o, dir = "abajo", paso = 0) {
  x |= 0; y |= 0;
  const piel = o.piel || "#f0b48a", pelo = o.pelo, ol = "#2a1210";
  disco(g, "rgba(20,10,30,.35)", x, y, 8, .35);
  const a = paso === 1 ? 2 : 0, b = paso === 2 ? 2 : 0;
  R(g, ol, x - 5, y - 7 - a, 4, 8); R(g, ol, x + 1, y - 7 - b, 4, 8);
  R(g, "#7a4326", x - 4, y - 3 - a, 2, 3); R(g, "#7a4326", x + 2, y - 3 - b, 2, 3);
  R(g, ol, x - 7, y - 16, 14, 11); R(g, o.ropa, x - 6, y - 15, 12, 9);
  if (o.largo) { R(g, ol, x - 7, y - 9, 14, 4); R(g, o.ropa, x - 6, y - 9, 12, 3); }
  R(g, "#9c3b30", x - 6, y - 10, 12, 2);
  R(g, "#f4e6cf", x - 7, y - 15, 2, 4); R(g, "#f4e6cf", x + 5, y - 15, 2, 4);
  R(g, piel, x - 7, y - 11 + a / 2, 2, 3); R(g, piel, x + 5, y - 11 + b / 2, 2, 3);
  R(g, ol, x - 8, y - 29, 16, 15);
  if (dir === "arriba") {
    R(g, pelo, x - 7, y - 30, 14, 15);
    if (o.largo) { R(g, ol, x - 9, y - 26, 18, 17); R(g, pelo, x - 8, y - 27, 16, 17); }
  } else {
    R(g, piel, x - 7, y - 27, 14, 12);
    R(g, pelo, x - 8, y - 30, 16, 6); R(g, pelo, x - 6, y - 31, 12, 1);
    R(g, pelo, x - 8, y - 25, 2, o.largo ? 16 : 6); R(g, pelo, x + 6, y - 25, 2, o.largo ? 16 : 6);
    if (o.largo) { R(g, pelo, x - 10, y - 20, 3, 10); R(g, pelo, x + 7, y - 20, 3, 10); }
    R(g, pelo, x - 6, y - 25, 4, 2);
    const d = dir === "izq" ? -2 : dir === "der" ? 2 : 0;
    R(g, ol, x - 4 + d, y - 22, 2, 3); R(g, ol, x + 2 + d, y - 22, 2, 3);
    R(g, "#e8807a", x - 6 + d, y - 19, 2, 1); R(g, "#e8807a", x + 4 + d, y - 19, 2, 1);
    R(g, "#8c3030", x - 1 + d, y - 18, 3, 1);
  }
  R(g, "rgba(255,210,170,.22)", x - 5, y - 29, 5, 2);
  if (o.cana) { R(g, "#eeeae4", x - 7, y - 29, 14, 4); R(g, "#eeeae4", x - 8, y - 25, 2, 5); R(g, "#eeeae4", x + 6, y - 25, 2, 5); }
  if (o.sombrero) { R(g, ol, x - 11, y - 29, 22, 4); R(g, o.sombrero, x - 10, y - 28, 20, 2); R(g, o.sombrero, x - 6, y - 33, 12, 5); R(g, "#b8323c", x - 6, y - 30, 12, 1); }
  if (o.delantal && dir !== "arriba") R(g, "#fdf3dc", x - 4, y - 13, 8, 8);
  if (o.farol) { R(g, ol, x + 7, y - 14, 7, 9); R(g, "#ffd25a", x + 9, y - 12, 3, 5); }
}

function corazon(g, x, y, s = 1, color = "#e8283c") {
  const f = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
  f.forEach((fila, j) => [...fila].forEach((p, i) => p === "#" && R(g, color, x + (i - 3) * s, y + j * s, s, s)));
  R(g, "#ffb0b8", x - 2 * s, y + s, s, s);
}

// ---------- El mapa (se dibuja una sola vez) ----------
function pintarMapa() {
  const c = lienzo(MW, MH), g = c.getContext("2d"), r = azar(77);

  // orilla, arena y pasto
  const isla = (col, m) => {
    g.fillStyle = col; g.beginPath(); g.roundRect(28 - m, 268 - m, 424 + m * 2, 500 + m * 2, 70 + m); g.fill();
  };
  isla("#6f86c4", 13); isla("#e3a87c", 7); isla("#5d6b34", 0);
  for (let i = 0; i < 2600; i++) {
    const x = 36 + r() * 408, y = 276 + r() * 482;
    R(g, r() < .5 ? "#6d7c3a" : "#4f5e30", x, y, 2, 1);
  }

  // caminos
  const camino = [[240, 290], [240, 700], [378, 708], [378, 748], [240, 700], [125, 620], [240, 560], [372, 535], [240, 460], [125, 455], [240, 380], [355, 362], [240, 330], [105, 372]];
  const trazo = (col, w) => {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath();
    camino.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  };
  trazo("#a9603f", 26); trazo("#d98a58", 21);
  for (let i = 0; i < camino.length - 1; i++) {
    const [ax, ay] = camino[i], [bx, by] = camino[i + 1];
    for (let k = 0; k < 40; k++) { const t = r(); R(g, r() < .5 ? "#eaa06a" : "#bd7049", ax + (bx - ax) * t + r() * 16 - 8, ay + (by - ay) * t + r() * 16 - 8, 2, 2); }
  }

  // muelle
  R(g, "#4a2414", 354, 736, 48, 66);
  for (let y = 737; y < 800; y += 7) { R(g, "#a5592a", 356, y, 44, 5); R(g, "#c87438", 356, y, 44, 1); }
  [[352, 760], [398, 760], [352, 796], [398, 796]].forEach(([x, y]) => { R(g, "#4a2414", x, y, 6, 12); R(g, "#d98036", x + 1, y, 4, 3); });

  // plaza empedrada
  piedras(g, 62, 582, 118, 70, "#8a7aa8", "#a898c4", "#54486e", 5);
  casa(g, 56, 580, 52, "#c9a27e", "#b0503a", "#8c3a30");
  casa(g, 130, 578, 46, "#8f7ba0", "#3f6a9a", "#335580");

  // huerto
  casa(g, 398, 500, 46, "#6b7a4a", "#a04a3c", "#7e362e");
  R(g, "#5a3220", 332, 556, 100, 42);
  for (let y = 560; y < 596; y += 10) for (let x = 337; x < 428; x += 11) {
    R(g, "#3f7a3c", x, y, 6, 5); R(g, r() < .5 ? "#e8553c" : "#f0a040", x + 2, y + 1, 3, 3);
  }

  // laguna
  disco(g, "#8a8ab0", 82, 470, 43, .62); disco(g, "#2c4a80", 82, 470, 39, .62); disco(g, "#3a5f98", 76, 466, 27, .55);
  [[64, 462], [96, 478], [86, 455]].forEach(([x, y]) => { disco(g, "#3f7a3c", x, y, 5, .55); R(g, "#f4a0c0", x - 1, y - 2, 3, 2); });

  // jardín de faroles
  [[318, 318], [408, 318], [318, 400], [408, 400]].forEach(([x, y]) => flores(g, x, y, "#d86a9a"));

  // mirador, muro y escalera
  R(g, "#3a2440", 134, 158, 212, 104);
  piedras(g, 138, 166, 204, 82, "#a8708e", "#d898a0", "#6a4464", 11);
  piedras(g, 138, 248, 204, 14, "#8c5a78", "#bc8490", "#553652", 19);
  R(g, "#3a2440", 220, 244, 40, 52);
  for (let y = 246; y < 294; y += 6) { R(g, "#d89a98", 224, y, 32, 3); R(g, "#96647c", 224, y + 3, 32, 3); }
  [216, 258].forEach(x => { R(g, "#3a2440", x, 244, 7, 50); R(g, "#c88890", x + 1, 245, 5, 48); });
  R(g, "#e0a8a8", 136, 146, 208, 5); R(g, "#6a4464", 136, 151, 208, 2);
  for (let x = 140; x < 342; x += 11) { R(g, "#6a4464", x, 153, 6, 13); R(g, "#dca0a4", x + 1, 153, 3, 12); }
  R(g, "#e0a8a8", 136, 165, 208, 4);
  banca(g, 240, 190);
  [[158, 186], [322, 186]].forEach(([x, y]) => {
    R(g, "#d8c0c8", x - 9, y, 18, 8); R(g, "#d8c0c8", x - 5, y + 8, 10, 6);
    [[-6, -3, "#6a86d8"], [3, -5, "#a8c0f8"], [0, 0, "#dce4ff"], [-2, -8, "#8aa0e8"], [7, -1, "#6a86d8"]].forEach(([a, b, col]) => disco(g, col, x + a, y + b, 5));
  });

  // decoración
  [[46, 300], [62, 322], [430, 300], [442, 440], [436, 660], [40, 520], [44, 690], [82, 724], [130, 740], [300, 742], [200, 300], [285, 298], [180, 500], [300, 450], [305, 630], [180, 690], [425, 710], [46, 412], [300, 520], [190, 410]].forEach(([x, y]) => arbol(g, x, y));
  for (let i = 0; i < 70; i++) flores(g, 44 + r() * 380, 300 + r() * 450, ["#f4a0c0", "#f8f0e0", "#8aa0e8", "#ffd25a"][i % 4]);
  faro(g, 100, 352);
  return c;
}
