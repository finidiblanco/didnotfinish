// =================================================================
// FICHAS DE ATLETAS Y CLUBES
// Alimenta /atletas/ y /clubes/. Cada ficha se rellena SOLA a partir de
// lo que ya has publicado: las frases de tus crónicas donde aparece, las
// filas de tablas de resultados y los récords de Andalucía que ostenta.
// No se inventa nada: si un nombre no sale en ninguna crónica ni récord,
// su ficha no se crea.
//
// Para añadir una ficha nueva basta con añadir una línea aquí y ejecutar
//   node scripts/generate-pages.mjs
//
// Campos:
//   slug     -> dirección de la ficha (/atletas/<slug>/)
//   name     -> nombre que se muestra
//   aliases  -> formas en que aparece en el texto (cualquiera vale)
//   regex    -> (opcional) expresión regular extra, para casos como "Unicaja"
//              sin confundir con otro club
//   fotos    -> (opcional) fotos propias: [{ src, alt, album }]
//
// PRIVACIDAD: solo hay fichas de atletas adultos con trayectoria pública
// (récords y resultados de élite). Las frases que mencionan categorías de
// base (sub-12 a sub-18) o años de nacimiento 2008-2010 se descartan solas.
// No crees fichas de menores.
// =================================================================
export const ATLETAS = [
  { slug: "carolina-robles", name: "Carolina Robles", aliases: ["Carolina Robles"] },
  { slug: "maria-forero", name: "María Forero", aliases: ["María Forero", "Maria Forero"] },
  { slug: "nazha-machrouh", name: "Nazha Machrouh", aliases: ["Nazha Machrouh"] },
  { slug: "nabil-sebbar", name: "Nabil Sebbar", aliases: ["Nabil Sebbar"] },
  { slug: "zakaria-boufaljat", name: "Zakaria Boufaljat", aliases: ["Zakaria Boufaljat"] },
  { slug: "ignacio-fontes", name: "Ignacio Fontes", aliases: ["Ignacio Fontes"] },
  { slug: "una-stancev", name: "Una Stancev", aliases: ["Una Stancev"] },
  { slug: "alba-borrero", name: "Alba Borrero", aliases: ["Alba Borrero"] },
  { slug: "ana-estrella-de-leon", name: "Ana Estrella de León", aliases: ["Ana Estrella de León", "Ana Estrella De León"] },
  { slug: "alba-lobato", name: "Alba Lobato", aliases: ["Alba Lobato"] },
  { slug: "laura-aguilera", name: "Laura Aguilera", aliases: ["Laura Aguilera"] },
  { slug: "valme-prado", name: "Valme Prado", aliases: ["Valme Prado"] },
  { slug: "wayra-romero", name: "Wayra Romero", aliases: ["Wayra Romero"] },
  { slug: "claudia-estevez", name: "Claudia Estévez", aliases: ["Claudia Estévez"] },
  { slug: "antonio-santana", name: "Antonio Santana", aliases: ["Antonio Santana"] },
  { slug: "alberto-gonzalez", name: "Alberto González", aliases: ["Alberto González"] },
  { slug: "borja-vivas", name: "Borja Vivas", aliases: ["Borja Vivas"] },
  { slug: "isidro-leyva", name: "Isidro Leyva", aliases: ["Isidro Leyva"] },
  { slug: "francisco-javier-fernandez-pelaez", name: "Francisco J. Fernández Peláez", aliases: ["Francisco J. Fernández Peláez", "Fernández Peláez"] },
  { slug: "carlos-rojas", name: "Carlos Rojas", aliases: ["Carlos Rojas"] },
];

export const CLUBES = [
  { slug: "trops-cueva-de-nerja", name: "Trops-Cueva de Nerja", aliases: ["Trops-Cueva de Nerja", "Cueva de Nerja"], regex: "\\bTrops\\b" },
  { slug: "unicaja-jaen-paraiso-interior", name: "Unicaja Jaén Paraíso Interior", aliases: ["Unicaja Jaén Paraíso Interior", "Unicaja Jaén"], regex: "\\bUnicaja\\b(?! Atletismo)" },
  { slug: "trotasierra-hornachuelos", name: "Trotasierra Hornachuelos", aliases: ["Trotasierra Hornachuelos", "Trotasierra", "Atletismo Hornachuelos"] },
  { slug: "cordoba-patrimonio", name: "Córdoba Patrimonio C.A.C.", aliases: ["Córdoba Patrimonio"] },
  { slug: "bahia-de-algeciras", name: "Bahía de Algeciras", aliases: ["Bahía de Algeciras", "Bahía Algeciras"] },
  { slug: "juventud-atletismo-granada", name: "Juventud Atletismo Granada", aliases: ["Juventud Atletismo Granada", "Granada Joven", "Juventud Granada"] },
  { slug: "chapin-jerez", name: "Chapín Jerez", aliases: ["Chapín Jerez"] },
  { slug: "san-juan-de-aznalfarache", name: "San Juan de Aznalfarache", aliases: ["San Juan de Aznalfarache", "San Juan Aznalfarache"] },
  { slug: "olimpo-cadiz", name: "Polideportivo Olimpo Cádiz", aliases: ["Polideportivo Olimpo Cádiz", "Olimpo Cádiz"] },
  { slug: "delsur-coop-la-palma", name: "DELSUR Coop La Palma", aliases: ["DELSUR Coop La Palma", "Coop La Palma"], regex: "\\bDelsur\\b" },
  { slug: "atletica-benalmadena", name: "Atlética Benalmádena", aliases: ["Atlética Benalmádena"] },
  { slug: "surco-lucena", name: "CD Surco Lucena", aliases: ["Surco Lucena"] },
  { slug: "atletismo-maracena", name: "Atletismo Maracena", aliases: ["Atletismo Maracena", "Maracena"] },
  { slug: "camagc-atletismo", name: "Camagc Atletismo", aliases: ["Camagc"] },
];
