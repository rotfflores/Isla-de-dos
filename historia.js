// ============================================================
//  NUESTRA HISTORIA  —  edita SOLO este archivo
//  Abre este archivo con el Bloc de notas, cambia los textos
//  entre comillas, guarda y recarga la página.
// ============================================================
window.HISTORIA = {
  titulo: "Nuestra historia",
  subtitulo: "Un juego hecho para ti",

  // Quién juega (la persona que recibe el regalo)
  ella: { nombre: "Mi amor", pelo: "#6b3421", largo: true,  ropa: "#4f6b3a" },
  // Quién la espera en el mirador (tú)
  el:   { nombre: "Yo",      pelo: "#3a2218", largo: false, ropa: "#3f5a46" },

  // Los 5 recuerdos, en el orden en que se visitan.
  // foto: copia tus fotos a la carpeta "fotos" con estos mismos nombres.
  recuerdos: [
    { titulo: "El día que nos conocimos", fecha: "Escribe la fecha",
      texto: "Cuenta aquí cómo se conocieron: dónde estaban, qué pensaste al verla y qué fue lo primero que se dijeron.",
      foto: "fotos/1.jpg" },
    { titulo: "Nuestra primera cita", fecha: "Escribe la fecha",
      texto: "Cuenta a dónde fueron, qué comieron, qué salió mal y por qué aun así fue perfecta.",
      foto: "fotos/2.jpg" },
    { titulo: "El primer viaje", fecha: "Escribe la fecha",
      texto: "Cuenta ese viaje o salida que siempre recuerdan y la anécdota que todavía los hace reír.",
      foto: "fotos/3.jpg" },
    { titulo: "Cuando supe que te amaba", fecha: "Escribe la fecha",
      texto: "Cuenta el momento exacto en que te diste cuenta. Los detalles pequeños son los que más emocionan.",
      foto: "fotos/4.jpg" },
    { titulo: "Lo que viene", fecha: "Siempre",
      texto: "Cuenta un sueño o un plan que quieras cumplir a su lado.",
      foto: "fotos/5.jpg" }
  ],

  // La carta del final. Cada línea entre comillas es un párrafo.
  carta: {
    para: "ti",
    parrafos: [
      "Mi amor, me cuesta poner en palabras todo lo que siento por ti, así que preferí construirte una isla entera.",
      "Cada farol que encendiste es un pedacito de nosotros. Gracias por cada risa, cada abrazo y cada día compartido.",
      "Si pudiera volver atrás, te elegiría otra vez, sin pensarlo dos veces.",
      "Te amo. <3"
    ],
    firma: "Con todo mi corazón",
    foto: "fotos/carta.jpg"
  }
};
