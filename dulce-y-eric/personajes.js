// Personajes. Cada uno se arma por capas en un lienzo de 48x74 (pies en x=24, y=70).
"use strict";
const TINTA = "#2a0f12";
function pieza(g, color, pts, borde = TINTA) {
  if (borde) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P(g, borde, pts.map(([x, y]) => [x + dx, y + dy]));
  P(g, color, pts);
}
function bola(g, color, x, y, rx, ry = rx, borde = TINTA) { if (borde) E(g, borde, x, y, rx + 1, ry + 1); E(g, color, x, y, rx, ry); }

function figura(o, dir = "abajo", paso = 0, opc = {}) {
  if (dir === "izq") {
    const a = figura(o, "der", paso, opc), c = lienzo(48, 74), g = c.getContext("2d");
    g.translate(48, 0); g.scale(-1, 1); g.drawImage(a, 0, 0);
    return c;
  }
  const cv = lienzo(48, 74), g = cv.getContext("2d"), X = 24, bob = paso ? 1 : 0, lado = dir === "der", atras = dir === "arriba";
  const M = pts => pts.map(([x, y]) => [X + x, y + bob]);       // puntos relativos al centro
  const Mf = pts => pts.map(([x, y]) => [X + x, y]);            // sin rebote (piernas)
  const r = (c, x, y, w, h) => R(g, c, X + x, y + bob, w, h);
  const esp = pts => pts.map(([x, y]) => [-x, y]);
  const piel = o.piel || "#f4b48c", pielS = sombra(piel, .22), pelo = o.pelo || "#5a2e1c", peloO = sombra(pelo, .55), peloL = claro(pelo, .25);
  const ropa = o.ropa || "#4f6b3a", ropaS = sombra(ropa, .28), ropaL = claro(ropa, .22);
  const camisa = o.camisa || "#f8ecd4", camisaS = sombra(camisa, .16), botas = o.botas || "#8c4a24";
  const inferior = o.inferior || "overol", largo = !!o.largo && !o.panuelo, melena = o.corte === "hombros", corta = !!(o.playera || o.flores), hombre = o.corte === "caballero";

  // ---- melena larga por detrás
  if (largo && !atras) {
    const mel = lado ? [[2, 8], [-9, 10], [-14, 18], [-13, 26], [-17, 33], [-15, 40], [-17, 46], [-11, 51], [-6, 48], [-2, 50], [1, 40], [3, 24]]
      : [[0, 8], [-12, 13], [-15, 22], [-14, 28], [-17, 35], [-15, 41], [-17, 46], [-12, 51], [-7, 49], [-3, 52], [3, 50], [8, 52], [13, 49], [17, 45], [15, 40], [17, 33], [14, 27], [15, 21], [12, 13]];
    pieza(g, sombra(pelo, .2), M(mel));
    for (const s of lado ? [-12, -8] : [-13, -10, 10, 13]) for (let y = 24; y < 48; y += 2) r(y % 8 < 4 ? pelo : peloO, s + Math.round(Math.sin(y / 3.2 + s) * 2), y, 2, 2);
  }

  if (melena && !atras) pieza(g, sombra(pelo, .2), M(lado ? [[2, 7], [-9, 9], [-13, 17], [-14, 30], [-15, 34], [-9, 34], [-3, 33], [1, 26]] : [[0, 6], [-12, 12], [-13, 22], [-14, 30], [-16, 34], [-9, 34], [9, 34], [16, 34], [14, 30], [13, 22], [12, 12]]));

  // ---- piernas y botas
  const pierna = (lx, alza, ancho) => {
    const y0 = 50, y1 = 63 - alza;
    if (inferior === "overol" || inferior === "pantalon") {
      pieza(g, ropa, Mf([[lx, y0], [lx + ancho, y0], [lx + ancho, y1], [lx, y1]]));
      R(g, ropaS, X + lx + ancho - 2, y0, 2, y1 - y0); R(g, ropaS, X + lx, y1 - 2, ancho, 1);
    } else {
      pieza(g, piel, Mf([[lx + 1, 55], [lx + ancho - 1, 55], [lx + ancho - 1, y1], [lx + 1, y1]]));
      if (inferior === "short") { pieza(g, ropa, Mf([[lx, 49], [lx + ancho, 49], [lx + ancho, 57], [lx, 57]])); R(g, ropaS, X + lx, 55, ancho, 2); }
    }
    pieza(g, botas, Mf([[lx, 62 - alza], [lx + ancho - 1, 62 - alza], [lx + ancho, 66 - alza], [lx + ancho, 70 - alza], [lx - 1, 70 - alza], [lx - 1, 66 - alza], [lx, 64 - alza]]));
    R(g, claro(botas, .35), X + lx + 1, 63 - alza, ancho - 3, 1); R(g, sombra(botas, .55), X + lx - 1, 69 - alza, ancho + 1, 1);
    R(g, sombra(botas, .3), X + lx, 66 - alza, ancho - 1, 1);
  };
  if (lado) {
    const d = paso === 1 ? 4 : paso === 2 ? -4 : 0;
    pierna(-4 - d, paso ? 1 : 0, 7); pierna(-2 + d, 0, 7);
  } else {
    pierna(-8, paso === 1 ? 3 : 0, 7); pierna(1, paso === 2 ? 3 : 0, 7);
  }

  // ---- brazo de atrás (vista lateral)
  const an = lado ? 7 : 10;
  // ---- torso
  if (hombre) pieza(g, camisa, M(lado ? [[-1, 32], [4, 32], [6, 35], [6, 50], [-3, 50], [-4, 42], [-3, 35]] : [[-4, 32], [4, 32], [8, 34], [10, 36], [9, 50], [-9, 50], [-10, 36], [-8, 34]]));
  else pieza(g, camisa, M([[-an + 3, 32], [an - 3, 32], [an, 35], [an - 1, 44], [an - 2, 50], [-an + 2, 50], [-an + 1, 44], [-an, 35]]));
  r(camisaS, hombre && lado ? 4 : an - 3, 36, 2, 12);
  if (o.rayas) for (const y of [35, 39, 43, 47]) r(o.rayas, -an + 1, y, an * 2 - 2, 2);
  if (o.sueter) { for (let x = -an + 2; x < an - 2; x += 3) { r("#e8ecf8", x, 42, 1, 1); r("#e8ecf8", x + 1, 43, 1, 1); r("#e8ecf8", x, 44, 1, 1); } r("#e8ecf8", -an + 2, 39, an * 2 - 4, 1); }
  if (o.flores) for (const [x, y] of [[-7, 36], [4, 38], [-3, 42], [5, 44], [-7, 47], [1, 48], [-1, 37]]) { r(o.flores, x, y, 2, 2); r(claro(o.flores, .5), x, y, 1, 1); }
  if (o.playera && !atras) { r(pielS, lado ? -1 : -3, 32, 6, 1); r(pielS, lado ? 0 : -2, 33, 4, 1); }
  if (!atras && !o.sueter && !o.playera) {
    pieza(g, pielS, M(lado ? [[0, 32], [5, 32], [3, 36]] : [[-3, 32], [3, 32], [0, 36]]), null);
    r("#fffaf0", lado ? -1 : -4, 33, 2, 2); r("#fffaf0", lado ? 4 : 2, 33, 2, 2);
  }
  if (o.cuello) {
    r(mangaTono(camisa), lado ? -3 : -9, 48, lado ? 9 : 18, 2);
    if (!atras) { if (lado) { r("#fbfaff", 1, 32, 4, 1); r("#c8c4d8", 2, 33, 3, 1); } else { r("#fbfaff", -4, 32, 3, 2); r("#fbfaff", 1, 32, 3, 2); r("#fbfaff", -3, 34, 2, 1); r("#fbfaff", 1, 34, 2, 1); r(camisaS, -1, 35, 2, 1); r(pielS, -1, 32, 2, 2); } }
    else pieza(g, "#fbfaff", M([[-5, 31], [5, 31], [5, 33], [-5, 33]]), "#8c86a8");
  }
  if (o.mono && !atras) { const d = lado ? 3 : 0, c = "#5f86bc"; r(c, d - 3, 35, 3, 2); r(c, d + 1, 35, 3, 2); r("#e4f0fc", d - 2, 35, 1, 1); r("#e4f0fc", d + 2, 35, 1, 1); r(c, d, 36, 1, 2); r(c, d - 1, 38, 1, 5); r(c, d + 1, 38, 1, 5); }
  if (inferior === "overol") {
    if (atras) { L(g, TINTA, X - 6, 33 + bob, X + 5, 45 + bob, 4); L(g, TINTA, X + 6, 33 + bob, X - 5, 45 + bob, 4); L(g, ropa, X - 6, 33 + bob, X + 5, 45 + bob, 2); L(g, ropa, X + 6, 33 + bob, X - 5, 45 + bob, 2); pieza(g, ropa, M([[-8, 43], [8, 43], [8, 50], [-8, 50]])); }
    else {
      const d = lado ? 2 : 0;
      r(TINTA, -7 + d, 33, 4, 7); r(TINTA, 3 + d, 33, lado ? 3 : 4, 7); r(ropa, -6 + d, 33, 2, 7); r(ropa, 4 + d, 33, lado ? 1 : 2, 7);
      pieza(g, ropa, M([[-6 + d, 38], [6 + d, 38], [7 + d / 2, 49], [-7 + d, 49]]));
      r("#f6c844", -6 + d, 39, 2, 2); r("#f6c844", 4 + d, 39, 2, 2);
      r(ropaS, -3 + d, 41, 7, 5); r(ropaL, -3 + d, 41, 7, 1);
    }
  }
  if (inferior === "vestido" || inferior === "falda") {
    if (inferior === "vestido") {
      if (!atras) { r(TINTA, -6, 33, 4, 7); r(TINTA, 2, 33, 4, 7); r(ropa, -5, 33, 2, 7); r(ropa, 3, 33, 2, 7); pieza(g, ropa, M([[-5, 38], [5, 38], [7, 49], [-7, 49]])); r("#f6c844", -5, 39, 2, 2); r("#f6c844", 3, 39, 2, 2); }
      else { pieza(g, ropa, M([[-7, 41], [7, 41], [8, 49], [-8, 49]])); r(ropa, -6, 33, 2, 9); r(ropa, 4, 33, 2, 9); }
    }
    const v = paso === 1 ? 1 : paso === 2 ? -1 : 0, a = lado ? 9 : 11;
    pieza(g, ropa, M([[-an + 2, 48], [an - 2, 48], [a + v, 60], [-a + v, 60]]));
    for (const x of [-7, -2, 4]) L(g, ropaS, X + x, 51 + bob, X + x + Math.sign(x) * 2 + v, 59 + bob, 1);
    r(ropaL, -a + v + 2, 58, a * 2 - 4, 1);
    if (!atras && inferior === "vestido") { r(ropaS, -7, 52, 6, 5); r(ropaL, -7, 52, 6, 1); }
  }
  if (inferior === "short") pieza(g, ropa, M([[-an + 2, 47], [an - 2, 47], [an - 2, 51], [-an + 2, 51]]));
  if (o.fajin) {
    pieza(g, o.fajin, M([[-an + 2, 47], [an - 2, 47], [an - 2, 50], [-an + 2, 50]]));
    if (atras && o.fem) { pieza(g, o.fajin, M([[0, 48], [-6, 45], [-7, 51]])); pieza(g, o.fajin, M([[0, 48], [6, 45], [7, 51]])); pieza(g, o.fajin, M([[-2, 49], [1, 49], [-3, 57]])); pieza(g, o.fajin, M([[0, 49], [3, 49], [4, 57]])); bola(g, o.fajin, X, 48 + bob, 2); }
    else if (!atras) { const d = lado ? 3 : 2; pieza(g, o.fajin, M([[d, 49], [d + 3, 49], [d + 5, 59], [d + 2, 58]])); pieza(g, o.fajin, M([[d - 2, 49], [d + 1, 49], [d, 55], [d - 3, 54]])); pieza(g, claro(o.fajin, .15), M([[d - 1, 46], [d + 3, 46], [d + 3, 51], [d - 1, 51]])); }
  }
  if (o.tirantes && !atras) { L(g, o.tirantes, X - 6, 33 + bob, X - 5, 48 + bob, 2); L(g, o.tirantes, X + 6, 33 + bob, X + 5, 48 + bob, 2); }
  if (o.delantal && !atras) {
    pieza(g, "#fbf6ec", M([[-6, 40], [6, 40], [9, 59], [-9, 59]]));
    r("#d8cbb4", -8, 57, 16, 1); r("#d89a30", 0, 45, 1, 8); for (let y = 45; y < 51; y += 2) { r("#d89a30", -2, y, 2, 1); r("#d89a30", 1, y, 2, 1); }
  }
  if (o.impermeable) {
    const c = o.impermeable;
    pieza(g, c, M([[-7, 32], [-3, 32], [-2, 55], [-12, 55], [-10, 36]])); pieza(g, c, M([[7, 32], [3, 32], [2, 55], [12, 55], [10, 36]]));
    r("#f8f4ea", -2, 34, 5, 16); r("#3a78c8", -1, 40, 3, 2); r("#3a78c8", 2, 39, 1, 4);
    r(sombra(c, .25), -9, 47, 5, 4); r(sombra(c, .25), 5, 47, 5, 4); r(claro(c, .5), -9, 37, 1, 8);
  }
  if (o.panoleta && !atras) { pieza(g, o.panoleta, M([[-5, 32], [5, 32], [0, 39]])); r(claro(o.panoleta, .2), -2, 33, 4, 1); }

  // ---- brazos
  const manga = o.impermeable || camisa, mangaS = sombra(manga, .18);
  const brazo = (s, dx) => {       // s: -1 izquierda, 1 derecha
    const m = pts => M(s < 0 ? pts : esp(pts));
    const y0 = corta ? 39 : o.cuello ? 45 : 43;
    pieza(g, manga, m(hombre ? [[-10, 35], [-7, 34], [-7, y0], [-12 - dx, y0], [-12, 38]] : [[-11, 34], [-7, 33], [-7, y0], [-12 - dx, y0], [-13, 37]]));
    if (o.mono) { pieza(g, manga, m([[-12, 34], [-7, 32], [-7, 39], [-14, 39], [-14, 36]])); r(claro(manga, .4), s < 0 ? -12 : 10, 34, 2, 1); }
    if (o.flores) r(o.flores, s < 0 ? -11 : 9, 36, 2, 2);
    if (o.rayas) for (const y of [36, 40]) P(g, o.rayas, m([[-12, y], [-7, y], [-7, y + 2], [-12, y + 2]]));
    pieza(g, mangaS, m([[-12 - dx, y0 - 1], [-7 - dx, y0 - 1], [-7 - dx, y0 + (corta ? 1 : 2)], [-12 - dx, y0 + (corta ? 1 : 2)]]));
    pieza(g, piel, m([[-12 - dx, y0 + 2], [-8 - dx, y0 + 2], [-8 - dx, 49], [-12 - dx, 49]]));
    bola(g, piel, X + s * (10 + dx), 50 + bob, 2.2);
    if (o.mono && s < 0) r("#e8b840", -12 - dx, 47, 4, 1);
  };
  if (lado) {
    const d = paso === 1 ? 3 : paso === 2 ? -3 : 0;
    const y0 = corta ? 39 : o.cuello ? 46 : 44;
    pieza(g, manga, M(hombre ? [[-1, 36], [3, 36], [3 + d / 2, y0], [-2 + d / 2, y0]] : [[-3, 34], [3, 34], [3 + d / 2, y0], [-3 + d / 2, y0]]));
    pieza(g, mangaS, M([[-3 + d / 2, y0 - 1], [3 + d / 2, y0 - 1], [3 + d / 2, y0 + 1], [-3 + d / 2, y0 + 1]]));
    pieza(g, piel, M([[-2 + d / 2, y0 + 1], [2 + d / 2, y0 + 1], [2 + d, 49], [-2 + d, 49]])); bola(g, piel, X + d, 50 + bob, 2.2);
  } else {
    const sw = paso === 1 ? 1 : paso === 2 ? -1 : 0;
    for (const s of [-1, 1]) {
      if (opc.sinBrazo === s || (o.farol === (s < 0 ? "izq" : "der") && !atras)) continue;
      brazo(s, s * sw > 0 ? 1 : 0);
    }
  }
  if (o.chal) {
    pieza(g, o.chal, M([[-9, 33], [-3, 32], [-3, 44], [-8, 51], [-13, 41]])); pieza(g, o.chal, M([[9, 33], [3, 32], [3, 44], [8, 51], [13, 41]]));
    r(claro(o.chal, .25), -9, 36, 1, 8); r(claro(o.chal, .25), 8, 36, 1, 8); r("#f6c844", -1, 37, 3, 3);
  }

  // ---- cabeza
  r(pielS, lado ? -1 : -3, 30, 6, 4);
  if (largo || melena) bola(g, pelo, X + (lado ? -2 : 0), 17 + bob, 12.5, 12);
  if (atras) {
    if (hombre) {
      bola(g, piel, X - 10.5, 22 + bob, 2); bola(g, piel, X + 10.5, 22 + bob, 2);
      pieza(g, pelo, M([[-10, 18], [-10, 12], [-8, 8], [-3, 5], [3, 5], [8, 8], [10, 12], [10, 18], [9, 25], [6, 29], [-6, 29], [-9, 25]]));
      for (const [x, y, x2, y2] of [[-6, 10, -7, 17], [-1, 8, -2, 18], [5, 9, 6, 17], [-4, 20, -4, 26], [3, 20, 3, 26]]) L(g, peloO, X + x, y + bob, X + x2, y2 + bob, 1);
      L(g, peloL, X - 4, 8 + bob, X - 5, 13 + bob, 1); L(g, peloL, X + 2, 8 + bob, X + 3, 13 + bob, 1);
    } else if (melena) {
      pieza(g, pelo, M([[0, 5], [-8, 7], [-12, 13], [-13, 22], [-14, 30], [-16, 34], [-9, 35], [0, 34], [9, 35], [16, 34], [14, 30], [13, 22], [12, 13], [8, 7]]));
      for (const x of [-9, -5, 4, 8]) L(g, peloO, X + x, 18 + bob, X + x + Math.sign(x), 32 + bob, 1);
      for (const x of [-7, 6]) L(g, peloL, X + x, 13 + bob, X + x, 27 + bob, 1);
      r(peloL, -6, 9, 12, 1); r(peloO, 0, 5, 1, 12);
    } else if (largo) {
      pieza(g, pelo, M([[0, 5], [-8, 7], [-12, 13], [-12, 22], [-10, 28], [-9, 33], [-11, 38], [-9, 43], [-11, 48], [-7, 46], [-5, 51], [-2, 48], [1, 52], [4, 48], [7, 50], [8, 46], [11, 47], [9, 42], [11, 37], [9, 32], [10, 28], [12, 22], [12, 13], [8, 7]]));
      mechas(g, X, bob, pelo, peloO, peloL);
    } else {
      bola(g, piel, X - 10.5, 23 + bob, 2); bola(g, piel, X + 10.5, 23 + bob, 2);
      bola(g, pelo, X, 18 + bob, 11, 12);
      const rz = o.corto ? [[-5, 13, 4], [4, 13, 4], [0, 19, 5]] : [[-7, 12, 4.5], [0, 9, 5], [7, 12, 4.5], [-9, 18, 3.8], [9, 18, 3.8], [-3, 15, 4.5], [4, 16, 4.5], [-6, 23, 4], [6, 23, 4], [0, 21, 4.5], [0, 27, 3.5]];
      for (const [x, y, q] of rz) rizo(g, X + x, y + bob, q, pelo, peloO, peloL);
    }
  } else {
    const k = lado ? 2 : 0;
    if (!largo && !melena && !hombre) bola(g, pelo, X - k, 17 + bob, 11, 11);
    if (lado) pieza(g, piel, M([[-6, 13], [8, 13], [10, 15], [11, 19], [11, 23], [12, 24], [11, 26], [10, 29], [7, 31], [3, 32], [-1, 31], [-4, 29], [-6, 25], [-7, 18]]));
    else {
      bola(g, piel, X - 10, 23 + bob, 2); bola(g, piel, X + 10, 23 + bob, 2);
      pieza(g, piel, M([[-7, 13], [7, 13], [9, 15], [10, 18], [10, 25], [8, 29], [5, 31], [2, 32], [-2, 32], [-5, 31], [-8, 29], [-10, 25], [-10, 18], [-9, 15]]));
      r(pielS, 8, 17, 2, 9);
    }
    r(pielS, -8 + k, 14, 16, 1);
    // ojos
    const ojo = o.ojos || (o.kawaii ? "#7c4a36" : "#4a2012");
    const unOjo = (x, w, interior) => {
      if (o.kawaii && o.lentes) {   // iris chico y centrado para que se lea dentro del aro
        r("#fffaf2", x, 18, w, 7); const a = w > 4 ? 4 : 2, ix = x + (w - a >> 1);
        r(ojo, ix, 19, a, 5); r("#2a1210", ix + (a > 2 ? 1 : 0), 20, 2, 2); r("#ffffff", ix, 19, a > 2 ? 2 : 1, 1); r("#ffffff", ix, 20, 1, 1);
        return;
      }
      if (hombre) {
        r("#fff8ee", x, 20, w, 4); const a = Math.min(4, w), ix = interior > 0 ? x + w - a : x;
        r(ojo, ix, 20, a, 4); r("#2a1210", ix + 1, 20, Math.max(1, a - 2), 3); r("#ffffff", ix, 20, 1, 1); r(TINTA, x, 19, w, 1);
        return;
      }
      if (o.kawaii) {
        r("#fff8ee", x, 18, w, 7); const a = Math.min(5, w), ix = interior > 0 ? x + w - a : x;
        r(ojo, ix, 18, a, 7); r("#2a1210", ix + 1, 19, a - 2, 4); r(claro(ojo, .3), ix + 1, 23, a - 2, 1);
        r("#ffffff", ix, 19, 2, 2); r("#ffffff", ix + a - 2, 22, 1, 1); r(TINTA, x, 17, w, 1);
        if (o.fem) r(TINTA, interior > 0 ? x - 1 : x + w, 17, 1, 2);
        return;
      }
      r("#fff8ee", x, 19, w, 5);
      const ix = interior > 0 ? x + w - Math.min(4, w) : x;
      r(ojo, ix, 19, Math.min(4, w), 5); r("#1c0806", ix + 1, 20, Math.min(2, w - 1), 3);
      r("#ffffff", ix + (w > 3 ? 1 : 0), 20, w > 3 ? 2 : 1, 1); r(claro(ojo, .35), ix + 1, 23, 2, 1);
      r(TINTA, x, 18, w, 1);
      if (o.fem) r(TINTA, interior > 0 ? x - 1 : x + w, 18, 1, 2);
    };
    if (lado) { unOjo(0, 5, 1); unOjo(7, 3, -1); }
    else { unOjo(-8, 6, 1); unOjo(2, 6, -1); }
    const ceja = o.bigoteBlanco ? "#f4f0e8" : peloO;
    if (lado) { r(ceja, 0, o.fem ? 16 : 15, 5, o.fem ? 1 : 2); r(ceja, 7, o.fem ? 16 : 15, 3, o.fem ? 1 : 2); }
    else if (o.fem) { r(ceja, -7, 16, 5, 1); r(ceja, 2, 16, 5, 1); r(ceja, -8, 17, 1, 1); r(ceja, 7, 17, 1, 1); }
    else { r(ceja, -7, 15, 6, 2); r(ceja, 1, 15, 6, 2); r(piel, -7, 15, 2, 1); r(piel, 5, 15, 2, 1); }
    r(pielS, lado ? 10 : -1, 24, 2, 2);
    if (o.kawaii && !hombre) { r("#f29a88", lado ? 0 : -9, 26, 4, 2); if (!lado) r("#f29a88", 5, 26, 4, 2); }
    if (!hombre) r("#f48c78", lado ? 0 : -9, 25, 3, 1); if (!lado && !hombre) r("#f48c78", 6, 25, 3, 1);
    const bx = lado ? 6 : 0;
    if (o.kawaii) { r("#a8483c", bx - 2, 27, 1, 1); r("#a8483c", bx - 1, 28, 3, 1); r("#a8483c", bx + 2, 27, 1, 1); }
    else if (o.fem) { r("#a82c38", bx - 2, 27, 4, 1); r("#e86470", bx - 1, 28, 2, 1); }
    else { r("#8c2c24", bx - 3, 27, 1, 1); r("#8c2c24", bx - 2, 28, 4, 1); r("#8c2c24", bx + 2, 27, 1, 1); r("#f0d8c8", bx - 1, 27, 2, 1); }
    if (o.bigote) { r(peloO, bx - 4, 26, 3, 1); r(peloO, bx + 1, 26, 3, 1); }
    if (o.pecas) for (const [x, y] of [[-7, 24], [-5, 26], [-8, 26], [6, 24], [5, 26], [8, 26]]) r("#c8704a", x, y, 1, 1);
    if (o.bigoteBlanco) { pieza(g, "#f6f2ea", M([[-7, 26], [-3, 24], [0, 25], [3, 24], [7, 26], [6, 29], [2, 28], [0, 27], [-2, 28], [-6, 29]]), "#8a6a60"); r("#d8d0c8", -4, 27, 3, 1); r("#d8d0c8", 2, 27, 3, 1); }
    if (o.lentes) {
      const m = o.lentes === true ? "#8a8c9c" : o.lentes;
      const aro = (x, w) => { r(m, x + 1, 17, w - 2, 1); r(m, x + 1, 25, w - 2, 1); r(m, x, 18, 1, 7); r(m, x + w - 1, 18, 1, 7); };
      if (lado) { aro(-1, 7); aro(6, 6); r(m, -7, 20, 6, 1); }
      else { aro(-9, 8); aro(1, 8); r(m, -1, 20, 2, 1); r(m, -11, 20, 2, 1); r(m, 9, 20, 2, 1); }
    }
    // pelo de enfrente
    if (hombre) {
      if (lado) {
        pieza(g, pelo, M([[-6, 27], [-8, 23], [-8, 14], [-7, 10], [-4, 7], [2, 5], [8, 5], [11, 8], [10, 12], [6, 11], [1, 13], [-1, 15], [-1, 20], [-3, 21], [-4, 25]]));
        bola(g, piel, X - 4, 23 + bob, 1.6, 2); r(pielS, -4, 23, 1, 1);
        L(g, peloL, X - 4, 8 + bob, X + 3, 6 + bob, 1); L(g, peloL, X + 5, 7 + bob, X + 8, 9 + bob, 1); L(g, peloO, X - 5, 12 + bob, X - 5, 19 + bob, 1); L(g, peloO, X - 1, 9 + bob, X - 3, 14 + bob, 1);
      } else {
        pieza(g, pelo, M([[-10, 19], [-10, 12], [-8, 8], [-4, 5], [2, 4], [7, 6], [10, 9], [10, 19], [9, 14], [6, 12], [2, 13], [-3, 11], [-6, 13], [-8, 14], [-9, 17]]));
        L(g, peloL, X - 4, 7 + bob, X + 2, 6 + bob, 1); L(g, peloL, X + 4, 8 + bob, X + 8, 11 + bob, 1); L(g, peloO, X - 3, 6 + bob, X - 7, 12 + bob, 1); L(g, peloO, X - 1, 9 + bob, X + 5, 11 + bob, 1);
        r(pelo, 1, 13, 2, 3); r(pelo, 0, 15, 2, 1); r(peloO, 3, 13, 1, 2);
      }
    } else if (melena) {
      if (lado) { pieza(g, pelo, M([[-9, 24], [-12, 13], [-8, 7], [0, 5], [8, 8], [11, 14], [9, 15], [4, 11], [-1, 14], [-4, 20], [-4, 31], [-7, 34], [-13, 33]])); L(g, peloL, X - 8, 14 + bob, X - 8, 32 + bob, 1); L(g, peloL, X - 5, 8 + bob, X + 3, 8 + bob, 1); }
      else {
        const cortina = [[0, 5], [-8, 7], [-12, 13], [-13, 22], [-14, 30], [-16, 34], [-10, 34], [-9, 27], [-9, 19], [-7, 14], [-3, 11], [0, 8]];
        pieza(g, pelo, M(cortina)); pieza(g, pelo, M(esp(cortina)));
        if (o.kawaii) { pieza(g, pelo, M([[1, 7], [-9, 10], [-10, 17], [-7, 16], [-3, 14], [1, 9]]), null); pieza(g, pelo, M([[1, 7], [8, 10], [10, 17], [7, 15], [4, 14], [2, 10]]), null); L(g, peloO, X + 1, 7 + bob, X - 5, 15 + bob, 1); L(g, peloO, X + 1, 7 + bob, X + 6, 14 + bob, 1); r("#a8e0f4", -10, 30, 2, 3); r("#ffffff", -10, 30, 1, 1); }
        for (const s of [-1, 1]) { L(g, peloL, X + s * 11, 16 + bob, X + s * 12, 31 + bob, 1); L(g, peloL, X + s * 4, 8 + bob, X + s * 8, 11 + bob, 1); }
      }
    } else if (largo) {
      if (lado) {
        pieza(g, pelo, M([[-10, 24], [-12, 13], [-8, 7], [0, 5], [8, 8], [11, 14], [11, 18], [7, 14], [3, 13], [-1, 16], [-4, 22], [-6, 30], [-8, 38], [-13, 36], [-10, 30]]));
        L(g, peloL, X - 7, 9 + bob, X + 2, 8 + bob, 2); L(g, peloL, X - 9, 16 + bob, X - 7, 30 + bob, 1);
      } else {
        pieza(g, pelo, M([[-10, 21], [-12, 13], [-8, 7], [0, 5], [8, 7], [12, 13], [10, 20], [8, 15], [3, 12], [0, 13], [-4, 16], [-7, 18], [-8, 22]]));
        const mechon = [[-10, 12], [-13, 18], [-12, 24], [-15, 30], [-13, 36], [-15, 42], [-11, 46], [-8, 43], [-10, 37], [-8, 31], [-9, 25], [-8, 18], [-7, 14]];
        pieza(g, pelo, M(mechon)); pieza(g, pelo, M(esp(mechon)));
        L(g, peloL, X - 7, 9 + bob, X - 1, 7 + bob, 2); L(g, peloL, X + 3, 8 + bob, X + 8, 11 + bob, 2);
        for (const s of [-1, 1]) for (let y = 17; y < 43; y++) r(y % 12 < 7 ? peloL : peloO, s * 11 + Math.round(Math.sin(y / 3) * 2) - 1, y, 1, 1);
        r(peloO, 2, 7, 1, 5);
      }
    } else if (!o.panuelo) {
      const rz = o.corto ? (lado ? [[-7, 13, 3.5], [-2, 11, 4], [4, 11, 3.6], [-9, 18, 2.6]] : [[-6, 12, 3.8], [0, 10, 4.2], [6, 12, 3.8], [-9, 16, 2.2], [9, 16, 2.2]])
        : lado ? [[-7, 12, 4], [-2, 8, 4.5], [4, 8, 4.2], [8, 11, 3.4], [-9, 16, 3.8], [-8, 21, 3], [-5, 13, 3.5], [1, 11, 4.2], [6, 13, 2.4]]
          : [[-8, 12, 4], [8, 11, 4.2], [-3, 8, 4.6], [3, 7.5, 4.6], [-10.5, 16, 3.2], [10.5, 15, 3.2], [0, 10, 4.6], [-6, 13, 3.2], [5.5, 12, 3.4], [-10.5, 20, 2.2], [10.5, 19, 2.2], [-2, 13, 2.8], [2, 13, 2.6]];
      for (const [x, y, q] of rz) rizo(g, X + x, y + bob, q, pelo, peloO, peloL);
      if (o.corte === "fleco") {
        P(g, pelo, M(lado ? [[-3, 11], [9, 11], [10, 15], [7, 14], [5, 17], [3, 14], [0, 16], [-3, 14]] : o.kawaii ? [[-9, 11], [9, 11], [9, 15], [7, 13], [4, 12], [-3, 12], [-6, 14], [-9, 16]] : [[-9, 11], [9, 11], [9, 16], [6, 14], [4, 17], [1, 14], [-2, 16], [-5, 14], [-7, 17], [-9, 15]]));
        r(peloL, -1, 11, 3, 1); r(peloL, 4, 12, 2, 1);
        if (o.kawaii) { const q = lado ? 4 : 1; r(pelo, q - 1, 14, 2, 4); r(pelo, q, 17, 3, 1); r(pelo, q + 2, 15, 1, 2); r(peloO, q - 2, 15, 1, 3); r(peloO, q - 1, 18, 4, 1); r(peloO, 1 + q, 3, 3, 1); r(peloO, 4 + q, 4, 1, 1); }
      }
    }
  }
  // ---- accesorios
  if (o.trenza && !atras) { for (let i = 0; i < 7; i++) { const x = X + 8 + (i % 2), y = 22 + i * 3.6 + bob; bola(g, pelo, x, y, 2.6, 2.4, "#8a8aa8"); R(g, "#ffffff", x - 1, y - 1, 2, 1); } r("#a8323c", 7, 46, 5, 2); }
  if (o.trenzas) for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) bola(g, pelo, X + s * (10 + i % 2), 24 + i * 3.6 + bob, 2.6, 2.4); r("#2a6a78", s * 11 - 2, 42, 4, 2); }
  if (o.panuelo) {
    pieza(g, o.panuelo, M([[-12, 20], [-11, 11], [-6, 6], [0, 5], [6, 6], [11, 11], [12, 20], [9, 15], [4, 12], [-4, 12], [-9, 15]]));
    r(pelo, -10, 15, 3, 6); r(pelo, 7, 15, 3, 6); r("#d8d0c4", -6, 10, 12, 1); bola(g, o.panuelo, X + 11, 10 + bob, 3); pieza(g, o.panuelo, M([[11, 11], [15, 17], [12, 18]]));
    bola(g, pelo, X, 4 + bob, 5, 3.5);
  }
  if (o.sombrero) {
    bola(g, o.sombrero, X, 13 + bob, 15, 3.6);
    bola(g, claro(o.sombrero, .12), X, 9 + bob, 9, 6);
    for (let y = 4; y < 12; y += 2) for (let x = -7 + (y % 4 ? 1 : 0); x < 8; x += 3) if (Math.abs(x) < 9 - Math.max(0, 8 - y)) r(sombra(o.sombrero, .18), x, y, 1, 1);
    r(o.cinta || "#a8703a", -9, 10, 18, 3);
    for (let x = -13; x < 14; x += 3) r(sombra(o.sombrero, .22), x, 14, 1, 1);
    if (o.cinta === "#c8242c" && !atras) { pieza(g, o.cinta, M([[6, 11], [11, 8], [11, 13]])); pieza(g, o.cinta, M([[6, 11], [3, 8], [3, 13]])); }
  }
  if (o.guantes && !atras) { pieza(g, "#e8b830", M([[3, 52], [6, 52], [7, 58], [3, 58]])); }
  if (o.farol && !atras && !lado) {
    const s = o.farol === "izq" ? -1 : 1, m = pts => M(s < 0 ? pts : esp(pts));
    pieza(g, manga, m([[-11, 36], [-7, 33], [-7, 38], [-13, 43], [-17, 41], [-15, 37]]));
    pieza(g, piel, m([[-18, 34], [-15, 33], [-13, 40], [-16, 41]]));
    bola(g, piel, X + s * 17, 33 + bob, 2.4);
    farolito(g, X + s * 18, 36 + bob);
  }
  contorno(cv, TINTA);
  return cv;
}
const mangaTono = c => sombra(c, .16);
function mechas(g, X, bob, pelo, peloO, peloL) {
  // mechones que bajan: separaciones oscuras y brillos con una onda suave
  const onda = (x, y, f) => X + x + Math.round(Math.sin(y / 4 + f) * 1.6);
  for (const [x, y0, y1, f] of [[-6, 21, 47, 0], [0, 25, 49, 2.2], [6, 21, 47, 4.1]])
    for (let y = y0; y < y1; y++) R(g, peloO, onda(x, y, f), y + bob, 1, 1);
  for (const [x, y0, y1, f] of [[-9, 20, 31, .9], [-3, 27, 46, 1.2], [3, 26, 45, 3.1], [8, 20, 31, 5]])
    for (let y = y0; y < y1; y++) if ((y + Math.round(f * 3)) % 9 < 6) R(g, peloL, onda(x, y, f), y + bob, 1, 1);
  for (let x = -8; x <= 8; x++) R(g, peloL, X + x, 9 + Math.round(x * x / 24) + bob, 1, x % 3 ? 1 : 2);   // brillo de la coronilla
  R(g, peloO, X, 5 + bob, 1, 6);
}
function rizo(g, x, y, q, base, osc, clr) {
  E(g, osc, x, y, q + .7); E(g, base, x, y, q);
  E(g, clr, x - q * .28, y - q * .34, q * .42); E(g, base, x - q * .1, y - q * .16, q * .34);
  E(g, osc, x + q * .3, y + q * .42, q * .36);
}
function farolito(g, x, y, encendido = false) {
  R(g, TINTA, x - 2, y - 2, 5, 1); R(g, TINTA, x - 3, y - 1, 2, 2); R(g, TINTA, x + 2, y - 1, 2, 2);
  R(g, TINTA, x - 4, y + 1, 9, 12); R(g, "#8a5a24", x - 3, y + 2, 7, 2); R(g, "#8a5a24", x - 3, y + 10, 7, 2);
  R(g, encendido ? "#ffe680" : "#ffc848", x - 2, y + 4, 5, 6); R(g, encendido ? "#fffbe0" : "#fff0a8", x - 1, y + 5, 2, 4); R(g, "#8a5a24", x + 1, y + 4, 1, 6);
}

