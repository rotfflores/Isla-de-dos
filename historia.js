// ============================================================
//  NUESTRA HISTORIA  —  edita SOLO este archivo
//  Abre este archivo con el Bloc de notas, cambia los textos
//  entre comillas, guarda y recarga la página.
//  Lo que ves aquí es un EJEMPLO para mostrar el juego.
// ============================================================
window.HISTORIA = {
  titulo: "Isla de Dos",
  subtitulo: "Un juego hecho para ti",

  // Quién camina por la isla: "ella" o "el". La otra persona espera en el mirador y firma la carta.
  juega: "ella",
  ella: { nombre: "Sofía", pelo: "#5c3c36", corte: "hombros", lentes: false, kawaii: true, mono: true, camisa: "#b6d6f2", flores: "#6c9ccc", ropa: "#4a6a9a", piel: "#fcc8a4" },
  el:   { nombre: "Mateo", pelo: "#4c342e", corte: "caballero", kawaii: true, cuello: true, camisa: "#ccb898", ropa: "#48525f", piel: "#fcc8a4" },

  // Los 5 recuerdos, en el orden en que se visitan. "fecha" es la línea chica debajo del título.
  // foto: copia tus fotos a la carpeta "fotos" con estos mismos nombres.
  recuerdos: [
    { titulo: "El día que nos conocimos", fecha: "Una tarde de lluvia",
      texto: "Nos tocó escondernos de la lluvia bajo el mismo paraguas. Me preguntaste la hora, aunque traías reloj. Desde ese día busco pretextos para quedarme.",
      foto: "fotos/1.jpg?v=2" },
    { titulo: "Nuestra primera cita", fecha: "Un domingo de paseo",
      texto: "Mi helado acabó en el suelo a los cinco minutos y me diste la mitad del tuyo sin pensarlo. Todavía no sabes cuánto me gustó ese detalle.",
      foto: "fotos/2.jpg?v=2" },
    { titulo: "El primer viaje", fecha: "Aquel verano",
      texto: "Nos equivocamos de camino y terminamos viendo el atardecer en una playa que no estaba en el plan. Fue lo mejor de todo el viaje.",
      foto: "fotos/3.jpg?v=2" },
    { titulo: "Cuando supe que te amaba", fecha: "Una noche sin nada especial",
      texto: "Estábamos en una banca, sin hablar, viendo las luces de la ciudad. Apoyaste la cabeza en mi hombro y entendí que no quería estar en otro lado.",
      foto: "fotos/4.jpg?v=2" },
    { titulo: "Lo que viene", fecha: "Siempre",
      texto: "Una casita con plantas que casi nunca vamos a regar, domingos de pan recién hecho y muchos viajes más. Todo eso, pero contigo.",
      foto: "fotos/5.jpg?v=2" }
  ],

  // La carta del final. Cada línea entre comillas es un párrafo.
  carta: {
    para: "Sofía",
    parrafos: [
      "Sofía, quería regalarte algo que no cupiera en una caja, así que te hice una isla. Cada farol que encendiste guarda un pedacito de lo que hemos vivido.",
      "Me gusta que te rías antes de terminar de contar el chiste, que guardes los boletos de todos lados y que me robes la cobija como si nada.",
      "Gracias por los días buenos y por quedarte en los difíciles. Contigo hasta hacer fila se vuelve un plan.",
      "Quiero seguir juntando recuerdos contigo, muchos más de los que caben en cinco faroles. Te quiero muchísimo."
    ],
    firma: "Mateo",
    foto: "fotos/carta.jpg?v=2"
  }
};
