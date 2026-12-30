# Auditoría y orden de U-QUIZ

## Resultado

La copia de producción conserva la estructura que espera GitHub Pages: las páginas HTML quedan en la raíz y los recursos siguen en `Datos`, `assets`, `Camisetas` y `escudos-clubes`. No moví esas rutas porque los enlaces y scripts dependen de ellas.

## Verificaciones

- Se conservaron las 10 páginas HTML operativas.
- Los recursos locales detectados en páginas, estilos y scripts están presentes; las únicas referencias que no son rutas físicas son valores construidos dinámicamente desde JavaScript.
- El service worker precarga 74 recursos y todos existen en esta copia.
- Los datos de partidos permanecen en `Datos/PARTIDOS.JS`; los estadios confirmados en `Datos/ESTADIOS_CONFIRMADOS.JS`.
- El service worker usa una nueva versión de caché para renovar los archivos al publicar.

## Separado de producción

Se dejaron fuera del paquete publicable la página de prueba de camisetas, dos imágenes sin referencias, el ZIP de escudo de Magallanes, el ZIP antiguo del service worker, la hoja de estilo antigua sin uso, y los informes/copia de respaldo de auditoría. Estos materiales no participan en el funcionamiento de la app y no deben subirse con la versión de producción.

## Estructura

- Raíz: páginas y navegación de la PWA.
- `Datos`: base de partidos y equivalencias de estadios.
- `assets`: iconos, marca y fondos compartidos.
- `Camisetas`: imágenes históricas que carga el juego.
- `escudos-clubes`: escudos que carga la ficha de partidos.

## Peso

La copia de producción queda en torno a 174 MB. El peso principal está en las imágenes de camisetas y fondos; no las convertí ni reduje para conservar su aspecto. Una optimización visual de esas imágenes podría bajar bastante el peso en una siguiente etapa.

La carpeta original no se modificó; esta copia limpia permite reemplazar/publicar sin perder archivos de revisión.
