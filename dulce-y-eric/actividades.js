// Actividades: cada personaje pide algo antes de entregar su recuerdo.
// Aquí se cambian sus diálogos y los lugares donde aparece cada cosa.
// Nada se puede perder: si algo falla, se vuelve a intentar.
"use strict";
const ACTIVIDADES = [
  { // Don Beto: juntar conchas en la playa
    tipo: "buscar", objeto: "concha", meta: n => `Conchas: ${n} de 3`, lugares: [[112, 1578], [196, 1530], [366, 1610]],
    antes: ["¡Buenas tardes! Soy Don Beto. Alguien me pidió que cuidara un recuerdo para ti.", "Cinco faroles, cinco recuerdos. Cuando los junten todos, el faro te mostrará el camino.", "Te doy el primero, pero la marea me regó tres conchas por la playa. ¿Me las juntas?"],
    falta: ["Todavía faltan conchas. Busca en la arena, las que brillan."],
    listo: ["¡Las tres! Hasta me dan ganas de inflar los cachetes de puro gusto. Toma tu recuerdo."] },
  { // Doña Lupita: encontrar el pan perdido
    tipo: "buscar", objeto: "pan", meta: () => "Busca el pan en la plaza", lugares: [[340, 1172]],
    antes: ["¡Ay, qué gusto verte! Huele a pan recién hecho, ¿verdad?", "Me dejaron algo para ti, pero antes... ¡se me perdió una hogaza! Sospecho de cierta ladrona de comida.", "¿Me ayudas a buscarla por la plaza? Creo que quedó cerca de la campana."],
    falta: ["No puede estar lejos. Busca bien cerca de la campana."],
    listo: ["¡Mi pan! Y sin una sola mordida, qué milagro. Toma tu recuerdo."] },
  { // Chuy: repetir una melodía
    tipo: "notas",
    antes: ["Las mejores cosas crecen despacio y con cuidado. Como los tomates... y como ustedes dos.", "Tengo tu recuerdo, pero todavía le falta música para madurar. Escucha las notas y repítelas en el mismo orden."],
    falta: ["¿Les cantamos otra vez?"],
    listo: ["¡Qué concierto! Así hasta manejando dan ganas de cantar.", "Toma, este recuerdo ya está maduro."] },
  { // Nina: atrapar luciérnagas
    tipo: "buscar", objeto: "luciernaga", vuelan: true, meta: n => `Luciérnagas: ${n} de 5`, lugares: [[238, 872], [262, 940], [388, 974], [436, 950], [344, 794]],
    antes: ["¡Shh! Las luciérnagas me estaban contando un secreto.", "Pero se me escaparon cinco. Atrápalas junto a la laguna y te cuento."],
    falta: ["Todavía faltan. Brillan cerca del agua."],
    listo: ["¡Las tienes! Dicen que hay alguien que sonríe distinto cuando piensa en ti.", "Toma, guarda muy bien este recuerdo."] },
  { // Abuela Sol: encender los faroles en orden
    tipo: "faroles",
    antes: [`Te estaba esperando, ${window.HISTORIA.juega === "el" ? "mi niño" : "mi niña"}. Este es el último farol.`, "Antes, enciende los míos en este orden: rosa, amarillo, azul y verde."],
    falta: ["Recuerda el orden: rosa, amarillo, azul y verde."],
    listo: ["Paso a paso, como en los días importantes. Y qué bonito tener quien te acompañe.", "Cuando recibas este recuerdo, no tengas prisa. El mirador sabe esperar."] }
];
// en el orden en que se deben encender
const FAROLES = [{ x: 256, y: 690, c: "#f06890" }, { x: 396, y: 744, c: "#f8c038" }, { x: 220, y: 728, c: "#4888e8" }, { x: 372, y: 690, c: "#48b868" }];
const NOTAS = [[523, "#f06890"], [659, "#f8c038"], [784, "#4888e8"], [1047, "#48b868"]], MELODIA = [0, 2, 1, 3];

