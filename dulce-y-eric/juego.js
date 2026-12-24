"use strict";
const H = window.HISTORIA;
const cv = document.getElementById("c"), g = cv.getContext("2d");
const $ = id => document.getElementById(id), ui = $("ui"), hud = $("hud"), app = $("app");

// ---------- personajes ----------
const CE = H.ella || {}, CL = H.el || {};
const ella = { pelo: CE.pelo || "#2a2029", corte: CE.corte, largo: !CE.corte && CE.largo !== false, lentes: CE.lentes, kawaii: CE.kawaii, mono: CE.mono, retrato: CE.retrato, camisa: CE.camisa, flores: CE.flores, ropa: CE.ropa || "#4a6a9a", piel: CE.piel, botas: "#d8d4e0", inferior: "pantalon", fem: true };
const el = { pelo: CL.pelo || "#34221e", corte: CL.corte, corto: true, lentes: CL.lentes, kawaii: CL.kawaii, cuello: CL.cuello, retrato: CL.retrato, camisa: CL.camisa || "#34323f", playera: !CL.cuello, ropa: CL.ropa || "#4a5878", piel: CL.piel, botas: "#d8d4e0", inferior: "pantalon" };
// quién juega y quién espera en el mirador
const juegaEl = H.juega === "el", yo = juegaEl ? el : ella, otro = juegaEl ? ella : el, miNombre = (juegaEl ? CL : CE).nombre || "Tú";
const guardianes = [
  { nombre: "Don Beto, el pescador", x: 232, y: 1564, bandera: [304, 1602], lugar: "el muelle", o: { piel: "#e8a078", pelo: "#ece8e0", corto: true, sombrero: "#e8b858", cinta: "#a8703a", bigoteBlanco: true, camisa: "#f4f0e8", rayas: "#3a62b0", inferior: "short", ropa: "#c8a878", tirantes: "#8a2c20", panoleta: "#c8323c", botas: "#a8643c", farol: "der" },
    antes: ["¡Buenas tardes! Soy Don Beto. Alguien me pidió que cuidara un recuerdo para ti.", "Cinco faroles, cinco recuerdos. Cuando los junten todos, el faro te mostrará el camino."], despues: "Sube por el camino hasta la plaza. ¡Y salúdame a Doña Lupita!" },
  { nombre: "Doña Lupita, la panadera", x: 250, y: 1268, bandera: [262, 1252], lugar: "la plaza", o: { piel: "#c8845a", pelo: "#b8b0b0", panuelo: "#f8f4ee", inferior: "falda", ropa: "#e8a430", delantal: true, botas: "#7a3a20", farol: "izq", fem: true },
    antes: ["¡Ay, qué gusto verte! Huele a pan recién hecho, ¿verdad?", "Me dejaron algo para ti. Lo guardé junto al horno para que siguiera calientito."], despues: "Chuy anda en el huerto, hacia el oeste." },
  { nombre: "Chuy, el jardinero", x: 96, y: 1122, bandera: [116, 1114], lugar: "el huerto", o: { piel: "#a8683f", pelo: "#2a1a14", corto: true, camisa: "#6a7a3a", inferior: "overol", ropa: "#8a4a28", botas: "#2a3a2a", guantes: true, farol: "der" },
    antes: ["Las mejores cosas crecen despacio y con cuidado. Como los tomates... y como ustedes dos.", "Toma, este recuerdo ya está maduro."], despues: "Nina está junto a la laguna, al noreste." },
  { nombre: "Nina, la soñadora", x: 342, y: 976, bandera: [320, 972], lugar: "la laguna", o: { piel: "#f4b890", pelo: "#c8481e", corto: true, trenzas: true, sombrero: "#e0a848", cinta: "#c8242c", impermeable: "#f4b820", inferior: "short", ropa: "#2a6a78", botas: "#c8242c", pecas: true, ojos: "#3a6a3a", farol: "izq", fem: true },
    antes: ["¡Shh! Las luciérnagas me estaban contando un secreto.", "Dicen que hay alguien que sonríe distinto cuando piensa en ti."], despues: "La Abuela Sol te espera en el jardín de faroles, más arriba." },
  { nombre: "Abuela Sol", x: 300, y: 712, bandera: [258, 746], lugar: "el jardín de faroles", o: { piel: "#f2b894", pelo: "#dcdce8", corto: true, trenza: true, camisa: "#2a3a6a", sueter: true, chal: "#a8323c", inferior: "falda", ropa: "#2a6a5a", botas: "#7a3a20", ojos: "#3a5aa8", farol: "izq", fem: true },
    antes: [`Te estaba esperando, ${juegaEl ? "mi niño" : "mi niña"}. Este es el último farol.`, "Cuando lo recibas, no tengas prisa. El mirador sabe esperar."], despues: "Mira hacia el faro..." }
];

