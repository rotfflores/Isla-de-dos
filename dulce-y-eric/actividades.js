// Actividades: cada personaje pide algo antes de entregar su recuerdo.
// Aquí se cambian sus diálogos y los lugares donde aparece cada cosa.
// Nada se puede perder: si algo falla se vuelve a intentar, y si cuesta mucho aparece una pista.
"use strict";
const ESPERA_PISTA = 60;                 // segundos sin avanzar antes de señalar el camino
const RONDAS = [3, 4, 5];                // notas de cada ronda con Chuy
const SOLUCION = "rosa, amarillo, azul y verde";
const ACERTIJO = ["El color de tus mejillas cuando te sonrojas abre el camino.", "El color de las hojas es paciente: va al último.", "Y el color del sol llega antes que el del mar."];
const ACTIVIDADES = [
  { // Don Beto: cinco conchas repartidas por toda la playa
    tipo: "buscar", objeto: "concha", meta: n => `Conchas: ${n} de 5`, lugares: [[150, 1484], [50, 1522], [58, 1628], [412, 1618], [432, 1540]],
    antes: ["¡Buenas tardes! Soy Don Beto. Alguien me pidió que cuidara un recuerdo para ti.", "Cinco faroles, cinco recuerdos. Cuando los junten todos, el faro te mostrará el camino.", "Te doy el primero, pero la marea me regó cinco conchas por toda la playa. ¿Me las juntas?"],
    falta: ["Todavía faltan conchas. La marea las llevó lejos: busca hasta las orillas."],
    listo: ["¡Las cinco! Hasta me dan ganas de inflar los cachetes de puro gusto. Toma tu recuerdo."] },
  { // Doña Lupita: seguir el rastro de su pan
    tipo: "rastro",
    antes: ["¡Ay, qué gusto verte! Huele a pan recién hecho, ¿verdad?", "Me dejaron algo para ti, pero antes... ¡se me perdió una hogaza! Sospecho de cierta ladrona de comida.", "Solo me acuerdo de que la dejé a la sombra, bajo unas rayas verdes y blancas."],
    falta: s => [s.paso ? "¿Migajas? ¡Ay, esa ladrona! Síguelas hasta las flores color rosa, junto a la casa azul." : "La dejé a la sombra, bajo unas rayas verdes y blancas."],
    listo: ["¡Mi pan! Y con una mordidita... ya sé quién fue. Toma tu recuerdo."] },
  { // Chuy: tres rondas de notas, cada una más larga
    tipo: "notas",
    antes: ["Las mejores cosas crecen despacio y con cuidado. Como los tomates... y como ustedes dos.", "Tengo tu recuerdo, pero todavía le falta música para madurar. Son tres rondas: escucha y repite las notas en el mismo orden."],
    falta: ["¿Les cantamos otra vez?"],
    listo: ["¡Qué concierto! Así hasta manejando dan ganas de cantar.", "Toma, este recuerdo ya está maduro."] },
  { // Nina: las luciérnagas huyen cuando te acercas
    tipo: "buscar", objeto: "luciernaga", vuelan: true, meta: n => `Luciérnagas: ${n} de 5`, lugares: [[232, 862], [236, 936], [296, 1022], [420, 780], [150, 842]],
    antes: ["¡Shh! Las luciérnagas me estaban contando un secreto.", "Pero se me escaparon cinco y son muy tímidas. Persíguelas hasta atraparlas y te cuento."],
    falta: ["Todavía faltan. Acorrálalas con paciencia, cerca de la laguna."],
    listo: ["¡Las tienes! Dicen que hay alguien que sonríe distinto cuando piensa en ti.", "Toma, guarda muy bien este recuerdo."] },
  { // Abuela Sol: encender los faroles en el orden del acertijo
    tipo: "faroles",
    antes: [`Te estaba esperando, ${window.HISTORIA.juega === "el" ? "mi niño" : "mi niña"}. Este es el último farol.`, "Antes, enciende los míos en orden. Escucha bien el acertijo.", ...ACERTIJO],
    falta: s => s.errores >= 2 ? [...ACERTIJO, `Te lo digo en secreto: ${SOLUCION}.`] : ACERTIJO,
    listo: ["Paso a paso, como en los días importantes. Y qué bonito tener quien te acompañe.", "Cuando recibas este recuerdo, no tengas prisa. El mirador sabe esperar."] }
];
// en el orden en que se deben encender
const FAROLES = [{ x: 256, y: 690, c: "#f06890" }, { x: 396, y: 744, c: "#f8c038" }, { x: 220, y: 728, c: "#4888e8" }, { x: 372, y: 690, c: "#48b868" }];
const NOTAS = [[523, "#f06890"], [659, "#f8c038"], [784, "#4888e8"], [1047, "#48b868"]];
// rincones de la plaza donde se puede buscar: toldo, flores, campana, barril y jardinera
const RINCONES = [
  { x: 372, y: 1146, nada: "" },
  { x: 196, y: 1402, nada: "Flores muy bonitas, pero ni una migaja." },
  { x: 296, y: 1166, nada: "¡Tan! Aquí no hay pan." },
  { x: 204, y: 1188, nada: "Entre el barril y la cubeta solo hay agua." },
  { x: 240, y: 1352, nada: "Tierra y pétalos, pero nada de pan." }
];
const RASTRO = [0, 1];                   // primero el toldo y al final las flores

