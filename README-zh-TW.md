# dsh-ota-review-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛

## 簡介

`dsh-ota-review-check` 是一款面向飯店與門市營運、客服人員的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的線上評論回覆台帳，依據隨包規則庫 `rules/ota-review-check.yaml`（`OT-001`–`OT-007`）逐列核對評論內容/評分齊備性、已回覆評論的回覆日期與回覆人、自填回覆期限與評論日期關係、日期先後、問題分類詞表與評論編號唯一性，輸出精確到列與欄的複核差異清單。

> **法律與平台規則邊界提示**：《中華人民共和國電子商務法》第三十九條規制的是平台經營者，並無條款要求商家必須回覆評價。本外掛僅核對台帳閉環，不內建任何平台回覆天數，不對評價情感或回覆品質作定性判斷；嚴重級封頂 `warn` 或 `info`。

![dsh-ota-review-check 工具卡片截圖](docs/assets/dsh-ota-review-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-ota-review-check
```

2. 使用隨包快速體驗範例（`samples/quickstart/input/OT-001-unsafe.json`）在對話中執行檢查，或在本地倉庫離線複現：

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

預期摘要：`issueCount: 1`（`warn: 1`、`error: 0`、`info: 0`）、`skippedCount: 1`。

![快速上手執行截圖](docs/assets/quickstart.png)

## 核心能力

- **評論要素與回覆閉環（`OT-001`、`OT-002`、`OT-005`）**：核對每列至少填寫 `content` 或 `score`；已回覆列須填 `repliedAt`；含回覆人欄須填 `replier`。
- **日期時序與自填期限（`OT-003`、`OT-004`）**：核對回覆日期不早於評論/入住日期，並比對自填 `replyDeadline` 與評論日期；無法解析的日期單獨報出。
- **分類詞表與編號唯一性（`OT-006`、`OT-007`）**：支援自訂問題分類詞表（出廠留空進 `skipped`），並檢查 `reviewNo` 唯一性。
- **透明跳過與純離線唯讀**：缺欄或未設詞表均顯式進入 `skipped`，不聯網、不呼叫模型、不改寫原檔。

## 工作原理

![dsh-ota-review-check 工作流程圖](docs/assets/dsh-ota-review-check-flow-v5-light.svg)

外掛註冊單一工具 `ota_review_check`，讀取 JSON/YAML 台帳並依 `rules/ota-review-check.yaml` 執行 `OT-001`–`OT-007`，回傳結構化 `issues`、`skipped` 與 `warnings`。

## 命令、工具與介面

| 工具名 | 作用 | 主要參數 |
| --- | --- | --- |
| `ota_review_check` | 對線上評論回覆台帳執行 `OT-001`–`OT-007` 閉環與時序核對 | `file`、`material` |

詳見 [docs/configuration.md](docs/configuration.md)。結果透過 DSH 工具卡片展示，無獨立面板或斜線命令。

## 設定

全部 5 個外掛設定鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）皆可在 `cordis.yml` / profile patch 中調整；規則級參數位於 `rules/ota-review-check.yaml`。詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **權限宣告**：僅讀取使用者指定的本地台帳檔（`writes: []`、`network: false`、`external: []`），不寫盤、不聯網。
- **業務邊界**：僅列出台帳內部缺漏與日期矛盾，不判斷評論真偽、惡意與否或平台合規結論。
- **不內建時限與詞表**：`OT-003` 僅依台帳 `replyDeadline` 欄，`OT-006` 出廠詞表為空，未設定時進入 `skipped`。
- **日期格式**：按牆上時鐘解析 `YYYY-MM-DD`、`YYYY/M/D`、`YYYY.M.D` 及可選時分，不做時區換算。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行環境**：純本地離線，支援 Windows / macOS / Linux

## 擴充與進階

- **設定本機構問題分類詞表**：複製 `rules/ota-review-check.yaml`，為 `OT-006` 填入 `values`，透過 `rulesFile` 載入。
- **自訂已回覆狀態詞**：調整 `OT-002` 的 `conditionValues` 以符合門市匯出習慣。

## FAQ

**Q：若 `replyDeadline` 整欄為空，會自動按 24 或 48 小時判定逾時嗎？**
A：不會。外掛不內建任何天數，缺少 `replyDeadline` 時 `OT-003` 會顯式進入 `skipped`。

**Q：為何所有發現最高只到 `warn` / `info`，沒有 `error`？**
A：因未附帶平台原文且《電子商務法》第三十九條規範對象為平台而非商家，載入期強制封頂 `warn` / `info`。

**Q：為何 `2026年3月15日` 會報錯？**
A：解析器僅支援 `2026-03-15`、`2026/3/15`、`2026.3.15` 及可選時分，無法解析的字串會明確提示。

## 生態與互操作

`dsh-ota-review-check` 屬於 PerryLink DeepSeek Harness 外掛家族，可與 `dsh-review-reply-check` 搭配使用。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm run build
pnpm run check
```

依 [Apache-2.0](LICENSE) 授權條款開源。詳見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)、[CHANGELOG.md](CHANGELOG.md) 與 [SECURITY.md](SECURITY.md)。
