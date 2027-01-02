# dsh-ota-review-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Reines Offline-Nur-Lese-Plugin

## Überblick

`dsh-ota-review-check` ist ein lokales, schreibgeschütztes Offline-Plugin für DeepSeek Harness (DSH) für Hotelbetrieb und Kundenservice. Es prüft JSON- oder YAML-Bewertungsregister anhand von `rules/ota-review-check.yaml` (`OT-001`–`OT-007`) auf Vollständigkeit von Text/Bewertung, Antwortdatum und Bearbeiter, Konsistenz mit `replyDeadline`, Datumsreihenfolge, interne Kategorielisten und Eindeutigkeit von `reviewNo`.

> **Rechts- & Plattformgrenze**: Artikel 39 des chinesischen E-Commerce-Gesetzes richtet sich an Plattformbetreiber und verpflichtet Händler nicht zur Beantwortung von Bewertungen. Dieses Plugin enthält keine fest codierten SLA-Fristen und bewertet weder Stimmung noch Antwortqualität; Schweregrade sind auf `warn` oder `info` begrenzt.

![dsh-ota-review-check Tool-Karte](docs/assets/dsh-ota-review-check-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DSH installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-ota-review-check
```

2. Mitgeliefertes Beispiel (`samples/quickstart/input/OT-001-unsafe.json`) im Chat oder lokal ausführen:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Erwartete Zusammenfassung: `issueCount: 1` (`warn: 1`, `error: 0`, `info: 0`), `skippedCount: 1`.

![Schnellstart-Screenshot](docs/assets/quickstart.png)

## Kernfunktionen

- **Vollständigkeit von Bewertung & Antwort (`OT-001`, `OT-002`, `OT-005`)**: Prüft `content` oder `score`, `repliedAt` bei beantworteten Zeilen sowie `replier` bei vorhandener Bearbeiterspalte.
- **Chronologie & Fristen (`OT-003`, `OT-004`)**: Prüft, dass `repliedAt` nicht vor dem Bewertungs-/Aufenthaltsdatum liegt, und vergleicht `replyDeadline`; nicht lesbare Daten werden gemeldet.
- **Kategorieliste & ID-Eindeutigkeit (`OT-006`, `OT-007`)**: Prüft Kategorien gegen eigene `values` (standardmäßig leer → `skipped`) und erkennt doppelte `reviewNo`.
- **Transparentes `skipped` & keine Nebenwirkungen**: Fehlende Spalten erscheinen in `skipped`; kein Netzwerk, kein Schreibzugriff.

## Funktionsweise

![dsh-ota-review-check Ablaufdiagramm](docs/assets/dsh-ota-review-check-flow-v5-light.svg)

Registriert das einzelne Tool `ota_review_check`, das `OT-001`–`OT-007` auf JSON/YAML-Register anwendet und strukturierte `issues`, `skipped` und `warnings` zurückgibt.

## Befehle, Tools & Oberfläche

| Tool | Zweck | Hauptparameter |
| --- | --- | --- |
| `ota_review_check` | `OT-001`–`OT-007`-Prüfungen auf ein OTA-Bewertungsregister ausführen | `file`, `material` |

Details siehe [docs/configuration.md](docs/configuration.md). Ausgabe erfolgt über Standard-DSH-Tool-Karten.

## Konfiguration

Alle 5 Konfigurationsschlüssel (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) lassen sich in `cordis.yml` / Profil-Patches setzen; Regelparameter stehen in `rules/ota-review-check.yaml`. Siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Liest nur benutzerdefinierte lokale Dateien (`writes: []`, `network: false`, `external: []`).
- **Fachliche Grenze**: Meldet nur interne Registerlücken und Datumskonflikte; beurteilt weder Echtheit noch Antwortton.
- **Keine festen SLAs/Kategorien**: `OT-003` nutzt nur `replyDeadline`, `OT-006` startet leer.
- **Datumsformat**: Wall-Clock-Parsing für `YYYY-MM-DD`, `YYYY/M/D`, `YYYY.M.D` (optional `HH:mm`) ohne Zeitzonenumrechnung.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Laufzeit**: Vollständig offline unter Windows / macOS / Linux

## Erweiterungen & Fortgeschrittene Nutzung

- **Kategorien festlegen**: `rules/ota-review-check.yaml` kopieren, `values` für `OT-006` befüllen und über `rulesFile` laden.
- **Antwort-Statuswerte anpassen**: `conditionValues` in `OT-002` an eigene Exporte anpassen.

## FAQ

**F: Wird bei leerer `replyDeadline` automatisch 24 h oder 48 h angenommen?**
A: Nein. Es werden keine Fristen geraten; `OT-003` wird explizit unter `skipped` gemeldet.

**F: Warum ist die höchste Stufe `warn` / `info` ohne `error`?**
A: Plattformregeln liegen nicht im Wortlaut bei und Art. 39 E-Commerce-Gesetz bindet Plattformen statt Händler.

**F: Warum wird `2026年3月15日` beanstandet?**
A: Nur `2026-03-15`, `2026/3/15` und `2026.3.15` werden akzeptiert, damit unlesbare Daten nicht still übersprungen werden.

## Ökosystem & Interoperabilität

`dsh-ota-review-check` gehört zur PerryLink-DSH-Familie und ergänzt `dsh-review-reply-check`. Gesamtkatalog unter [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

Veröffentlicht unter [Apache-2.0](LICENSE). Siehe [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) und [SECURITY.md](SECURITY.md).
