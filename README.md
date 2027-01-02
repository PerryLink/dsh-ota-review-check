# dsh-ota-review-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,819**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-ota-review-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-ota-review-check` 是一款面向酒店与门店运营、客服人员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的在线点评回复台账（门店表头加每条点评一行），依据随包规则库 `rules/ota-review-check.yaml`（`OT-001`–`OT-007`）逐行核对点评内容/评分齐备性、已回复点评的回复日期与回复人、台账自填回复期限与点评日期关系、回复日期先后、本机构问题分类口径以及点评编号唯一性，输出精确到行与栏的复核差异清单。

> **法律与平台规则边界提示**：《中华人民共和国电子商务法》第三十九条规制的是平台经营者（建立信用评价制度、不得删除评价），并无条款要求商家必须回复评价。本插件核对的是各平台服务规则与本机构内部点评管理口径下的台账闭环，不内置任何平台回复天数，也不对评价情感或回复质量作定性判断；规则严重级封顶 `warn` 或 `info`。

![dsh-ota-review-check 工具卡片截图](docs/assets/dsh-ota-review-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-ota-review-check
```

2. 在对话中使用随包快速体验样例（`samples/quickstart/input/OT-001-unsafe.json`）：

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. 如需在本地仓库目录离线复现预期结果，可执行：

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

预期摘要：`issueCount: 1`（`warn: 1`、`error: 0`、`info: 0`）、`skippedCount: 1`（完整结果见 `samples/quickstart/expected/result.json`）。

![快速上手运行截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **点评要素与回复闭环核对（`OT-001`、`OT-002`、`OT-005`）**：核对每条点评至少填写内容（`content`）或评分（`score`）之一；标记为已回复的行须填写回复日期（`repliedAt`）；带回复人列的行须填写回复人（`replier`）。
- **日期时序与自填期限核对（`OT-003`、`OT-004`）**：核对回复日期不早于点评/入住日期（同一天视为不晚于），并比对台账自填的回复期限（`replyDeadline`）与点评日期是否矛盾；按墙上时钟解析，无法解析的日期（如 `2026年3月15日`）单独报出。
- **机构分类口径与编号唯一性（`OT-006`、`OT-007`）**：支持按本机构自定义问题分类词表核对 `问题类型`（出厂留空并进入 `skipped`），并校验点评编号（`reviewNo`）在表内唯一（忽略空白字符）。
- **透明跳过与解析提示**：缺失 `replyDeadline`、`reviewNo` 或未配置分类词表时，相关规则显式进入 `skipped`；工具输出同时附带 `warnings` 上报解析期提示。
- **纯离线零副作用**：不联网、不调用模型、不修改源台账文件。

## 工作原理

![dsh-ota-review-check 工作流程图](docs/assets/dsh-ota-review-check-flow-v5-light.svg)

插件注册单个工具 `ota_review_check`。调用时读取 JSON/YAML 格式的点评回复台账，保留原始列名并按 `rules/ota-review-check.yaml` 逐条执行 `OT-001`–`OT-007`，返回结构化 `issues`（含行号、列名与说明）、`skipped` 清单与 `warnings`。

## 命令、工具与界面

| 工具名 | 作用 | 主要参数 |
|---|---|---|
| `ota_review_check` | 对在线点评回复台账执行 `OT-001`–`OT-007` 闭环与时序核对 | `file`、`material` |

完整插件配置键、7 条规则明细、规则级参数及日期格式要求详见 [docs/configuration.md](docs/configuration.md)。插件不新增独立面板或斜杠命令，结果通过 DSH 工具卡片展示。

## 配置

全部 5 个插件配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）均可在 `cordis.yml` / profile patch 中调整；规则级参数（如 `OT-002` 已回复取值列表与 `OT-006` 问题分类词表）保存在 `rules/ota-review-check.yaml` 中。完整配置表与示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **权限声明**：仅读取用户指定的本地台账文件（`writes: []`、`network: false`、`external: []`），不联网、不调用模型、不写盘。
- **业务与合规边界**：插件仅列出台账内部可逐条指认的缺漏与日期矛盾，不判断点评是否属实、是否属于恶意评价、回复措辞是否恰当或是否应申诉删除；也不代表平台规则合规判定。
- **不内置平台时限与分类词表**：`OT-003` 仅使用台账自带的 `replyDeadline` 列，`OT-006` 出厂词表为空，未配置前均归入 `skipped`。
- **日期格式限制**：仅解析 `YYYY-MM-DD`、`YYYY/M/D`、`YYYY.M.D` 及可选时分，不做时区换算。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`
- **运行方式**：纯本地离线，支持 Windows / macOS / Linux

## 扩展与进阶

- **配置本机构问题分类口径**：复制 `rules/ota-review-check.yaml`，为 `OT-006` 填入 `values: [卫生, 服务态度, 设施设备, 价格, 噪音, 预订与入住]`，再通过 `rulesFile` 加载。
- **自定义已回复状态词**：按门店表格习惯调整 `OT-002` 的 `conditionValues`（默认 `[是, Y, yes, true, 已回复, √]`）。

## FAQ

**Q：台账里「回复期限」整列为空，插件会自动按 24 小时或 48 小时判定超时吗？**
A：不会。不同平台的回复窗口各异，插件不内置任何天数，缺少 `replyDeadline` 时 `OT-003` 会显式进入 `skipped`。

**Q：为什么所有发现最高只到 `warn` / `info`，没有 `error`？**
A：因未附带各平台服务规则原文，且《电子商务法》第三十九条规范的是平台而非商家，加载期强制 `derived-from-principle` 封顶 `warn`、`institutional-configuration` 封顶 `info`。

**Q：日期写成 `2026年3月15日` 为什么会报错？**
A：日期解析器仅识别 `2026-03-15`、`2026/3/15`、`2026.3.15` 及可选时分，无法解析的中文日期会单独提示而不会静默跳过。

## 生态与互操作

`dsh-ota-review-check` 属于 PerryLink DeepSeek Harness 插件家族（99 个 Apache-2.0 插件），可与 [dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check) 等点评与回复质量核对插件配合使用。完整家族目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。问题排查见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，变更记录见 [CHANGELOG.md](CHANGELOG.md)，安全披露见 [SECURITY.md](SECURITY.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
