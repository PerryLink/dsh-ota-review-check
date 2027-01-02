# dsh-ota-review-check 市场截图分镜（Screenshot Storyboard）

| 序号 | 画面主题 | 对应资产 | 画面重点 |
| --- | --- | --- | --- |
| 1 | 快速上手首图 | `docs/assets/quickstart.png` | 展示自带样例 `OT-001-unsafe.json` 的逐行核对摘要（`issueCount: 1`、`warn: 1`、`skippedCount: 1`） |
| 2 | 工具卡片截图 | `docs/assets/dsh-ota-review-check-tool-card-2026-12-13.png` | 展示 `ota_review_check` 在 DSH 工具卡片中的结构化差异清单与 `skipped` 展示 |
| 3 | 核查流程图 | `docs/assets/dsh-ota-review-check-flow-v5-light.svg` | 展示 JSON/YAML 点评台账加载、`OT-001`–`OT-007` 规则执行与只读输出链路 |

## 脱敏与合规要求

- 截图与样例仅使用随包公开合成台账（`samples/quickstart/input/OT-001-unsafe.json`），不含真实住客姓名、手机号或门店订单隐私。
- 明确保留《电子商务法》第三十九条边界提示、不内置平台回复天数及 `warn`/`info` 严重级封顶声明。