// versiones de día y noche, guardadas para no repetirlas
const _cache = new Map();
function sprite(o, dir = "abajo", paso = 0) {
  const k = JSON.stringify(o) + dir + paso;
  let s = _cache.get(k);
  if (!s) {
    const dia = figura(o, dir, paso), noche = anochecer(dia, "gente");
    if (o.farol && dir === "abajo") farolito(noche.getContext("2d"), 24 + (o.farol === "izq" ? -18 : 18), 36, true);
    s = { dia, noche, ax: 24, ay: 71 }; _cache.set(k, s);
  }
  return s;
}

// abrazo: ella recargada en su hombro, los dos rodeándose
function spriteAbrazo(el, ella) {
  const c = lienzo(68, 78), g = c.getContext("2d");
  const a = figura(el, "abajo", 0, { sinBrazo: 1 }), b = figura(ella, "abajo", 0, { sinBrazo: -1 });
  const ponerElla = () => { g.save(); g.imageSmoothingEnabled = false; g.translate(40, 4); g.rotate(-.1); g.drawImage(b, -24, 0); g.restore(); };
  ponerElla();
  g.drawImage(a, -1, 2);
  g.save(); g.beginPath(); g.rect(32, 6, 36, 31); g.clip(); ponerElla(); g.restore();   // su cara queda junto a la de él
  const manga = el.camisa || "#f8ecd4", piel = el.piel || "#f4b48c", piel2 = ella.piel || "#f4b48c", manga2 = ella.camisa || "#f8ecd4";
  if (el.corte === "caballero") {
    pieza(g, manga, [[31, 39], [34, 40], [37, 45], [45, 45], [45, 49], [34, 49], [31, 45]]); P(g, manga, [[29, 39], [32, 39], [32, 45], [29, 45]]);
    pieza(g, sombra(manga, .18), [[43, 45], [45, 45], [45, 49], [43, 49]]); bola(g, piel, 48, 47, 2.4);
  } else {
  // brazo de ella: sube hasta el pecho de él
  pieza(g, ella.flores ? piel2 : manga2, [[40, 36], [44, 39], [37, 46], [32, 45], [31, 41], [36, 41]]); if (ella.flores) pieza(g, manga2, [[40, 36], [44, 39], [40, 43], [37, 40]]); else pieza(g, sombra(manga2, .18), [[31, 40], [34, 41], [33, 45], [30, 44]]); bola(g, piel2, 29, 41, 2.4);
  // brazo de él: la rodea por la cintura
  pieza(g, el.playera ? piel : manga, [[29, 36], [34, 36], [37, 45], [45, 46], [45, 50], [34, 50], [29, 42]]); if (el.playera) pieza(g, manga, [[29, 36], [34, 36], [36, 42], [29, 42]]); else pieza(g, sombra(manga, .18), [[43, 46], [46, 46], [46, 50], [43, 50]]); bola(g, piel, 48, 48, 2.6);
  }
  contorno(c, TINTA);
  return { dia: c, noche: anochecer(c, "gente"), ax: 33, ay: 75 };
}

// cabeza y hombros para las tarjetas
function retrato(o) {
  if (o.retrato) return o.retrato;
  const c = lienzo(34, 34), g = c.getContext("2d");
  g.drawImage(figura(o, "abajo", 0), 7, 2, 34, 34, 0, 0, 34, 34);
  return c.toDataURL();
}
