# dsh-ota-review-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local de solo lectura y sin conexión

## Descripción general

`dsh-ota-review-check` es un complemento local sin conexión y de solo lectura para DeepSeek Harness (DSH) dirigido a equipos de operaciones hoteleras y atención al cliente. Lee registros de respuestas a reseñas en JSON o YAML y evalúa `rules/ota-review-check.yaml` (`OT-001`–`OT-007`) para verificar presencia de contenido/puntuación, fechas y responsables de respuesta, coherencia con plazos declarados (`replyDeadline`), orden cronológico, vocabulario institucional de categorías y unicidad de `reviewNo`.

> **Límite legal y de reglas de plataforma**: El artículo 39 de la Ley de Comercio Electrónico de China regula a los operadores de plataformas y no obliga a los comercios a responder reseñas. Este complemento no integra plazos SLA fijos ni evalúa sentimiento o calidad de redacción; las severidades tienen tope en `warn` o `info`.

![Tarjeta de herramientas dsh-ota-review-check](docs/assets/dsh-ota-review-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-ota-review-check
```

2. Ejecuta la muestra incluida (`samples/quickstart/input/OT-001-unsafe.json`) en chat o localmente:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Resumen esperado: `issueCount: 1` (`warn: 1`, `error: 0`, `info: 0`), `skippedCount: 1`.

![Captura de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Integridad de reseñas y respuestas (`OT-001`, `OT-002`, `OT-005`)**: Verifica que cada fila tenga `content` o `score`, que las filas respondidas incluyan `repliedAt` y que exista `replier` cuando la columna esté presente.
- **Cronología y plazos declarados (`OT-003`, `OT-004`)**: Comprueba que `repliedAt` no sea anterior a la fecha de reseña/estancia y valida `replyDeadline`; las fechas no analizables se reportan explícitamente.
- **Vocabulario de categorías y unicidad de ID (`OT-006`, `OT-007`)**: Valida categorías contra tu lista personalizada (vacía por defecto, reportada en `skipped`) y detecta duplicados en `reviewNo`.
- **Transparencia y cero efectos secundarios**: Columnas ausentes o listas sin configurar aparecen en `skipped`; sin red ni escritura en disco.

## Cómo funciona

![Diagrama de flujo dsh-ota-review-check](docs/assets/dsh-ota-review-check-flow-v5-light.svg)

Registra una única herramienta, `ota_review_check`, que aplica `OT-001`–`OT-007` sobre el registro JSON/YAML y devuelve `issues`, `skipped` y `warnings` estructurados.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros principales |
| --- | --- | --- |
| `ota_review_check` | Ejecutar verificaciones `OT-001`–`OT-007` sobre un registro de respuestas OTA | `file`, `material` |

Consulta [docs/configuration.md](docs/configuration.md) para el detalle completo. Los resultados se muestran mediante tarjetas estándar de DSH.

## Configuración

Las 5 claves del complemento (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se configuran en `cordis.yml` o parches de perfil; los parámetros de regla están en `rules/ota-review-check.yaml`. Detalles en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Solo lee archivos locales indicados por el usuario (`writes: []`, `network: false`, `external: []`).
- **Límite operativo**: Solo señala omisiones y conflictos de fechas en el registro; no juzga veracidad, tono ni cumplimiento formal de plataforma.
- **Sin SLA ni categorías predefinidas**: `OT-003` depende de `replyDeadline` y `OT-006` inicia vacío.
- **Formato de fecha**: Analiza `YYYY-MM-DD`, `YYYY/M/D` y `YYYY.M.D` (con hora opcional) sin conversión de zona horaria.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Ejecución**: Totalmente sin conexión en Windows / macOS / Linux

## Extensiones y uso avanzado

- **Configurar categorías**: Copia `rules/ota-review-check.yaml`, rellena `values` en `OT-006` y cárgalo con `rulesFile`.
- **Personalizar indicadores de respuesta**: Ajusta `conditionValues` en `OT-002` según tu exportación.

## Preguntas frecuentes

**P: Si `replyDeadline` está vacío, ¿el complemento supone 24 o 48 horas?**
R: No. Nunca asume plazos de plataforma y reporta `OT-003` en `skipped`.

**P: ¿Por qué los hallazgos llegan como máximo a `warn` / `info` sin `error`?**
R: Porque no se incluyen textos de reglas de plataforma y el art. 39 de la Ley de Comercio Electrónico obliga a plataformas, no a comercios.

**P: ¿Por qué se marca una fecha como `2026年3月15日`?**
R: Solo se aceptan formatos `2026-03-15`, `2026/3/15` y `2026.3.15` para evitar omisiones silenciosas.

## Ecosistema e interoperabilidad

`dsh-ota-review-check` pertenece a la familia PerryLink DSH y complementa a `dsh-review-reply-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

Licencia [Apache-2.0](LICENSE). Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md).