// ---------- dibujos ----------
const sFaroles = FAROLES.map(f => [false, true].map(prendido => objeto(24, 50, g => {
  const c = prendido ? f.c : mezcla(f.c, "#5c5468", .16);
  R(g, "#5c2c1c", 11, 20, 3, 28); R(g, "#a0603c", 11, 20, 1, 28); R(g, "#5c2c1c", 6, 46, 13, 4); R(g, "#a0603c", 7, 46, 11, 1);
  E(g, c, 12, 11, 10, 10); for (const x of [7, 12, 17]) R(g, sombra(c, .28), x, 3, 1, 16);
  if (prendido) { E(g, claro(c, .6), 9, 9, 3, 4); R(g, "#fffbe0", 8, 7, 2, 3); } else R(g, claro(c, .25), 6, 8, 2, 4);
  R(g, "#3a1c24", 7, 0, 11, 3); R(g, "#3a1c24", 8, 19, 9, 3);
}, { tipo: prendido ? "gente" : "obj" })));
const sConcha = O.concha();
const sPan = objeto(26, 17, g => { E(g, "#a85a1c", 13, 10, 12, 7); E(g, "#d88a34", 12, 9, 11, 6); E(g, "#f4b860", 9, 7, 6, 3); for (const x of [8, 13, 18]) L(g, "#9c5018", x - 1, 5, x + 2, 11, 1); R(g, "#ffe0a0", 6, 6, 3, 1); });
const iconoLupa = (() => {
  const c = lienzo(38, 38), q = c.getContext("2d"), T = "#2a0c08";
  E(q, T, 19, 19, 19, 19); E(q, "#c8702a", 19, 19, 18, 18); E(q, "#f4a850", 19, 18, 17, 16); E(q, "#a85a1e", 19, 20, 15, 15); E(q, "#fbeccc", 19, 19, 14, 14);
  L(q, T, 21, 21, 28, 28, 5); L(q, "#a86030", 22, 22, 27, 27, 3);
  E(q, T, 17, 17, 8, 8); E(q, "#c8722a", 17, 17, 7, 7); E(q, "#bfe4ff", 17, 17, 5, 5); R(q, "#ffffff", 14, 14, 3, 2);
  return c.toDataURL();
})();

