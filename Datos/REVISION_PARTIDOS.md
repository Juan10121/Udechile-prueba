# Auditoría de PARTIDOS.JS

Archivo revisado: 1387 partidos. Revisión automática de forma y coherencia interna; no equivale a cotejar cada registro con un acta oficial.

## Estado estructural

- Los 1.387 registros tienen el mismo esquema de 22 campos.
- Fechas inválidas: 0.
- Marcadores no enteros o negativos: 0.
- Duplicados exactos por fecha, equipos y marcador: 0.
- Partidos sin URL en fuente: 401.
- Los otros 986 apuntan a chuncho.com, un archivo de referencia; eso por sí solo no certifica que se cotejaron con una fuente oficial.

## Corrección confirmada aplicada

Siete encuentros etiquetados Copa Libertadores 2010 tenían la fecha con año 2009. Corregí solo el año de fechaPartido a 2010; se conservaron día, mes, marcador, rivales y temporada. El archivo [de Libertadores de Chuncho](https://chuncho.com/LaUlib.html) presenta esas llaves dentro de la campaña 2010 y registra sus fechas de 2010. El partido Guadalajara–U también aparece fechado 27 de julio de 2010 en el [comunicado oficial de Chivas](https://www.chivasdecorazon.com.mx/es/noticias/9863/boletinmedico).

## Elementos para revisión manual

- 16 registros tienen distinto número de goleadoresU y goles de la U. Esto señala detalle de goleadores incompleto o un dato por confirmar, no demuestra que el marcador sea incorrecto.
- 11 registros caen en el año calendario siguiente al año inicial de temporada. Hay casos esperables: Copa Chile 2019 disputada en enero 2020 y Campeonato 2020 extendido a enero/febrero 2021.
- 14 registros guardan el minuto como texto. Los valores 45+N son tiempo añadido válido y se mantienen legibles; actualicé el filtro para incluirlos usando el minuto efectivo (por ejemplo, 45+3 entra como minuto 48). “13 segundos” se interpreta como minuto 1 para el filtro y sigue marcado para revisión de la fuente.
- 401 registros no tienen URL de fuente. Estos son la prioridad para cotejo partido por partido.

La lista registro por registro está en PARTIDOS_REVISION_MANUAL.csv.