// ---------- mundo ----------
const suelo = pintarSuelo();
const mundo = crearMundo();
pintarSombras(suelo, mundo.cosas);
const sueloNoche = anochecer(suelo);
crearColisiones(mundo.bloques);
const UI = crearUI();
const banderas = [0, 1, 2, 3].map(f => O.bandera(f)), letreros = [false, true].map(a => [0, 1, 2, 3].map(f => O.letrero(f, a)));
const sGlobo = O.globo(), sManta = O.manta(), burbujas = { amor: O.burbuja("amor"), dos: O.burbuja("dos"), ojo: O.burbuja("ojo") };
const sAbrazo = spriteAbrazo(el, ella), sSentados = spriteSentados();
for (const c of mundo.cosas) c.calidez = c.calidez || mundo.luces.reduce((m, l) => Math.max(m, 1 - Math.hypot(l.x - c.x, l.y - c.y + 24) / 84), 0);
const radial = (a, b) => { const c = lienzo(64, 64), q = c.getContext("2d"), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, a); gr.addColorStop(.5, b); gr.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return c; };
const haloMascara = radial("rgba(255,255,255,1)", "rgba(255,255,255,.55)"), haloCalido = radial("rgba(255,170,60,.9)", "rgba(255,110,30,.3)"), haloOro = radial("rgba(255,190,70,1)", "rgba(220,130,30,.55)");
const mascara = lienzo(1, 1), mg = mascara.getContext("2d"), copia = lienzo(1, 1), kg = copia.getContext("2d");

function spriteSentados() {
  const banca = O.banca(), c = lienzo(100, 78), q = c.getContext("2d"), n = lienzo(100, 78), qn = n.getContext("2d");
  for (const [ctx, k] of [[q, "dia"], [qn, "noche"]]) {
    ctx.drawImage(sprite(el, "arriba")[k], 0, 0, 48, 52, 14, 0, 48, 52);
    ctx.drawImage(sprite(ella, "arriba")[k], 0, 0, 48, 56, 40, 1, 48, 56);
    ctx.drawImage(banca[k], 7, 31);
  }
  return { dia: c, noche: n, ax: 50, ay: 78 };
}

// ---------- estado ----------
const INICIO = { x: 189, y: 1652 }, KEY = "isla-dulce-y-eric";
let J = { ...INICIO, dir: "arriba", paso: 0, visible: true };
let flags = 0, fase = "portada", luzPropia = false, noche = 0, t = 0, escena = 0;
let pareja = null, abrazo = null, burbuja = null, sentados = false, lucesMirador = 0, faroOn = false;
let fijo = null, auto = null, verMapa = false, fundidoA = 0;
const cam = { x: 0, y: 0 };
let VW = 192, VH = 360;
const guardar = fin => { try { localStorage.setItem(KEY, JSON.stringify({ flags: Math.min(flags, 5), fin: fin || flags > 5, x: J.x, y: J.y })); } catch {} };
const cargar = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const espera = ms => new Promise(r => setTimeout(r, ms));

// ---------- sonido ----------
let audio = null, mudo = false, nota = 0;
function tono(f, dur, vol, tipo = "triangle", en = 0) {
  if (!audio || mudo) return;
  const o = audio.createOscillator(), v = audio.createGain(), s = audio.currentTime + en;
  o.type = tipo; o.frequency.value = f; v.gain.setValueAtTime(0, s);
  v.gain.linearRampToValueAtTime(vol, s + .03); v.gain.exponentialRampToValueAtTime(.001, s + dur);
  o.connect(v).connect(audio.destination); o.start(s); o.stop(s + dur);
}
function iniciarAudio() {
  if (audio) return;
  try { audio = new AudioContext(); } catch { return; }
  const mel = [0, 4, 7, 12, 7, 4, -3, 0, 4, 9, 4, 0, -7, -3, 0, 5, 0, -3, -5, -1, 2, 7, 2, -1];
  setInterval(() => { const n = mel[nota++ % mel.length]; tono(261.6 * 2 ** (n / 12), 1.2, .045); if (nota % 6 === 1) tono(130.8 * 2 ** (n / 12), 2.4, .05, "sine"); }, 390);
}
const jingle = () => [0, 4, 7, 12, 16].forEach((n, i) => tono(523 * 2 ** (n / 12), .5, .07, "square", i * .11));

