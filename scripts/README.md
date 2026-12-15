# Generador de páginas

`generate-pages.mjs` crea las páginas estáticas con dirección propia (buenas para Google) a partir de lo que ya hay en la web. No necesita instalar nada (solo Node 18 o superior).

```
node scripts/generate-pages.mjs
```

| Genera | A partir de |
| --- | --- |
| `/records/` | tablas de récords de `index.html` |
| `/calendario/` | calendario de `index.html` + `resultados-data.js` |
| `/resultados/` y `/resultados/<slug>/` | `resultados-data.js` + crónicas de `news-data.js` |
| `/atletas/`, `/clubes/` y cada ficha | `fichas-data.js` + crónicas + récords |
| `sitemap.xml`, `robots.txt`, `fichas.json` | todo lo anterior |

## Flujo al publicar una crónica nueva
1. Añade la noticia en `news-data.js` y, si es una competición nueva, su bloque en `resultados-data.js`.
2. Si hay atletas o clubes nuevos que merezcan ficha, añádelos en `fichas-data.js`.
3. Ejecuta `node scripts/generate-pages.mjs` y sube los cambios (incluidos los archivos generados).

Las tablas de récords y el calendario se siguen editando en `index.html`; las páginas `/records/` y `/calendario/` se rehacen solas al volver a ejecutar el script.