// ---------- estado ----------
let tarea = null;          // { i, ok: cosas atrapadas, paso: avance, listo, errores }
const chispas = [];
const actividad = () => tarea && tarea.i === flags ? ACTIVIDADES[flags] : null;
function completa() {
  const a = actividad(); if (!a) return false;
  if (a.tipo === "buscar") return tarea.ok.length >= a.lugares.length;
  if (a.tipo === "rastro") return tarea.paso >= RASTRO.length;
  if (a.tipo === "faroles") return tarea.paso >= FAROLES.length;
  return !!tarea.listo;
}
const chispa = (x, y) => chispas.push({ x, y, t0: t });
const dist = (p, x = J.x, y = J.y) => Math.hypot(p.x - x, (p.y - y) * 1.3);

// pista: solo si pasa un buen rato sin avanzar
let avance = 0, avanceDe = null;
function conPista() {
  if (avanceDe !== tarea) { avanceDe = tarea; avance = t; }
  return t - avance > ESPERA_PISTA;
}
const avanzar = () => { avanceDe = tarea; avance = t; };

function hablarTarea(i) {
  const n = guardianes[i], a = ACTIVIDADES[i];
  if (!tarea || tarea.i !== i) return dialogo(n.nombre, a.antes, () => {
    tarea = { i, ok: [], paso: 0, listo: false, errores: 0 }; avanzar(); guardar();
    if (a.tipo === "notas") cantar(i); else cerrar();
  }, n.o);
  if (completa()) return dialogo(n.nombre, a.listo, () => entregar(i), n.o);
  dialogo(n.nombre, typeof a.falta === "function" ? a.falta(tarea) : a.falta, a.tipo === "notas" ? () => cantar(i) : cerrar, n.o);
}

// Chuy: repetir las notas, tres rondas
const melodiaNueva = largo => { const m = []; while (m.length < largo) { const k = Math.floor(Math.random() * NOTAS.length); if (k !== m[m.length - 1]) m.push(k); } return m; };
function cantar(i) {
  fase = "panel"; soltar(); refrescar();
  const id = ++escena, vivo = () => id === escena, n = guardianes[i];
  const titulo = nodo("small"), estado = nodo("p", "estado"), rejilla = nodo("div", "notas");
  let melodia = [], paso = 0, errores = 0, turno = false;
  const botones = NOTAS.map(([, color], k) => {
    const b = nodo("button", "nota"); b.style.background = color; b.setAttribute("aria-label", "Nota " + (k + 1)); b.onclick = () => tocar(k); rejilla.append(b); return b;
  });
  const suena = async (k, ms) => { botones[k].classList.add("on"); tono(NOTAS[k][0], ms / 1000, .13); await espera(ms); botones[k].classList.remove("on"); };
  const pista = () => botones.forEach((b, k) => b.classList.toggle("pista", errores >= 3 && turno && k === melodia[paso]));
  function ronda() { melodia = melodiaNueva(RONDAS[tarea.paso]); errores = 0; titulo.textContent = `Ronda ${tarea.paso + 1} de ${RONDAS.length}`; repetir(); }
  async function repetir() {
    turno = false; paso = 0; pista(); estado.textContent = "Escucha...";
    await espera(700);
    const ms = 400 - tarea.paso * 60;    // cada ronda suena un poco más rápido
    for (const k of melodia) { if (!vivo()) return; await suena(k, ms); await espera(ms / 2); }
    if (!vivo()) return;
    turno = true; estado.textContent = `Ahora tú (0 de ${melodia.length})`; pista();
  }
  async function tocar(k) {
    if (!turno) return;
    suena(k, 300);
    if (k !== melodia[paso]) { errores++; turno = false; pista(); estado.textContent = "Casi. Escucha otra vez."; await espera(900); if (vivo()) repetir(); return; }
    paso++; estado.textContent = `Ahora tú (${paso} de ${melodia.length})`;
    if (paso < melodia.length) return pista();
    turno = false; pista(); tarea.paso++; tarea.listo = tarea.paso >= RONDAS.length; guardar(); jingle();
    estado.textContent = tarea.listo ? "¡Qué bonito cantaste!" : "¡Muy bien! Ahora una más larga.";
    await espera(1500); if (!vivo()) return;
    if (tarea.listo) dialogo(n.nombre, ACTIVIDADES[i].listo, () => entregar(i), n.o); else ronda();
  }
  panel([nodo("h2", "", "Canta con Chuy"), titulo, rejilla, estado,
    boton("Escuchar otra vez", () => { if (turno) repetir(); }, "btn n"), boton("Después", () => { escena++; cerrar(); }, "btn n")], "velo", retrato(n.o));
  ronda();
}

