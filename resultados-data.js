// =================================================================
// COMPETICIONES DE DIDNOTFINISH
// Alimenta /resultados/, /calendario/ y los enlaces de las fichas.
// Una entrada por competición. Para añadir una nueva:
//   1. Añade aquí su bloque (slug propio, fecha ISO, crónica...).
//   2. Ejecuta:  node scripts/generate-pages.mjs
//   3. Sube los cambios a una rama y abre la solicitud de cambios.
// Campos:
//   cronica  -> slug de la crónica en news-data.js (de ella salen las tablas de resultados)
//   extra    -> otros slugs de noticias de la misma competición (se enlazan como "más")
//   previa   -> slug de la previa
//   galeria  -> ruta del álbum propio, p. ej. "/galeria/cto-andalucia-clubes-sub20/"
//   albumExterno -> enlace a un álbum externo (Google Fotos...)
//   actas    -> ruta a un PDF oficial dentro de /documents/
// =================================================================
export const COMPETICIONES = [
  { slug: "cto-andalucia-clubes-abs-2-div-2026", date: "2026-12-13", kind: "Atletismo andaluz", andaluz: true,
    name: "Cto. Andalucía Clubes Absoluto 2ª División", place: "Antequera, Málaga",
    cronica: "cronica-andaluz-clubes-absoluto-2-division-short-track-2026",
    previa: "previa-campeonato-andalucia-clubes-short-track-2026",
    galeria: "/galeria/cto-andalucia-clubes-abs-2/" },
  { slug: "cto-andalucia-clubes-abs-1-div-2026", date: "2026-12-12", kind: "Atletismo andaluz", andaluz: true,
    name: "Cto. Andalucía Clubes Absoluto 1ª División", place: "Antequera, Málaga",
    cronica: "cronica-andaluz-clubes-absoluto-1-division-short-track-2026",
    previa: "previa-campeonato-andalucia-clubes-short-track-2026",
    galeria: "/galeria/cto-andalucia-clubes-abs-1/" },
  { slug: "cto-andalucia-clubes-sub20-2026", date: "2026-11-29", kind: "Atletismo andaluz", andaluz: true,
    name: "Cto. Andalucía Clubes Sub-20", place: "Antequera, Málaga",
    cronica: "cronica-campeonato-andalucia-clubes-sub20-short-track-2026",
    previa: "previa-campeonato-andalucia-clubes-sub20",
    galeria: "/galeria/cto-andalucia-clubes-sub20/" },
  { slug: "cto-espana-cross-clubes-atapuerca-2026", date: "2026-11-22", kind: "Campeonato de España", andaluz: false,
    name: "Cto. España Cross Clubes · Cross de Atapuerca", place: "Atapuerca, Burgos",
    cronica: "cronica-atapuerca-2026",
    previa: "previa-cross-atapuerca-2026-campeonato-espana-clubes" },
  { slug: "cross-internacional-soria-2026", date: "2026-11-15", kind: "Cross internacional", andaluz: false,
    name: "Cross Internacional de Soria", place: "Valonsadero, Soria",
    cronica: "cronica-cross-soria-2026",
    previa: "previa-cross-soria-2026" },
  { slug: "cross-internacional-italica-2026", date: "2026-11-08", kind: "Cross internacional", andaluz: false,
    name: "Cross Internacional de Itálica", place: "Santiponce, Sevilla",
    cronica: "cronica-cross-italica-2026",
    previa: "la-previa-al-cross-de-italica-2026" },
  { slug: "donana-trail-maraton-2026", date: "2026-11-07", kind: "Trail", andaluz: false,
    name: "Doñana Trail Maratón", place: "Doñana, Andalucía",
    albumExterno: "https://photos.app.goo.gl/4kBoY1c2C9dyco3z5" },
  { slug: "cto-andalucia-cross-clubes-cartama-2026", date: "2026-11-01", kind: "Cross por clubes", andaluz: true,
    name: "Cto. Andalucía de Cross por Clubes", place: "Cártama, Málaga",
    cronica: "cross-clubes-andalucia-cartama-2026" },
  { slug: "cto-espana-absoluto-malaga-2026", date: "2026-07-24", kind: "Campeonato de España", andaluz: false,
    name: "Cto. España Absoluto de atletismo", place: "Estadio Ciudad de Málaga",
    cronica: "campeonato-espana-atletismo-malaga-2026",
    extra: ["andalucia-11-medallas-malaga-2026"] },
];