// ---------- pantallas ----------
function nodo(tag, cls, texto) { const e = document.createElement(tag); if (cls) e.className = cls; if (texto != null) e.textContent = texto; return e; }
function imagen(src, cls, alt = "") { const i = new Image(); i.src = src; i.className = cls; i.alt = alt; return i; }
function boton(texto, fn, cls = "btn") { const b = nodo("button", cls, texto); b.onclick = () => { tono(660, .08, .05, "square"); fn(); }; return b; }
function panel(hijos, cls = "velo", avatar) {
  ui.textContent = "";
  const v = nodo("div", cls), caja = nodo("div", "caja" + (avatar ? " con-avatar" : "")), p = nodo("div", "panel");
  if (avatar) caja.append(imagen(avatar, "avatar"));
  p.append(...hijos); caja.append(p); v.append(caja); ui.append(v); return v;
}
function cerrar() { ui.textContent = ""; fase = flags > 5 ? "libre" : "jugar"; refrescar(); }
function foto(ruta) {
  const m = nodo("div", "foto"), img = imagen(ruta, "", "Foto del recuerdo");
  img.onerror = () => img.replaceWith(nodo("div", "vacia", "Aquí va tu foto: " + ruta));
  m.append(img); return m;
}
function dialogo(nombre, lineas, fin, quien) {
  fase = "dialogo"; soltar(); refrescar(); let i = 0;
  const d = nodo("div", "dialogo"), s = nodo("span"), texto = nodo("div");
  texto.append(nodo("b", "", nombre), s); if (quien) d.append(imagen(retrato(quien), "cara")); d.append(texto, nodo("i", "", "▼"));
  ui.textContent = ""; ui.append(d); s.textContent = lineas[0];
  d.onclick = () => { tono(660, .08, .05, "square"); if (++i < lineas.length) s.textContent = lineas[i]; else { ui.textContent = ""; fin(); } };
}
function recuerdo(i, alCerrar, texto = "Guardar el recuerdo") {
  const m = H.recuerdos[i]; fase = "panel"; refrescar();
  panel([nodo("h2", "", m.titulo), nodo("small", "", m.fecha), foto(m.foto), nodo("p", "", m.texto), boton(texto, alCerrar)], "velo", retrato(guardianes[i].o));
}
function portada() {
  fase = "portada"; refrescar();
  pareja = { x: 214, y: 310, dir: "arriba" }; J.visible = false; fijo = { x: 240, y: 246 };
  const s = cargar(), hijos = [nodo("h1", "", H.titulo), nodo("small", "", H.subtitulo)];
  const empezar = continuar => {
    iniciarAudio(); ui.textContent = ""; fijo = null; pareja = null; J.visible = true;
    if (continuar) {
      flags = Math.min(s.flags, 5); J.x = s.x; J.y = s.y; noche = flags * .06; faroOn = flags >= 5;
      if (s.fin) return finalizar();
      if (flags === 5) pareja = { x: 214, y: 310, dir: "arriba" };
      saltarCamara(); return cerrar();
    }
    reiniciar(false); saltarCamara(); fundido();
    dialogo(miNombre, ["Qué atardecer tan bonito... ¿Cómo llegué a esta isla?", "Hay una nota en mi bolsillo: «Junta los cinco recuerdos y sube al mirador. Te espero.»", "El pescador del muelle parece estar esperando a alguien."], cerrar, yo);
  };
  if (s && (s.flags || s.fin)) hijos.push(boton("Continuar", () => empezar(true)), boton("Empezar de nuevo", () => empezar(false), "btn n"));
  else hijos.push(boton("Comenzar", () => empezar(false)));
  panel(hijos, "velo portada");
}
function reiniciar(conPortada = true) {
  escena++; flags = 0; noche = 0; lucesMirador = 0; faroOn = false; abrazo = burbuja = pareja = fijo = auto = null; sentados = false; luzPropia = false; verMapa = false;
  J = { ...INICIO, dir: "arriba", paso: 0, visible: true };
  try { localStorage.removeItem(KEY); } catch {}
  if (conPortada) { noche = 0; portada(); saltarCamara(); }
}
function hablar(i) {
  const n = guardianes[i]; J.paso = 0;
  if (i < flags) return dialogo(n.nombre, ["Ese recuerdo ya es tuyo. ¿Quieres verlo otra vez?"], () => recuerdo(i, cerrar, "Cerrar"), n.o);
  if (i > flags) return dialogo(n.nombre, ["Todavía no es mi turno. " + ("Primero ve a " + guardianes[flags].lugar + ".").replace("a el ", "al ")], cerrar, n.o);
  dialogo(n.nombre, n.antes, () => recuerdo(i, () => {
    flags++; jingle(); guardar();
    dialogo(n.nombre, [n.despues], () => { if (flags === 5) encenderFaro(); else cerrar(); }, n.o);
  }), n.o);
}
async function encenderFaro() {
  const id = ++escena;
  fase = "cine"; ui.textContent = ""; refrescar(); fundido(); fijo = { x: 96, y: 230 }; saltarCamara(); noche = .7;
  await espera(900); if (id !== escena) return;
  faroOn = true; jingle();
  await espera(3400); if (id !== escena) return;
  fundido(); fijo = null; saltarCamara(); noche = .3; pareja = { x: 214, y: 310, dir: "arriba" };
  dialogo(miNombre, ["¡El faro se encendió! La escalera al mirador ya está abierta.", "Alguien me espera allá arriba..."], cerrar, yo);
}
const caminarA = (x, y) => new Promise(r => { auto = { x, y, r }; });