// ---------- luciérnagas ----------
let vuelo = [], vueloDe = null;          // dónde va cada una
function volando() {
  if (vueloDe !== tarea) { vueloDe = tarea; vuelo = ACTIVIDADES[3].lugares.map(([x, y]) => ({ x, y, brincos: 2, prisa: 0, ux: 0, uy: 0 })); }
  return vuelo;
}
// Huyen un poco más despacio que tú, sin alejarse demasiado de su sitio.
// Cuando casi las tienes dan un brinco de lado, dos veces; después ya se cansaron.
function huir(b, [casaX, casaY], k, dt) {
  const dx = b.x - J.x, dy = b.y - J.y, d = Math.hypot(dx, dy) || 1;
  let vx, vy, v = 72;
  if (b.prisa > 0) { b.prisa -= dt; vx = b.ux; vy = b.uy; v = 170; }
  else if (d < 24 && b.brincos > 0) {
    const lado = (k + b.brincos) % 2 ? 1.2 : -1.2;
    b.brincos--; b.prisa = .3; b.ux = dx - dy * lado; b.uy = dy + dx * lado; return;
  }
  else if (d < 52) { const zig = Math.sin(t * 5 + k * 2) * .8; vx = dx - dy * zig; vy = dy + dx * zig; }
  else { vx = casaX - b.x; vy = casaY - b.y; v = 22; }
  const m = Math.hypot(vx, vy); if (m < 1) return;
  vx *= v * dt / m; vy *= v * dt / m;
  for (const [x, y] of [[b.x + vx, b.y + vy], [b.x + vx, b.y], [b.x, b.y + vy]])
    if (Math.hypot(x - casaX, y - casaY) <= 64 && libre(x, y)) { b.x = x; b.y = y; return; }
}
function posicion(a, k) {
  if (!a.vuelan) { const [x, y] = a.lugares[k]; return { x, y }; }
  const b = volando()[k];
  return { x: b.x + Math.sin(t * 2.3 + k * 2) * 2, y: b.y + Math.cos(t * 2.9 + k) * 1.5 };
}
const pendientes = a => a.lugares.map((_, k) => k).filter(k => !tarea.ok.includes(k));

function actualizarActividad(dt) {
  const a = actividad(); if (!a || a.tipo !== "buscar" || completa() || fase !== "jugar") return;
  for (const k of pendientes(a)) {
    if (a.vuelan) huir(volando()[k], a.lugares[k], k, dt);
    const p = posicion(a, k);
    if (dist(p) > (a.vuelan ? 12 : 16)) continue;
    tarea.ok.push(k); avanzar(); tono(784 + tarea.ok.length * 90, .3, .1); chispa(p.x, p.y - (a.vuelan ? 18 : 8)); guardar(); refrescar();
    if (completa()) jingle();
  }
}

