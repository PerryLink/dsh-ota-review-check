# dsh-ota-review-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン読み取り専用プラグイン

## 概要

`dsh-ota-review-check` はホテル・店舗運営およびカスタマーサポート向けのオフライン読み取り専用 DeepSeek Harness（DSH）プラグインです。JSON または YAML 形式のオンライン口コミ返信台帳を読み込み、`rules/ota-review-check.yaml`（`OT-001`–`OT-007`）に基づき本文／スコアの有無、返信日と担当者、台帳記載の返信期限と日付整合性、問題カテゴリ語彙、口コミ番号の一意性を行・列単位で検証します。

> **法的・プラットフォーム規約上の境界**：中国電子商取引法第 39 条はプラットフォーム事業者を対象としており、事業者に返信義務を課すものではありません。本プラグインはプラットフォーム固有の返信日数を内蔵せず、感情や返信品質の定性評価も行いません。重大度は `warn` または `info` が上限です。

![dsh-ota-review-check ツールカード](docs/assets/dsh-ota-review-check-tool-card-2026-12-13.png)

## クイックスタート

1. DSH にプラグインをインストールして有効化します：

```bash
dsh plugin --profile <name> add dsh-ota-review-check
```

2. 同梱サンプル（`samples/quickstart/input/OT-001-unsafe.json`）でチャット実行するか、ローカルで再現します：

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

期待サマリー：`issueCount: 1`（`warn: 1`、`error: 0`、`info: 0`）、`skippedCount: 1`。

![クイックスタート実行画面](docs/assets/quickstart.png)

## 主な機能

- **口コミ要素・返信クローズ検証（`OT-001`, `OT-002`, `OT-005`）**：各行に `content` または `score` があること、返信済み行に `repliedAt`、担当者列に `replier` があることを確認します。
- **日付整合性と自己申告期限（`OT-003`, `OT-004`）**：返信日が投稿／宿泊日より前でないこと、台帳記載の `replyDeadline` との整合性を確認し、解析不能な日付は明示報告します。
- **カテゴリ語彙と ID 一意性（`OT-006`, `OT-007`）**：組織独自のカテゴリ語彙（初期値は空で `skipped`）と `reviewNo` の重複を検査します。
- **透明な `skipped` と完全オフライン**：欠損列や未設定語彙は明示的に `skipped` に入り、ネットワーク通信やファイル変更は行いません。

## 動作の仕組み

![dsh-ota-review-check ワークフロー図](docs/assets/dsh-ota-review-check-flow-v5-light.svg)

単一ツール `ota_review_check` を登録し、JSON/YAML 台帳に `OT-001`–`OT-007` を適用して構造化 `issues`、`skipped`、`warnings` を返します。

## コマンド・ツール・UI

| ツール | 役割 | 主なパラメータ |
| --- | --- | --- |
| `ota_review_check` | オンライン口コミ返信台帳に対し `OT-001`–`OT-007` を実行 | `file`, `material` |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。結果は標準 DSH ツールカードに表示されます。

## 設定

全 5 つの設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）は `cordis.yml` / プロファイルパッチで設定可能です。ルールパラメータは `rules/ota-review-check.yaml` にあります。詳細は [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **権限**：ユーザー指定のローカル台帳のみ読み取り（`writes: []`、`network: false`、`external: []`）。
- **業務境界**：台帳内の欠損や日付矛盾のみを抽出し、口コミの真偽・悪意・返信文面の是非は判定しません。
- **SLA・語彙の非内蔵**：`OT-003` は台帳の `replyDeadline` 列のみを使用し、`OT-006` は初期空リストです。
- **日付形式**：ウォールクロック基準で `YYYY-MM-DD`、`YYYY/M/D`、`YYYY.M.D`（任意で時分）を解析し、タイムゾーン変換は行いません。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **動作環境**：完全オフライン（Windows / macOS / Linux）

## 拡張と応用

- **自社カテゴリ語彙の設定**：`rules/ota-review-check.yaml` を複製して `OT-006` の `values` を設定し、`rulesFile` で読み込みます。
- **返信済みステータス語の調整**：店舗フォーマットに合わせて `OT-002` の `conditionValues` を変更できます。

## FAQ

**Q：`replyDeadline` 列が空の場合、24 時間や 48 時間で自動判定されますか？**
A：いいえ。プラットフォームごとの日数は内蔵せず、`OT-003` は明示的に `skipped` になります。

**Q：なぜ `error` がなく `warn` / `info` が上限なのですか？**
A：プラットフォーム規約原文を同梱しておらず、電子商取引法第 39 条はプラットフォーム向け規定のため、ロード時に上限を強制しています。

**Q：`2026年3月15日` のような日付が警告されるのはなぜですか？**
A：`2026-03-15`、`2026/3/15`、`2026.3.15` 形式のみをサポートしており、解析不能な日付を黙ってスキップしないためです。

## エコシステムと相互運用

`dsh-ota-review-check` は PerryLink DSH プラグイン群の一部であり、`dsh-review-reply-check` と併用できます。一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。[TROUBLESHOOTING.md](TROUBLESHOOTING.md)、[CHANGELOG.md](CHANGELOG.md)、[SECURITY.md](SECURITY.md) も参照してください。
