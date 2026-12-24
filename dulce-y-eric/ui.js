// Botones e iconos de la pantalla, dibujados en pixel art.
"use strict";
function crearUI() {
  const T = "#2a0c08";
  const marco = (g, w, h, cara = "#f0a44c") => {
    R(g, T, 1, 0, w - 2, h); R(g, T, 0, 1, w, h - 2);
    R(g, "#c8722a", 1, 1, w - 2, h - 2); R(g, "#ffc878", 1, 1, w - 2, 1); R(g, "#ffc878", 1, 1, 1, h - 2); R(g, "#8c4414", 1, h - 3, w - 2, 2); R(g, "#8c4414", w - 3, 2, 2, h - 3);
    R(g, "#7a3410", 3, 3, w - 6, h - 6); R(g, cara, 4, 4, w - 8, h - 8); R(g, "#ffd494", 4, 4, w - 8, 1);
  };
  const hacer = (w, h, f) => { const c = lienzo(w, h); f(c.getContext("2d")); return c.toDataURL(); };
  const farol = (g, x, y, s) => { const k = lienzo(16, 20), q = k.getContext("2d"); farolito(q, 8, 3); g.imageSmoothingEnabled = false; g.drawImage(k, x, y, 16 * s, 20 * s); };
  const redondo = (g, r, cara) => { E(g, T, r, r, r, r); E(g, "#c8702a", r, r, r - 1, r - 1); E(g, "#f4a850", r, r - 1, r - 2, r - 3); E(g, "#a85a1e", r, r + 1, r - 4, r - 4); E(g, cara, r, r, r - 5, r - 5); };
  const banquito = g => { for (const y of [15, 19]) { R(g, T, 11, y - 1, 16, 4); R(g, "#d8842c", 12, y, 14, 2); } R(g, T, 10, 23, 18, 4); R(g, "#d8842c", 11, 24, 16, 2); for (const x of [9, 26]) { R(g, T, x, 12, 4, 17); R(g, "#c8702a", x + 1, 13, 2, 15); } };
  return {
    menu: hacer(24, 24, g => { marco(g, 24, 24); for (const y of [7, 11, 15]) { R(g, T, 6, y, 12, 3); R(g, "#fff0d0", 7, y + 1, 10, 1); } }),
    sonido: [false, true].map(mudo => hacer(24, 24, g => { marco(g, 24, 24); P(g, T, [[5, 9], [9, 9], [15, 4], [15, 20], [9, 15], [5, 15]]); P(g, "#fff0d0", [[6, 10], [10, 10], [14, 7], [14, 17], [10, 14], [6, 14]]); if (mudo) { L(g, "#c8202c", 6, 6, 18, 18, 2); } else { R(g, T, 17, 9, 1, 6); R(g, T, 19, 7, 1, 10); } })),
    mapa: hacer(24, 24, g => { marco(g, 24, 24); P(g, T, [[4, 6], [9, 4], [15, 7], [20, 5], [20, 18], [15, 20], [9, 17], [4, 19]]); P(g, "#f8e0a8", [[5, 7], [9, 5], [15, 8], [19, 6], [19, 17], [15, 19], [9, 16], [5, 18]]); P(g, "#e0bc78", [[9, 5], [15, 8], [15, 19], [9, 16]]); for (const [x, y] of [[7, 14], [9, 12], [11, 13], [13, 12]]) R(g, "#8a5a30", x, y, 1, 1); L(g, "#c8202c", 14, 9, 17, 12); L(g, "#c8202c", 17, 9, 14, 12); }),
    contador: hacer(66, 25, g => { marco(g, 66, 25); R(g, "#7a3410", 21, 4, 41, 17); R(g, "#fdf0d4", 22, 5, 39, 15); R(g, T, 8, 6, 2, 14); P(g, "#d82838", [[10, 6], [18, 9], [10, 13]]); R(g, "#ff6a60", 10, 7, 3, 2); R(g, T, 6, 19, 7, 2); }),
    base: hacer(54, 54, g => {
      E(g, T, 27, 27, 27, 27); E(g, "#c4681e", 27, 27, 26, 26); E(g, "#f4a44c", 27, 26, 24, 23); E(g, "#d87c2c", 27, 28, 22, 22); E(g, T, 27, 27, 17, 17); E(g, "#8c3c14", 27, 27, 16, 16); E(g, "#a44c1c", 27, 29, 13, 12);
      for (const [a, b, c] of [[[22, 9], [27, 3], [32, 9]], [[22, 45], [27, 51], [32, 45]], [[9, 22], [3, 27], [9, 32]], [[45, 22], [51, 27], [45, 32]]]) { P(g, T, [a, b, c]); P(g, "#fff0d0", [a, b, c].map(([x, y]) => [x + (27 - x) * .14, y + (27 - y) * .08])); }
    }),
    perilla: hacer(26, 26, g => { E(g, T, 13, 13, 13, 13); E(g, "#c45a18", 13, 13, 12, 12); E(g, "#f08830", 12, 11, 10, 9); E(g, "#ffb858", 10, 8, 5, 4); R(g, "#fff0c8", 8, 6, 3, 2); }),
    farol: [false, true].map(on => hacer(42, 40, g => { marco(g, 42, 40, on ? "#ffe890" : "#fbeccc"); R(g, "#e8a44c", 4, 4, 34, 1); farol(g, 5, 4, 2); })),
    accion: Object.fromEntries(["", "hablar", "banca"].map(k => [k, hacer(38, 38, g => {
      redondo(g, 19, k ? "#fbeccc" : "#e89448");
      if (k === "hablar") corazonPx(g, 10, 11, 2, "#d8283c", "#ff9890");
      if (k === "banca") banquito(g);
    })])),
    sobre: hacer(40, 30, g => { R(g, T, 0, 0, 40, 30); R(g, "#f8dca0", 2, 2, 36, 26); P(g, "#fff0c8", [[2, 2], [38, 2], [20, 18]]); L(g, "#a87840", 2, 2, 20, 17); L(g, "#a87840", 37, 2, 20, 17); L(g, "#c89858", 2, 27, 15, 14); L(g, "#c89858", 37, 27, 25, 14); corazonPx(g, 15, 11, 1, "#d8283c", "#ff9890"); })
  };
}