// ---------- dibujos ----------
const sFaroles = FAROLES.map(f => [false, true].map(prendido => objeto(24, 50, g => {
  const c = prendido ? f.c : mezcla(f.c, "#5c5468", .16);
  R(g, "#5c2c1c", 11, 20, 3, 28); R(g, "#a0603c", 11, 20, 1, 28); R(g, "#5c2c1c", 6, 46, 13, 4); R(g, "#a0603c", 7, 46, 11, 1);
  E(g, c, 12, 11, 10, 10); for (const x of [7, 12, 17]) R(g, sombra(c, .28), x, 3, 1, 16);
  if (prendido) { E(g, claro(c, .6), 9, 9, 3, 4); R(g, "#fffbe0", 8, 7, 2, 3); } else R(g, claro(c, .25), 6, 8, 2, 4);
  R(g, "#3a1c24", 7, 0, 11, 3); R(g, "#3a1c24", 8, 19, 9, 3);
}, { tipo: prendido ? "gente" : "obj" })));
const sCosas = {
  concha: O.concha(),
  pan: objeto(26, 17, g => { E(g, "#a85a1c", 13, 10, 12, 7); E(g, "#d88a34", 12, 9, 11, 6); E(g, "#f4b860", 9, 7, 6, 3); for (const x of [8, 13, 18]) L(g, "#9c5018", x - 1, 5, x + 2, 11, 1); R(g, "#ffe0a0", 6, 6, 3, 1); })
};

// ---------- estado ----------
let tarea = null;          // { i, ok: cosas encontradas, paso: faroles encendidos, listo }
const chispas = [];
const actividad = () => tarea && tarea.i === flags ? ACTIVIDADES[flags] : null;
function completa() {
  const a = actividad(); if (!a) return false;
  return a.tipo === "buscar" ? tarea.ok.length >= a.lugares.length : a.tipo === "faroles" ? tarea.paso >= FAROLES.length : !!tarea.listo;
}
const chispa = (x, y) => chispas.push({ x, y, t0: t });
const dist = (p, x = J.x, y = J.y) => Math.hypot(p.x - x, (p.y - y) * 1.3);

function hablarTarea(i) {
  const n = guardianes[i], a = ACTIVIDADES[i];
  if (!tarea || tarea.i !== i) return dialogo(n.nombre, a.antes, () => {
    tarea = { i, ok: [], paso: 0, listo: false }; guardar();
    if (a.tipo === "notas") cantar(i); else cerrar();
  }, n.o);
  if (completa()) return dialogo(n.nombre, a.listo, () => entregar(i), n.o);
  dialogo(n.nombre, a.falta, a.tipo === "notas" ? () => cantar(i) : cerrar, n.o);
}

// Chuy: el juego de repetir las notas
function cantar(i) {
  fase = "panel"; soltar(); refrescar();
  const id = ++escena, vivo = () => id === escena, n = guardianes[i];
  const estado = nodo("p", "estado"), rejilla = nodo("div", "notas");
  let paso = 0, errores = 0, turno = false;
  const botones = NOTAS.map(([, color], k) => {
    const b = nodo("button", "nota"); b.style.background = color; b.setAttribute("aria-label", "Nota " + (k + 1)); b.onclick = () => tocar(k); rejilla.append(b); return b;
  });
  const suena = async k => { botones[k].classList.add("on"); tono(NOTAS[k][0], .4, .13); await espera(400); botones[k].classList.remove("on"); };
  const pista = () => botones.forEach((b, k) => b.classList.toggle("pista", errores >= 2 && turno && k === MELODIA[paso]));
  async function repetir() {
    turno = false; paso = 0; pista(); estado.textContent = "Escucha...";
    await espera(700);
    for (const k of MELODIA) { if (!vivo()) return; await suena(k); await espera(200); }
    turno = true; estado.textContent = `Ahora tú (0 de ${MELODIA.length})`; pista();
  }
  async function tocar(k) {
    if (!turno) return;
    suena(k);
    if (k !== MELODIA[paso]) { errores++; turno = false; pista(); estado.textContent = "Casi. Escucha otra vez."; await espera(900); if (vivo()) repetir(); return; }
    paso++; estado.textContent = `Ahora tú (${paso} de ${MELODIA.length})`;
    if (paso < MELODIA.length) return pista();
    turno = false; pista(); tarea.listo = true; guardar(); jingle(); estado.textContent = "¡Qué bonito cantaste!";
    await espera(1200); if (vivo()) dialogo(n.nombre, ACTIVIDADES[i].listo, () => entregar(i), n.o);
  }
  panel([nodo("h2", "", "Canta con Chuy"), nodo("small", "", "Repite las notas en el mismo orden"), rejilla, estado,
    boton("Escuchar otra vez", () => { if (turno) repetir(); }, "btn n"), boton("Después", () => { escena++; cerrar(); }, "btn n")], "velo", retrato(n.o));
  repetir();
}