// El reencuentro: abrazo, recorrido por los recuerdos y la carta.
async function encuentro() {
  const id = ++escena, sigue = () => id === escena;
  fase = "cine"; soltar(); refrescar();
  pareja = pareja || { x: 214, y: 310, dir: "arriba" };
  J.dir = "arriba"; J.paso = 0; fijo = { x: 232, y: 300 };
  await espera(900); if (!sigue()) return;
  pareja.dir = "abajo"; burbuja = { s: burbujas.amor, x: pareja.x, y: pareja.y - 68 }; tono(784, .4, .08);
  await espera(1600); if (!sigue()) return;
  burbuja = null;
  await caminarA(238, 344); if (!sigue()) return;
  J.visible = false; pareja = null; abrazo = { x: 222, y: 346 }; burbuja = { s: burbujas.dos, x: 222, y: 270 }; jingle();
  await espera(2400); if (!sigue()) return;
  burbuja = null; fijo = { x: 232, y: 196 };
  await espera(4200); if (!sigue()) return;
  // recorrido: cada quien levanta su farol, ya de noche
  for (const n of guardianes) {
    fundido(); noche = 1; fijo = { x: n.x, y: n.y - 40 }; saltarCamara(); tono(523, 1, .06, "sine");
    await espera(2300); if (!sigue()) return;
  }
  fundido(); faroOn = true; fijo = { x: 96, y: 230 }; saltarCamara(); jingle();
  await espera(2900); if (!sigue()) return;
  fundido(); fijo = { x: 236, y: 250 }; saltarCamara();
  await espera(900); if (!sigue()) return;
  for (let i = 1; i <= 20; i++) { lucesMirador = i / 20; await espera(110); if (!sigue()) return; }
  burbuja = { s: burbujas.dos, x: 222, y: 270 };
  await espera(2600); if (!sigue()) return;
  burbuja = null; flags = 6; guardar(true);
  await espera(1400); if (!sigue()) return;
  sobre();
}
function sobre() {
  fase = "panel"; refrescar(); jingle();
  panel([imagen(UI.sobre, "sobre"), nodo("h1", "", "Para " + H.carta.para), boton("Abrir la carta", carta)]);
}
function carta() {
  fase = "panel"; refrescar();
  const C = H.carta;
  const v = panel([...C.parrafos.map(x => nodo("p", "", x)), nodo("p", "firma", C.firma), foto(C.foto), boton("Continuar", finalizar)], "velo carta", retrato(otro));
  v.scrollTop = 0;
}
function finalizar() {
  escena++; flags = 6; noche = 1; lucesMirador = 1; faroOn = true; fase = "final";
  J.x = 262; J.y = 336; J.visible = false; pareja = null; abrazo = null; burbuja = null; sentados = true; auto = null;
  fundido(); fijo = { x: 262, y: 318 }; saltarCamara(); refrescar();
  ui.textContent = ""; const d = nodo("div", "abajo");
  d.append(boton("Pasear por la isla", pasear), boton("Álbum", album, "btn n"));
  ui.append(d); guardar(true);
}
function pasear() {
  fundido(); sentados = false; J.visible = true; J.x = 276; J.y = 326; J.dir = "abajo"; pareja = { x: 246, y: 326, dir: "abajo" }; fijo = null; cerrar(); guardar(true);
}
function album() {
  const eraFinal = sentados; fase = "panel"; refrescar();
  const volver = () => { if (eraFinal) finalizar(); else cerrar(); };
  const n = Math.min(flags, 5);
  panel([nodo("h2", "", "Álbum"), ...(n ? [] : [nodo("p", "", "Todavía no hay recuerdos. Ve a buscar al pescador.")]),
    ...H.recuerdos.slice(0, n).map((m, i) => boton(m.titulo, () => recuerdo(i, album, "Volver"), "btn n")),
    ...(flags > 5 ? [boton("La carta", carta)] : []),
    boton("Cerrar", volver)]);
}
function menu() {
  if (fase !== "jugar" && fase !== "libre") return;
  fase = "panel"; soltar(); refrescar();
  panel([nodo("h2", "", "Menú"), boton("Seguir jugando", cerrar), boton("Álbum", album, "btn n"), boton("Reiniciar", () => reiniciar(), "btn n")]);
}
function refrescar() {
  hud.hidden = !(fase === "jugar" || fase === "libre");
  $("num").textContent = Math.min(flags, 5) + " de 5";
  $("meta").textContent = flags < 5 ? ("Ve a " + guardianes[flags].lugar).replace("a el ", "al ") : flags === 5 ? "Sube al mirador" : "";
}

// ---------- controles ----------
const teclas = {}; let joy = { x: 0, y: 0, id: null };
function soltar() { for (const k in teclas) delete teclas[k]; joy = { x: 0, y: 0, id: null }; $("knob").style.transform = ""; }
addEventListener("keydown", e => {
  const k = e.key.toLowerCase(); teclas[k] = true;
  if ((k === " " || k === "e" || k === "enter") && !e.repeat) {
    const d = ui.querySelector(".dialogo");
    if (d) { e.preventDefault(); d.click(); } else if (fase === "jugar" || fase === "libre") { e.preventDefault(); actuar(); }
  }
  if (k === "escape") menu();
});
addEventListener("keyup", e => { delete teclas[e.key.toLowerCase()]; });
addEventListener("blur", soltar);
const base = $("joy");
function mover(e) {
  const r = base.getBoundingClientRect();
  let x = (e.clientX - r.left - r.width / 2) / 40, y = (e.clientY - r.top - r.height / 2) / 40;
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  joy.x = x; joy.y = y; $("knob").style.transform = `translate(${x * 24}px,${y * 24}px)`;
}
base.onpointerdown = e => { joy.id = e.pointerId; base.setPointerCapture(e.pointerId); mover(e); };
base.onpointermove = e => { if (e.pointerId === joy.id) mover(e); };
base.onpointerup = base.onpointercancel = soltar;
const fondo = (id, url) => { $(id).style.backgroundImage = `url(${url})`; };
fondo("bMenu", UI.menu); fondo("bSon", UI.sonido[0]); fondo("bMapa", UI.mapa); fondo("cont", UI.contador); fondo("joy", UI.base); fondo("knob", UI.perilla); fondo("bLuz", UI.farol[0]); fondo("bAcc", UI.accion[""]);
$("bAcc").onclick = e => { e.currentTarget.blur(); actuar(); };
$("bLuz").onclick = e => { e.currentTarget.blur(); luzPropia = !luzPropia; fondo("bLuz", UI.farol[+luzPropia]); tono(440, .15, .07); };
$("bSon").onclick = e => { e.currentTarget.blur(); mudo = !mudo; fondo("bSon", UI.sonido[+mudo]); };
$("bMapa").onclick = e => { e.currentTarget.blur(); soltar(); verMapa = !verMapa; };
$("bMenu").onclick = e => { e.currentTarget.blur(); menu(); };
cv.addEventListener("pointerdown", () => { verMapa = false; });