// ---------- botón de acción: faroles y rincones ----------
function masCerca(lista, alcance, desde = 0) {
  let mejor = -1, d = alcance;
  for (let k = desde; k < lista.length; k++) if (dist(lista[k]) < d) { d = dist(lista[k]); mejor = k; }
  const n = cercano();
  return n >= 0 && dist(guardianes[n]) < d ? -1 : mejor;
}
function farolCerca() {
  const a = actividad(); return a && a.tipo === "faroles" && !completa() ? masCerca(FAROLES, 32, tarea.paso) : -1;
}
function rinconCerca() {
  const a = actividad(); return a && a.tipo === "rastro" && !completa() ? masCerca(RINCONES, 26) : -1;
}
const accionActividad = () => farolCerca() >= 0 ? "farol" : rinconCerca() >= 0 ? "buscar" : "";
const iconoActividad = acc => acc === "farol" ? UI.farol[1] : acc === "buscar" ? iconoLupa : null;
function usarActividad() {
  const f = farolCerca(); if (f >= 0) { encender(f); return true; }
  const r = rinconCerca(); if (r >= 0) { revisar(r); return true; }
  return false;
}
function revisar(k) {
  J.paso = 0;
  const digo = lineas => dialogo(miNombre, lineas, cerrar, yo);
  if (k !== RASTRO[tarea.paso]) return digo([tarea.paso && k === RASTRO[0] ? "Aquí ya solo quedan migajas." : RINCONES[k].nada || "Aquí no hay nada."]);
  tarea.paso++; avanzar(); guardar(); chispa(RINCONES[k].x, RINCONES[k].y - 14);
  if (completa()) { jingle(); return digo(["¡Aquí está la hogaza! Alguien ya le dio una mordidita..."]); }
  tono(880, .35, .1); digo(["Solo quedan migajas...", "Van hacia las flores color rosa, junto a la casa azul."]);
}
function encender(k) {
  const n = guardianes[4]; J.paso = 0;
  if (k !== tarea.paso) {
    tarea.errores = (tarea.errores || 0) + 1;
    const texto = [tarea.paso ? "Uy, así no era. Se apagaron todos." : "Ese no es el primero. Piensa en el acertijo."];
    if (tarea.errores >= 2) texto.push(`Te lo digo en secreto: ${SOLUCION}.`);
    tarea.paso = 0; guardar(); tono(196, .45, .12);
    return dialogo(n.nombre, texto, cerrar, n.o);
  }
  tarea.paso++; guardar(); tono(NOTAS[k][0], .5, .12); chispa(FAROLES[k].x, FAROLES[k].y - 40); refrescar();
  if (completa()) { jingle(); dialogo(n.nombre, ACTIVIDADES[4].listo, () => entregar(4), n.o); }
}

// los postes estorban, salvo que ya estés encima
function chocaFarol(x, y) {
  const a = actividad();
  return !!a && a.tipo === "faroles" && FAROLES.some(f => Math.abs(f.x - x) < 10 && y - f.y > -5 && y - f.y < 8);
}

function textoTarea() {
  const a = actividad(); if (!a) return "";
  if (completa()) return "Regresa con " + guardianes[flags].nombre.split(",")[0];
  if (a.tipo === "notas") return "Canta con Chuy";
  if (a.tipo === "rastro") return tarea.paso ? "Sigue las migajas" : "Busca bajo las rayas verdes";
  if (a.tipo === "faroles") return tarea.errores >= 2 ? "Rosa, amarillo, azul y verde" : "Resuelve el acertijo de Sol";
  return a.meta(tarea.ok.length);
}

function dibujarActividad(mete) {
  const a = actividad(); if (!a) return;
  if (a.tipo === "faroles") return FAROLES.forEach((f, k) => mete(f.y, () => poner(sFaroles[k][+(k < tarea.paso)], f.x, f.y, k < tarea.paso ? 1 : 0)));
  if (a.tipo === "rastro" && completa()) return mete(J.y + 1, () => poner(sPan, J.x + 10, J.y - 16, .8));   // la llevas en la mano
  if (a.tipo !== "buscar") return;
  for (const k of pendientes(a)) {
    const p = posicion(a, k);
    mete(p.y, () => {
      if (!a.vuelan) return poner(sConcha, p.x, p.y, .6);
      const x = Math.round(p.x), y = Math.round(p.y) - 18, ala = Math.sin(t * 18 + k) > 0 ? 1 : 0;
      E(g, "rgba(40,8,40,.3)", x, p.y, 4, 1.5);
      R(g, "#e8f4ff", x - 6, y - 3 + ala, 4, 2); R(g, "#e8f4ff", x + 3, y - 3 + ala, 4, 2);
      E(g, "#2a0f12", x, y, 4, 4); E(g, "#ffe860", x, y, 3, 3); R(g, "#fffbd0", x - 1, y - 2, 2, 2);
    });
  }
}

