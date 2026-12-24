// ============================================================
//  ISLA DE DOS  —  edita SOLO este archivo
//  Abre este archivo con el Bloc de notas, cambia los textos
//  entre comillas, guarda y recarga la página.
// ============================================================
window.HISTORIA = {
  titulo: "Isla de Dos",
  subtitulo: "Un juego de Dulce para Eric",

  // Quién camina por la isla: "el" o "ella". La otra persona espera en el mirador y firma la carta.
  juega: "el",
  ella: { nombre: "Dulce", pelo: "#5c3c36", corte: "hombros", lentes: "#3a2e34", kawaii: true, mono: true, camisa: "#b6d6f2", flores: "#6c9ccc", ropa: "#4a6a9a", piel: "#fcc8a4", retrato: "fotos/dulce.png" },
  el:   { nombre: "Eric", pelo: "#4c342e", corte: "fleco", kawaii: true, cuello: true, camisa: "#ccb898", ropa: "#48525f", piel: "#fcc8a4", retrato: "fotos/eric.png" },

  // Los 5 recuerdos, en el orden en que se visitan. "fecha" es la línea chica debajo del título.
  recuerdos: [
    { titulo: "Cachetitos inflados", fecha: "Nuestra especialidad",
      texto: "Me encanta inflar los cachetitos contigo.",
      foto: "fotos/1.jpg" },
    { titulo: "Ladrona de comida", fecha: "Lo confieso",
      texto: "Me encanta robarte comida cuando estás distraído.",
      foto: "fotos/2.jpg" },
    { titulo: "Concierto al volante", fecha: "Mi cantante favorito",
      texto: "Me encanta escucharte cantar mientras manejas.",
      foto: "fotos/3.jpg" },
    { titulo: "Todas nuestras citas", fecha: "Tú y yo",
      texto: "Me encanta pasar tiempo a tu lado, sentirme segura contigo y recordar todas las citas que hemos tenido.",
      foto: "fotos/4.jpg" },
    { titulo: "El día de mi carrera", fecha: "Gracias por estar",
      texto: "Gracias por acompañarme durante todo aquel día de mi carrera, por demostrarme que quieres estar presente en mis momentos importantes.",
      foto: "fotos/5.jpg" }
  ],

  // La carta del final. Cada línea entre comillas es un párrafo.
  carta: {
    para: "Eric",
    parrafos: [
      "Amor, no te imaginas lo feliz que soy de haberte escogido a ti como mi primer gran amor. A veces me pongo a pensar que ya pasaron dos años y se me hace muy poquito tiempo para todo lo que hemos vivido, para tantos recuerdos que hemos construido y para todas las cosas que todavía me gustaría compartir contigo.",
      "Me encanta robarte comida cuando estás distraído, inflar los cachetitos contigo y escucharte cantar mientras manejas. Me encanta pasar tiempo a tu lado, sentirme segura contigo y recordar todas las citas que hemos tenido. Gracias por acompañarme durante todo aquel día de mi carrera, por demostrarme que quieres estar presente en mis momentos importantes y por compartir conmigo tanto los días bonitos como aquellos en los que las cosas no salen como esperamos.",
      "Gracias por ser mi primer amor, por compartir tantas primeras veces conmigo y por aprender a amar a mi lado. No sé cuánto tiempo Dios me permita estar contigo, pero sí sé que me encantaría compartir una vida contigo, conocer el mundo a tu lado, descubrir lugares nuevos, vivir muchísimas aventuras y seguir creando recuerdos juntos.",
      "Ojalá la vida nos permita seguir eligiéndonos y que dentro de muchos años podamos mirar atrás y recordar todo lo que hemos vivido. No sabes lo feliz que me hace que hayas sido tú con quien compartí esta parte tan bonita de mi vida. Te amo muchísimo."
    ],
    firma: "Dulce",
    foto: "fotos/carta.jpg"
  }
};
