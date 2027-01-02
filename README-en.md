# dsh-ota-review-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,819** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-ota-review-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-ota-review-check` is an offline, local read-only DeepSeek Harness (DSH) plugin for hospitality operations and customer-service teams. It reads a JSON or YAML online-review reply ledger (property header plus one row per review) and evaluates rules `OT-001` through `OT-007` in `rules/ota-review-check.yaml` to verify review content/score presence, reply dates and responders for replied rows, consistency against ledger-recorded reply deadlines, date ordering, institutional issue-category vocabularies, and review ID uniqueness.

> **Legal & Platform Rule Boundary**: Article 39 of China's E-Commerce Law binds platform operators (requiring rating systems and prohibiting deletion of consumer reviews) rather than obligating merchants to reply. This plugin checks ledger closure against platform service rules and internal policies—never hardcoding platform SLA windows or judging sentiment/reply quality—and caps severities at `warn` or `info`.

![dsh-ota-review-check tool card screenshot](docs/assets/dsh-ota-review-check-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DSH:

```bash
dsh plugin --profile <name> add dsh-ota-review-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/OT-001-unsafe.json`)*


2. Run the bundled quickstart sample (`samples/quickstart/input/OT-001-unsafe.json`) in chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. To reproduce the expected output offline from the repository directory:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Expected summary: `issueCount: 1` (`warn: 1`, `error: 0`, `info: 0`), `skippedCount: 1` (full output in `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Core Capabilities

- **Review & reply completeness (`OT-001`, `OT-002`, `OT-005`)**: Verifies every review row includes `content` or `score`, rows marked replied include `repliedAt`, and rows with a responder column populate `replier`.
- **Chronology & self-declared deadline checks (`OT-003`, `OT-004`)**: Confirms `repliedAt` is not earlier than review/check-in date (same day counts as on time) and checks consistency with ledger-provided `replyDeadline`; unparseable dates are flagged explicitly rather than skipped silently.
- **Institutional category vocabulary & ID uniqueness (`OT-006`, `OT-007`)**: Validates issue categories against your configured `values` list (empty by default, reporting under `skipped`) and detects duplicate `reviewNo` values (ignoring whitespace).
- **Transparent `skipped` & `warnings`**: Missing columns or unconfigured allowlists report explicitly in `skipped`, accompanied by parse-stage `warnings`.
- **Offline & read-only**: Zero network access, zero model calls, and zero modifications to source ledgers.

## How It Works

![dsh-ota-review-check workflow diagram](docs/assets/dsh-ota-review-check-flow-v5-light.svg)

The plugin registers a single tool, `ota_review_check`. It loads a JSON or YAML review ledger while preserving original column headers, evaluates `OT-001`–`OT-007` from `rules/ota-review-check.yaml`, and returns structured `issues`, `skipped` entries with reasons, and parse `warnings`.

## Commands, Tools & UI

| Tool | Purpose | Key Parameters |
|---|---|---|
| `ota_review_check` | Run `OT-001`–`OT-007` closure and date-consistency checks on an OTA review ledger | `file`, `material` |

See [docs/configuration.md](docs/configuration.md) for all plugin keys, the 7-rule table, rule parameters, and supported date formats. The plugin renders through standard DSH tool cards without adding custom UI panels or slash commands.

## Configuration

All 5 plugin keys (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) can be set in `cordis.yml` / profile patches. Rule-level parameters (`OT-002` `conditionValues` and `OT-006` `values`) live in `rules/ota-review-check.yaml`. See [docs/configuration.md](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Reads only user-specified local ledger files (`writes: []`, `network: false`, `external: []`). Makes no network requests, calls no models, and writes nothing to disk.
- **Operational boundary**: Surfaces internal ledger gaps and date conflicts only; it does not evaluate review truthfulness, malicious intent, reply tone, or platform compliance.
- **No hardcoded SLAs or categories**: `OT-003` uses only the ledger's `replyDeadline` column and `OT-006` ships with an empty `values` list; both report under `skipped` when unset.
- **Date parsing**: Uses wall-clock parsing accepting `YYYY-MM-DD`, `YYYY/M/D`, and `YYYY.M.D` (with optional `HH:mm`), without timezone conversion.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Runtime**: Fully offline local execution on Windows, macOS, and Linux

## Extensions & Advanced Usage

- **Configure issue categories**: Copy `rules/ota-review-check.yaml`, populate `values` for `OT-006` with your hospitality categories, and load via `rulesFile`.
- **Customize replied-status markers**: Adjust `OT-002`'s `conditionValues` (default `[是, Y, yes, true, 已回复, √]`) to match your export conventions.

## FAQ

**Q: If `replyDeadline` is blank, will the plugin assume a 24-hour or 48-hour SLA?**
A: No. Platform reply windows vary, so `OT-003` never guesses a day count and explicitly reports itself under `skipped` when `replyDeadline` is empty.

**Q: Why are findings capped at `warn` and `info` with no `error` level?**
A: Platform service-rule texts are not bundled and China's E-Commerce Law binds platforms rather than merchants; load-time guards cap `derived-from-principle` at `warn` and `institutional-configuration` at `info`.

**Q: Why was a date like `2026年3月15日` flagged?**
A: The wall-clock parser accepts `2026-03-15`, `2026/3/15`, or `2026.3.15` (with optional time) and flags unparseable strings explicitly.

## Ecosystem & Interoperability

`dsh-ota-review-check` is part of the PerryLink DeepSeek Harness plugin family (99 Apache-2.0 plugins) and complements review-response plugins such as [dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check). See the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), and [SECURITY.md](SECURITY.md) for more details. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