// se llama mientras se suman las luces
function brillosActividad(brillo) {
  const a = actividad();
  if (a && a.tipo === "buscar") for (const k of pendientes(a)) {
    const p = posicion(a, k), pulso = .5 + .3 * Math.sin(t * 5 + k);
    if (a.vuelan) brillo(p.x, p.y - 18, 15, pulso);
    else if (Math.sin(t * 1.7 + k * 2) > .9) { g.globalAlpha = 1; R(g, "#fff4a0", p.x + 2, p.y - 16, 7, 1); R(g, "#fff4a0", p.x + 5, p.y - 19, 1, 7); }   // las conchas apenas destellan
  }
  if (a && a.tipo === "faroles") FAROLES.forEach((f, k) => { if (k < tarea.paso) brillo(f.x, f.y - 38, 24, .85); });
  for (let i = chispas.length - 1; i >= 0; i--) {
    const c = chispas[i], e = (t - c.t0) / .8;
    if (e >= 1 || e < 0) { chispas.splice(i, 1); continue; }
    g.globalAlpha = 1 - e;
    for (let j = 0; j < 8; j++) { const x = c.x + Math.cos(j * Math.PI / 4) * (5 + e * 20), y = c.y + Math.sin(j * Math.PI / 4) * (5 + e * 20); R(g, "#fff4a0", x - 1, y - 1, 3, 3); }
  }
}

// a dónde apuntar si ya hace falta ayuda
function pistas(a) {
  if (a.tipo === "buscar") return pendientes(a).map(k => posicion(a, k));
  if (a.tipo === "rastro") return [RINCONES[RASTRO[tarea.paso]]];
  return [];
}
// flecha en la orilla: para volver con quien te lo pidió, o como pista
function flechaActividad() {
  const a = actividad(); if (!a || hud.hidden || verMapa) return;
  const metas = completa() ? [guardianes[flags]] : a.tipo !== "faroles" && conPista() ? pistas(a) : [];
  if (!metas.length) return;
  const m = metas.reduce((x, y) => dist(y) < dist(x) ? y : x);
  const x = m.x - cam.x, y = m.y - 14 - cam.y, k = VW / (parseFloat(cv.style.width) || VW);
  const arriba = 128 * k, abajo = VH - 140 * k;
  if (x > 6 && x < VW - 6 && y > 6 && y < VH - 6) return;
  const cx = Math.max(12, Math.min(VW - 12, x)), cy = Math.max(arriba, Math.min(abajo, y));
  const ang = Math.atan2(y - cy, x - cx), salto = Math.sin(t * 7) * 2;
  const px = cx + Math.cos(ang) * salto, py = cy + Math.sin(ang) * salto;
  const punta = (r, g2) => [[px + Math.cos(ang) * r, py + Math.sin(ang) * r], [px + Math.cos(ang + g2) * r, py + Math.sin(ang + g2) * r], [px + Math.cos(ang - g2) * r, py + Math.sin(ang - g2) * r]];
  P(g, "#2a0c08", punta(11, 2.45)); P(g, "#ffd040", punta(8, 2.45));
}

// puntos en el mapa (x, y ya convertidos por quien llama)
function mapaActividad(punto) {
  const a = actividad(); if (!a) return;
  if (a.tipo === "faroles") return FAROLES.forEach((f, k) => punto(f.x, f.y, k < tarea.paso ? "#fff070" : f.c));
  if (!completa() && conPista()) for (const p of pistas(a)) punto(p.x, p.y, "#fff070");
}
