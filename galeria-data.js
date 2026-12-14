// =================================================================
// GALERÍA DE DIDNOTFINISH
// Una entrada por competición. Para rellenar una, edita sus campos:
//   thumb    -> foto de la miniatura, p. ej. "/images/galeria/cross-italica.jpg"
//              (déjalo en "" y se verá un hueco con el icono de cámara)
//   albumUrl -> enlace al álbum (déjalo en "" mientras no esté subido)
//   thumbPos -> (opcional) encuadre de la miniatura, p. ej. "50% 30%" (horizontal vertical)
//   acceso   -> "publico" (álbum abierto) o "privado" (enlace solo para quien lo tenga)
// =================================================================
export const GALERIA = [
  { slug: "donana-trail-maraton", date: "2026-11-07", kind: "Trail", andaluz: false,
    name: "Doñana Trail Maratón", place: "Doñana, Andalucía",
    thumb: "/images/galeria/donana-trail.jpg", thumbPos: "50% 35%",
    albumUrl: "https://photos.app.goo.gl/4kBoY1c2C9dyco3z5", acceso: "publico" },
  { slug: "cross-internacional-italica", date: "2026-11-08", kind: "Cross internacional", andaluz: false,
    name: "Cross Internacional de Itálica", place: "Santiponce, Sevilla",
    thumb: "/images/galeria/cross-italica.jpg", thumbPos: "50% 30%",
    albumUrl: "", acceso: "privado" },
  { slug: "cto-espana-cross-clubes", date: "2026-11-22", kind: "Campeonato de España", andaluz: false,
    name: "Cto. España Cross Clubes", place: "Atapuerca, Burgos",
    thumb: "/images/galeria/cto-espana-cross-clubes.jpg", thumbPos: "50% 72%",
    albumUrl: "/galeria/cto-espana-cross-clubes/", acceso: "privado" },
  { slug: "cto-andalucia-clubes-sub20", date: "2026-11-29", kind: "Atletismo andaluz", andaluz: true,
    name: "Cto. Andalucía Clubes Sub-20", place: "Antequera, Málaga",
    thumb: "/images/galeria/cto-andalucia-clubes-sub20.jpg", thumbPos: "50% 35%",
    albumUrl: "/galeria/cto-andalucia-clubes-sub20/", acceso: "publico" },
  { slug: "cto-andalucia-clubes-abs-1", date: "2026-12-12", kind: "Atletismo andaluz", andaluz: true,
    name: "Cto. Andalucía Clubes Abs. 1ª Div.", place: "Antequera, Málaga",
    thumb: "/images/galeria/cto-andalucia-clubes-abs-1.jpg", thumbPos: "50% 55%",
    albumUrl: "/galeria/cto-andalucia-clubes-abs-1/", acceso: "publico" },
  { slug: "cto-andalucia-clubes-abs-2", date: "2026-12-13", kind: "Atletismo andaluz", andaluz: true,
    name: "Cto. Andalucía Clubes Abs. 2ª Div.", place: "Antequera, Málaga",
    thumb: "/images/galeria/cto-andalucia-clubes-abs-2.jpg", thumbPos: "50% 40%",
    albumUrl: "/galeria/cto-andalucia-clubes-abs-2/", acceso: "publico" },
];
