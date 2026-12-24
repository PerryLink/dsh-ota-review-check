# dsh-ota-review-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,819** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-ota-review-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-ota-review-check` es un plugin local, sin conexión y de solo lectura de DeepSeek Harness (DSH) para equipos de operaciones hoteleras y atención al cliente. Lee un libro de respuestas a reseñas en línea en formato JSON o YAML (encabezado del establecimiento más una fila por reseña) y evalúa las reglas `OT-001` a `OT-007` de `rules/ota-review-check.yaml` para comprobar la integridad de contenido/puntuación, fechas y responsables de respuesta, coherencia con los plazos registrados en el libro, orden cronológico de fechas, catálogos internos de categorías de incidencias y unicidad de identificadores de reseña.

> **Límite legal y de reglas de plataforma**: El artículo 39 de la Ley de Comercio Electrónico de China vincula a los operadores de plataformas (sistema de reputación y prohibición de eliminar reseñas), sin imponer a los comercios la obligación legal de responder. Este plugin comprueba el cierre operativo del libro según las reglas de servicio de cada plataforma y la política interna —sin codificar plazos SLA ni juzgar el sentimiento o calidad de las respuestas— y limita la severidad máxima a `warn` o `info`.

![dsh-ota-review-check tool card screenshot](docs/assets/dsh-ota-review-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y activa el plugin en DSH:

```bash
dsh plugin --profile <name> add dsh-ota-review-check
```

2. Ejecuta el ejemplo rápido incluido (`samples/quickstart/input/OT-001-unsafe.json`) en el chat:

```text
Ejecuta esta comprobación con el ejemplo incluido e indícame cuántos problemas se detectaron y su nivel de severidad.
```

3. Para reproducir el resultado esperado sin conexión desde el directorio del repositorio:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Resumen esperado: `issueCount: 1` (`warn: 1`, `error: 0`, `info: 0`), `skippedCount: 1` (resultado completo en `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Capacidades principales

- **Integridad de reseñas y respuestas (`OT-001`, `OT-002`, `OT-005`)**: verifica que cada fila incluya `content` o `score`, que las filas marcadas como respondidas incluyan `repliedAt` y que las filas con columna de responsable informen `replier`.
- **Cronología y plazos declarados (`OT-003`, `OT-004`)**: confirma que `repliedAt` no sea anterior a la fecha de reseña/estancia (el mismo día cuenta como a tiempo) y comprueba la coherencia con `replyDeadline` registrado en el libro; las fechas no analizables se señalan explícitamente en lugar de omitirse en silencio.
- **Vocabulario institucional y unicidad de ID (`OT-006`, `OT-007`)**: valida las categorías de incidencia contra tu lista configurada `values` (vacía de fábrica y reportada en `skipped`) y detecta valores `reviewNo` duplicados (ignorando espacios).
- **`skipped` y `warnings` transparentes**: las columnas faltantes o listas no configuradas se reportan explícitamente en `skipped`, junto con advertencias `warnings` de análisis.
- **Sin conexión y solo lectura**: cero acceso a red, cero llamadas a modelos y cero modificaciones en los libros fuente.

## Cómo funciona

![dsh-ota-review-check workflow diagram](docs/assets/dsh-ota-review-check-flow-v5-light.svg)

El plugin registra una sola herramienta, `ota_review_check`. Carga un libro JSON o YAML conservando los encabezados originales, evalúa `OT-001`–`OT-007` de `rules/ota-review-check.yaml` y devuelve `issues` estructurados, entradas `skipped` con motivos y `warnings` de análisis.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros principales |
|---|---|---|
| `ota_review_check` | Ejecuta las comprobaciones `OT-001`–`OT-007` de cierre y cronología sobre un libro de reseñas OTA | `file`, `material` |

Consulta [docs/configuration.md](docs/configuration.md) para ver todas las claves, la tabla de 7 reglas, parámetros de reglas y formatos de fecha admitidos. El plugin se muestra en tarjetas estándar de DSH sin añadir paneles propios ni comandos de barra.

## Configuración

Las 5 claves del plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se ajustan en `cordis.yml` / parches de perfil. Los parámetros de regla (`conditionValues` de `OT-002` y `values` de `OT-006`) residen en `rules/ota-review-check.yaml`. Consulta [docs/configuration.md](docs/configuration.md) para los detalles completos.

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: solo lee archivos locales indicados por el usuario (`writes: []`, `network: false`, `external: []`). Sin red, sin llamadas a modelos y sin escrituras en disco.
- **Límite operativo**: señala únicamente omisiones internas y conflictos de fechas en el libro; no evalúa veracidad, mala fe, tono de respuesta ni cumplimiento formal de plataformas.
- **Sin SLA ni categorías precargadas**: `OT-003` usa únicamente la columna `replyDeadline` del libro y `OT-006` trae `values` vacío; ambos pasan a `skipped` si no se configuran.
- **Análisis de fechas**: usa hora local aceptando `YYYY-MM-DD`, `YYYY/M/D` y `YYYY.M.D` (con `HH:mm` opcional), sin conversión de zona horaria.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`
- **Ejecución**: local y sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Configurar categorías de incidencias**: copia `rules/ota-review-check.yaml`, completa `values` en `OT-006` con las categorías de tu organización y cárgalo mediante `rulesFile`.
- **Personalizar indicadores de respuesta**: ajusta `conditionValues` de `OT-002` (predeterminado `[是, Y, yes, true, 已回复, √]`) según tus exportaciones.

## FAQ

**P: Si `replyDeadline` está vacío, ¿el plugin asumirá un SLA de 24 o 48 horas?**
R: No. Los plazos varían según la plataforma, por lo que `OT-003` nunca supone días y se reporta explícitamente en `skipped` cuando falta `replyDeadline`.

**P: ¿Por qué los hallazgos se limitan a `warn` e `info` sin nivel `error`?**
R: No se incluyen textos de reglas de cada plataforma y la Ley de Comercio Electrónico vincula a las plataformas y no a los comercios; las protecciones en carga limitan `derived-from-principle` a `warn` y `institutional-configuration` a `info`.

**P: ¿Por qué se marca una fecha como `2026年3月15日`?**
R: El analizador acepta `2026-03-15`, `2026/3/15` o `2026.3.15` (con hora opcional) y reporta explícitamente las cadenas no analizables.

## Ecosistema e interoperabilidad

`dsh-ota-review-check` forma parte de la familia de plugins PerryLink DeepSeek Harness (99 plugins Apache-2.0) y complementa plugins de revisión de respuestas como [dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check). Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md). Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