// cosas que flotan o se quedan quietas
function posicion(a, k) {
  const [x, y] = a.lugares[k];
  return a.vuelan ? { x: x + Math.sin(t * 1.3 + k * 2) * 5, y: y + Math.cos(t * 1.7 + k) * 3 } : { x, y };
}
const pendientes = a => a.lugares.map((_, k) => k).filter(k => !tarea.ok.includes(k));

function actualizarActividad() {
  const a = actividad(); if (!a || a.tipo !== "buscar" || completa() || (fase !== "jugar")) return;
  for (const k of pendientes(a)) {
    const p = posicion(a, k);
    if (dist(p) > (a.vuelan ? 21 : 18)) continue;
    tarea.ok.push(k); tono(784 + tarea.ok.length * 110, .3, .1); chispa(p.x, p.y - (a.vuelan ? 18 : 8)); guardar(); refrescar();
    if (completa()) jingle();
  }
}

// farol apagado que está al alcance
function farolCerca() {
  const a = actividad(); if (!a || a.tipo !== "faroles" || completa()) return -1;
  let mejor = -1, d = 32;
  for (let k = tarea.paso; k < FAROLES.length; k++) if (dist(FAROLES[k]) < d) { d = dist(FAROLES[k]); mejor = k; }
  const n = cercano();
  return n >= 0 && dist(guardianes[n]) < d ? -1 : mejor;
}
function encender(k) {
  const n = guardianes[4]; J.paso = 0;
  if (k !== tarea.paso) {
    const texto = tarea.paso ? "Uy, así no era. Se apagaron todos, empieza otra vez por el rosa." : "Ese todavía no. Empieza por el rosa.";
    tarea.paso = 0; guardar(); tono(196, .45, .12);
    return dialogo(n.nombre, [texto], cerrar, n.o);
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
  if (a.tipo === "faroles") return "Rosa, amarillo, azul y verde";
  return a.meta(tarea.ok.length);
}

function dibujarActividad(mete) {
  const a = actividad(); if (!a) return;
  if (a.tipo === "faroles") return FAROLES.forEach((f, k) => mete(f.y, () => poner(sFaroles[k][+(k < tarea.paso)], f.x, f.y, k < tarea.paso ? 1 : 0)));
  if (a.tipo !== "buscar") return;
  for (const k of pendientes(a)) {
    const p = posicion(a, k);
    mete(p.y, () => {
      if (!a.vuelan) return poner(sCosas[a.objeto], p.x, p.y + Math.round(Math.sin(t * 3 + k)), .6);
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
    brillo(p.x, p.y - (a.vuelan ? 18 : 8), a.vuelan ? 15 : 14, pulso);
    if (!a.vuelan && Math.sin(t * 4 + k * 2) > 0) { g.globalAlpha = 1; R(g, "#fff4a0", p.x + 4, p.y - 18, 9, 1); R(g, "#fff4a0", p.x + 8, p.y - 22, 1, 9); }
  }
  if (a && a.tipo === "faroles") FAROLES.forEach((f, k) => { if (k < tarea.paso) brillo(f.x, f.y - 38, 24, .85); });
  for (let i = chispas.length - 1; i >= 0; i--) {
    const c = chispas[i], e = (t - c.t0) / .8;
    if (e >= 1 || e < 0) { chispas.splice(i, 1); continue; }
    g.globalAlpha = 1 - e;
    for (let j = 0; j < 8; j++) { const x = c.x + Math.cos(j * Math.PI / 4) * (5 + e * 20), y = c.y + Math.sin(j * Math.PI / 4) * (5 + e * 20); R(g, "#fff4a0", x - 1, y - 1, 3, 3); }
  }
}

// flecha en la orilla cuando lo que buscas no se ve en pantalla
function flechaActividad() {
  const a = actividad(); if (!a || hud.hidden || verMapa) return;
  let metas = [];
  if (completa()) metas = [guardianes[flags]];
  else if (a.tipo === "buscar") metas = pendientes(a).map(k => posicion(a, k));
  else if (a.tipo === "faroles") metas = [FAROLES[tarea.paso]];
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
  if (a.tipo === "buscar") for (const k of pendientes(a)) punto(a.lugares[k][0], a.lugares[k][1], "#fff070");
  if (a.tipo === "faroles") FAROLES.forEach((f, k) => punto(f.x, f.y, k < tarea.paso ? "#fff070" : f.c));
}