const cercano = () => guardianes.findIndex(n => Math.hypot(n.x - J.x, (n.y - J.y) * 1.3) < 38);
const cercaBanca = () => flags > 5 && Math.hypot(J.x - 262, J.y - 320) < 34;
function actuar() {
  if (verMapa) { verMapa = false; return; }
  const i = cercano(); if (i >= 0) return hablar(i);
  if (cercaBanca()) finalizar();
}

// ---------- movimiento ----------
function libre(x, y) {
  for (const [dx, dy] of [[-6, 0], [6, 0], [0, 0], [-6, -3], [6, -3]]) if (!libreMapa[Math.round(y + dy) * MW + Math.round(x + dx)]) return false;
  if (flags < 5 && y > 432 && y < 500) return false;
  return !guardianes.some(n => Math.abs(n.x - x) < 14 && y - n.y > -7 && y - n.y < 20);   // sin taparle la cara
}
let accionActual = "";
function actualizar(dt) {
  if (fase === "jugar" || fase === "dialogo" || (fase === "panel" && flags < 6)) noche += (flags * .06 - noche) * Math.min(1, dt);
  const acc = cercano() >= 0 ? "hablar" : cercaBanca() ? "banca" : "";
  if (acc !== accionActual) { accionActual = acc; fondo("bAcc", UI.accion[acc]); $("bAcc").classList.toggle("listo", !!acc); }
  if (auto) {
    const dx = auto.x - J.x, dy = auto.y - J.y, d = Math.hypot(dx, dy), v = 52 * dt;
    if (d <= v) { J.x = auto.x; J.y = auto.y; J.paso = 0; const r = auto.r; auto = null; r(); }
    else { J.x += dx / d * v; J.y += dy / d * v; J.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "der" : "izq") : (dy > 0 ? "abajo" : "arriba"); J.paso = 1 + (Math.floor(t * 6) % 2); }
    return;
  }
  if (fase !== "jugar" && fase !== "libre") { J.paso = 0; return; }
  let x = joy.x + ((teclas.arrowright || teclas.d) ? 1 : 0) - ((teclas.arrowleft || teclas.a) ? 1 : 0);
  let y = joy.y + ((teclas.arrowdown || teclas.s) ? 1 : 0) - ((teclas.arrowup || teclas.w) ? 1 : 0);
  const m = Math.hypot(x, y);
  if (m < .15 || verMapa) { J.paso = 0; return; }
  if (m > 1) { x /= m; y /= m; }
  J.dir = Math.abs(x) > Math.abs(y) * 1.1 ? (x > 0 ? "der" : "izq") : (y > 0 ? "abajo" : "arriba");
  const vx = x * 92 * dt, vy = y * 92 * dt;
  if (libre(J.x + vx, J.y)) J.x += vx;
  if (libre(J.x, J.y + vy)) J.y += vy;
  J.paso = 1 + (Math.floor(t * 7) % 2);
  if (flags === 5 && J.y < 388) encuentro();
}

// ---------- cámara ----------
function objetivo() {
  const o = fijo || { x: J.x, y: J.y - 44 };
  return { x: Math.max(0, Math.min(MW - VW, o.x - VW / 2)), y: Math.max(0, Math.min(MH - VH, o.y - VH / 2)) };
}
function saltarCamara() { Object.assign(cam, objetivo()); }
function fundido() { copia.width = cv.width; copia.height = cv.height; kg.drawImage(cv, 0, 0); fundidoA = 1; }

// ---------- dibujo ----------
const mez = (a, b, k) => mezcla(a, b, Math.max(0, Math.min(1, k)));
const CIELO = [[0, "#62286e", "#03062a"], [22, "#8c347a", "#060b38"], [42, "#c04c74", "#09124a"], [58, "#e4666c", "#0c195a"], [72, "#ec7658", "#10236c"], [84, "#f6904a", "#163080"], [HORIZONTE]];
const MAR = [[HORIZONTE, "#e88a72", "#3c60b8"], [98, "#a85a86", "#1a3488"], [108, "#744886", "#112a78"], [130, "#5c4185", "#0b2064"], [200, "#624084", "#0a1c5c"], [330, "#6c427e", "#0a1a56"], [MH]];
const olas = (() => { const a = azar(17), l = []; while (l.length < 1100) { const x = a() * MW, y = 101 + Math.pow(a(), 1.25) * (MH - 104); if (y < 370 || distCosta(x, y) < -20 || distCosta(x + 14, y) < -20) l.push({ x, y, w: 3 + a() * 15, f: a() * 6.3 }); } return l; })();
const estrellas = (() => { const a = azar(5); return Array.from({ length: 80 }, () => ({ x: a() * MW, y: 3 + a() * 84, f: a() * 6.3, g: a() < .16 })); })();
function cielo(ox, oy) {
  const n = noche;
  if (oy < HORIZONTE) {
    for (let i = 0; i < CIELO.length - 1; i++) R(g, mez(CIELO[i][1], CIELO[i][2], n), ox, CIELO[i][0], VW + 1, CIELO[i + 1][0] - CIELO[i][0]);
    if (n > .4) for (const s of estrellas) if (Math.sin(t * 1.6 + s.f) > -.5) { R(g, "#ffe9a8", s.x, s.y, 1, 1); if (s.g) { R(g, "#ffd870", s.x - 2, s.y, 5, 1); R(g, "#ffd870", s.x, s.y - 2, 1, 5); } }
    for (const [x, y, w] of [[60, 30, 70], [150, 46, 44], [250, 22, 90], [330, 58, 60], [20, 64, 50], [380, 40, 56], [200, 72, 34], [288, 80, 48]]) { const c = mez("#f8a064", "#1c2a70", n); R(g, c, x + Math.sin(t * .1 + y) * 4, y, w, 2); R(g, c, x + 12, y + 2, w * .5, 2); R(g, mez("#b0487a", "#0e1a58", n), x - 8, y - 2, w * .6, 2); }
    g.save(); g.beginPath(); g.rect(ox, 0, VW + 1, HORIZONTE); g.clip();
    if (n < .75) { const sy = HORIZONTE + 1 + n * 34; E(g, mez("#f8a848", "#60408c", n), 188, sy, 22, 21); E(g, "#fcc430", 188, sy, 17, 17); E(g, "#ffe468", 186, sy - 4, 11, 9); }
    g.restore();
    if (n > .5) { g.globalAlpha = (n - .5) * 2; E(g, "#c8d0e8", 318, 36, 15, 15); E(g, "#f8f6e4", 317, 35, 13, 13); E(g, "#d8d4c8", 313, 31, 3, 3); E(g, "#d8d4c8", 321, 40, 4, 3); g.globalAlpha = 1; }
  }
  for (let i = 0; i < MAR.length - 1; i++) { const y0 = Math.max(MAR[i][0], oy), y1 = Math.min(MAR[i + 1][0], oy + VH + 1); if (y1 > y0) R(g, mez(MAR[i][1], MAR[i][2], n), ox, y0, VW + 1, y1 - y0); }
  const c1 = mez("#a06694", "#24449c", n), c2 = mez("#46306c", "#06103c", n);
  for (const o of olas) {
    if (o.y < oy - 2 || o.y > oy + VH || o.x > ox + VW || o.x + o.w < ox - 6) continue;
    const x = o.x + Math.sin(t * .9 + o.f) * 5; R(g, c1, x, o.y, o.w, 1); R(g, c2, x + 2, o.y + 2, o.w * .7, 1);
  }
  if (oy < 340) {
    const luna = n > .6, cx = luna ? 318 : 188, col = luna ? ["#e8f0ff", "#8cacf0"] : [mez("#ffc454", "#b87890", n * 1.4), mez("#f4845c", "#7a5090", n * 1.4)];
    for (let y = HORIZONTE + 2, i = 0; y < 250; y += 3, i++) {
      const an = (luna ? 16 : 22) + i * (luna ? 1.1 : .5), a = azar(i + 3);
      for (let k = 0; k < (luna ? 4 : 3); k++) { const w = (luna ? 6 : 3) + a() * an * (luna ? .9 : .5), x = cx - an / 2 + a() * an - w / 2 + Math.sin(t * 2 + i + k * 2) * 3; if (a() < .72) R(g, col[k % 2], x, y, w, k ? 1 : 2); }
    }
  }
}
function poner(s, x, y, calidez = 0) {
  const X = Math.round(x - s.ax), Y = Math.round(y - s.ay);
  if (X > cam.x + VW || Y > cam.y + VH || X + s.dia.width < cam.x || Y + s.dia.height < cam.y) return;
  g.drawImage(s.dia, X, Y);
  if (noche > .01) { g.globalAlpha = noche * (1 - .55 * calidez * (fase === "cine" && lucesMirador < 1 && y < 460 ? lucesMirador : 1)); g.drawImage(s.noche, X, Y); g.globalAlpha = 1; }
}
function todasLasLuces() {
  const l = [...mundo.luces];
  for (const n of guardianes) l.push({ x: n.x + (n.o.farol === "izq" ? -18 : 18), y: n.y - 16, r: 46, i: 1 });
  if (luzPropia && J.visible) l.push({ x: J.x, y: J.y - 18, r: 62, i: 1 });
  if (lucesMirador) for (const [x, y, r] of [[122, 272, 62], [180, 264, 52], [240, 262, 56], [300, 264, 56], [356, 274, 60], [224, 336, 46], [320, 340, 48]]) l.push({ x, y, r, i: lucesMirador, calida: true });
  return l;
}
function luzSuelo(luces, ox, oy) {
  if (mascara.width !== VW || mascara.height !== VH) { mascara.width = VW; mascara.height = VH; }
  mg.globalCompositeOperation = "source-over"; mg.clearRect(0, 0, VW, VH);
  for (const l of luces) { mg.globalAlpha = l.i; mg.drawImage(haloMascara, l.x - l.r - ox, l.y - l.r * .72 - oy, l.r * 2, l.r * 1.44); }
  mg.globalAlpha = 1; mg.globalCompositeOperation = "source-in"; mg.drawImage(suelo, ox, oy, VW, VH, 0, 0, VW, VH);
  g.globalAlpha = noche * .9; g.drawImage(mascara, ox, oy); g.globalAlpha = 1;
}
function focos() {   // cadena de focos sobre el barandal
  for (let x = 100; x <= 380; x++) { const u = ((x - 100) % 140) / 140, y = 182 + Math.round(Math.sin(u * Math.PI) * 14); R(g, mez("#4a1c30", "#10102c", noche), x, y, 1, 1); }
  for (let x = 108; x < 380; x += 11) {
    const u = ((x - 100) % 140) / 140, y = 183 + Math.round(Math.sin(u * Math.PI) * 14);
    R(g, "#3a1830", x - 1, y, 4, 2); E(g, "#3a1830", x + 1, y + 5, 3.8, 4.2); E(g, noche > .5 ? "#ffd860" : "#dcd4e4", x + 1, y + 5, 2.8, 3.2); R(g, "#ffffff", x, y + 3, 1, 2);
  }
}
function dibujar() {
  const ox = Math.round(cam.x), oy = Math.round(cam.y);
  g.setTransform(1, 0, 0, 1, -ox, -oy);
  cielo(ox, oy);
  g.drawImage(suelo, ox, oy, VW, VH, ox, oy, VW, VH);
  const luces = todasLasLuces().filter(l => l.x + l.r > ox && l.x - l.r < ox + VW && l.y + l.r > oy && l.y - l.r < oy + VH);
  if (noche > .01) { g.globalAlpha = noche; g.drawImage(sueloNoche, ox, oy, VW, VH, ox, oy, VW, VH); g.globalAlpha = 1; if (noche > .35) luzSuelo(luces, ox, oy); }
  if (oy < 220) focos();

  const lista = [], mete = (y, f) => lista.push([y, f]), cuadro = Math.floor(t * 6) % 4;
  for (const c of mundo.cosas) if (!(sentados && c.id === "banca")) mete(c.plano ? c.y - 80 : c.y, () => poner(c.s, c.x, c.y, c.calidez));
  guardianes.forEach((n, i) => {
    mete(n.bandera[1], () => { poner(banderas[(cuadro + i) % 4], n.bandera[0], n.bandera[1]); if (i < flags && Math.sin(t * 5 + i) > 0) { R(g, "#fff4a0", n.bandera[0] - 5, n.bandera[1] - 66, 11, 1); R(g, "#fff4a0", n.bandera[0], n.bandera[1] - 71, 1, 11); } });
    mete(n.y, () => { poner(sprite(n.o), n.x, n.y); if (i === flags && fase === "jugar") poner(burbujas.ojo, n.x, n.y - 72 + Math.sin(t * 4) * 2); });
  });
  mete(428, () => poner(letreros[+(flags >= 5)][cuadro], 170, 428));
  mete(304, () => { const b = Math.round(Math.sin(t * 1.8) * 2); L(g, "#4a1c28", 302, 264, 306 + b, 232, 1); poner(sGlobo, 306 + b, 236 + Math.sin(t * 2.3) * 2); });
  if (flags > 5) mete(300, () => { poner(sManta, 310, 362, .7); for (let i = 0; i < 5; i++) { const f = (t * .7 + i * .37) % 1; if (f < .5) { const x = 286 + (i * 29) % 56, y = 304 + (i * 41) % 52, s = f < .25 ? 3 : 1; R(g, "#fff4a0", x - s, y, s * 2 + 1, 1); R(g, "#fff4a0", x, y - s, 1, s * 2 + 1); } } });
  if (sentados) mete(304, () => poner(sSentados, 262, 304, .7));
  if (abrazo) mete(abrazo.y, () => poner(sAbrazo, abrazo.x, abrazo.y, lucesMirador * .8));
  if (pareja) mete(pareja.y, () => poner(sprite(otro, pareja.dir), pareja.x, pareja.y, .4));
  if (J.visible) mete(J.y, () => { if (noche > .01 || J.y > 0) { E(g, "rgba(40,8,40,.3)", J.x, J.y - 1, 11, 3.5); } poner(sprite(yo, J.dir, J.paso), J.x, J.y, luzPropia ? .8 : .25); });
  lista.sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
  if (burbuja) poner(burbuja.s, burbuja.x, burbuja.y + Math.sin(t * 4) * 2);

  // brillos
  g.globalCompositeOperation = "lighter";
  const brillo = (x, y, r, a) => { g.globalAlpha = a; g.drawImage(haloCalido, x - r, y - r, r * 2, r * 2); };
  for (const l of luces) { const k = (.94 + Math.sin(t * 7 + l.x) * .06) * l.i; if (l.calida) { g.globalAlpha = noche * .3 * k; g.drawImage(haloOro, l.x - l.r, l.y - l.r * .66, l.r * 2, l.r * 1.3); } else brillo(l.x, l.y - 4, l.r * .62, (.06 + noche * .2) * k); }
  if (noche > .5 && oy < 220) for (let x = 108; x < 380; x += 11) brillo(x + 1, 188 + Math.sin(((x - 100) % 140) / 140 * Math.PI) * 14, 9, .5);
  if (noche > .35) {
    const a = azar(21);
    for (let i = 0; i < 150; i++) { const x = 34 + a() * 410 + Math.sin(t * .6 + i) * 9, y = 420 + a() * 1180 + Math.cos(t * .8 + i) * 7; if (x > ox && x < ox + VW && y > oy && y < oy + VH && Math.sin(t * 2 + i * 1.7) > -.2) { brillo(x, y, 5, .6 * noche); g.globalAlpha = noche; R(g, "#ffe890", x, y, 1, 1); } }
    for (let i = 0; i < 16; i++) { const x = 232 + i * 9 + Math.sin(t * 1.3 + i) * 7, y = 1152 + Math.sin(t * .9 + i * 2) * 16 + i; g.globalAlpha = noche * .8; const al = Math.sin(t * 9 + i) > 0 ? 2 : 1; R(g, "#fff0d8", x - al, y, al, 2); R(g, "#fff0d8", x + 1, y, al, 2); }
  }
  g.globalAlpha = 1;
  if (faroOn && oy < 420) {
    const lx = 60, ly = 177, giro = Math.sin(t * .5) * .28;
    brillo(lx, ly, 34, .9); g.globalAlpha = 1;
    const fuerza = Math.max(0, (noche - .35) / .65);
    for (const [ancho, alfa] of [[30, .16], [13, .2]]) {
      const grad = g.createLinearGradient(lx, 0, lx + 250, 0); grad.addColorStop(0, `rgba(255,236,160,${alfa * fuerza})`); grad.addColorStop(1, "rgba(255,236,160,0)");
      g.fillStyle = grad; g.beginPath(); g.moveTo(lx + 4, ly - 4); g.lineTo(lx + 250, ly - ancho + giro * 120); g.lineTo(lx + 250, ly + ancho + giro * 120); g.lineTo(lx + 4, ly + 4); g.fill();
    }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = "source-over";

  g.setTransform(1, 0, 0, 1, 0, 0);
  if (verMapa && !hud.hidden) dibujarMapa();
  if (fundidoA > 0) { g.globalAlpha = fundidoA; g.drawImage(copia, 0, 0, VW, VH); g.globalAlpha = 1; }
}
let mapaCompleto = null;
function dibujarMapa() {
  if (!mapaCompleto) { mapaCompleto = lienzo(MW, MH - 80); const q = mapaCompleto.getContext("2d"); R(q, "#31528c", 0, 0, MW, MH); q.drawImage(suelo, 0, -80); for (const c of [...mundo.cosas].sort((a, b) => a.y - b.y)) q.drawImage(c.s.dia, c.x - c.s.ax, c.y - c.s.ay - 80); }
  R(g, "rgba(10,6,24,.8)", 0, 0, VW, VH);
  const s = Math.min((VW - 20) / MW, (VH - 116) / mapaCompleto.height), ox = (VW - MW * s) / 2, oy = (VH - mapaCompleto.height * s) / 2 + 14;
  R(g, "#e0a860", ox - 3, oy - 3, MW * s + 6, mapaCompleto.height * s + 6);
  g.imageSmoothingEnabled = true; g.drawImage(mapaCompleto, ox, oy, MW * s, mapaCompleto.height * s); g.imageSmoothingEnabled = false;
  guardianes.forEach((n, i) => { const x = ox + n.x * s, y = oy + (n.y - 80) * s; R(g, "#2a0c08", x - 3, y - 3, 7, 7); R(g, i < flags ? "#ffd25a" : i === flags ? "#ff4050" : "#a89898", x - 2, y - 2, 5, 5); });
  if (Math.sin(t * 8) > -.3) { const x = ox + J.x * s, y = oy + (J.y - 80) * s; R(g, "#2a0c08", x - 3, y - 3, 6, 6); R(g, "#ffffff", x - 2, y - 2, 4, 4); }
}

function ajustar() {
  const dpr = window.devicePixelRatio || 1, w = app.clientWidth || 360, h = app.clientHeight || 640;
  const e = Math.max(1, Math.round(w * dpr / 200));
  VW = Math.min(MW, Math.ceil(w * dpr / e)); VH = Math.min(MH, Math.ceil(h * dpr / e));
  cv.width = VW; cv.height = VH; cv.style.width = VW * e / dpr + "px"; cv.style.height = VH * e / dpr + "px";
  g.imageSmoothingEnabled = false;
}
addEventListener("resize", () => { ajustar(); saltarCamara(); });

let antes = performance.now();
function bucle(ahora) {
  requestAnimationFrame(bucle);
  const dt = Math.max(0, Math.min(.05, (ahora - antes) / 1000)); antes = ahora; t += dt;
  actualizar(dt);
  hud.classList.toggle("mapa", verMapa);
  const o = objetivo(), k = Math.min(1, dt * (fijo ? 2 : 9));
  cam.x += (o.x - cam.x) * k; cam.y += (o.y - cam.y) * k;
  if (fundidoA > 0) fundidoA -= dt * 1.5;
  dibujar();
}
document.title = H.titulo;
ajustar(); portada(); saltarCamara(); requestAnimationFrame(bucle);
