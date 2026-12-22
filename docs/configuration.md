# dsh-ota-review-check 配置与规则参考

本文档汇总 `dsh-ota-review-check` 的插件配置键、规则级参数、7 条内置规则明细及台账格式契约。

## 插件配置键（`src/config.ts`）

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/ota-review-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 要停用的规则 ID 列表；停用规则会列入 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-ota-review-check
      name: dsh-ota-review-check
      config:
        disabledRules: [OT-007]
        skipNotes: 本机构 2026 年点评管理办法
        timeoutMs: 60000
```

## 内置规则清单（`rules/ota-review-check.yaml`）

| 规则 ID | 核对内容 | 严重级 | 依据类型 |
|---|---|---|---|
| `OT-001` | 每条点评至少填写内容（`content`）或评分（`score`）之一 | `warn` | `derived-from-principle` |
| `OT-002` | 已回复的点评填写回复日期（`repliedAt`） | `info` | `institutional-configuration` |
| `OT-003` | 台账自填回复期限（`replyDeadline`）与点评日期不矛盾 | `info` | `institutional-configuration` |
| `OT-004` | 回复日期不早于点评/入住日期（同一天视为不晚于） | `info` | `institutional-configuration` |
| `OT-005` | 带回复人列的行填写回复人（`replier`） | `info` | `institutional-configuration` |
| `OT-006` | 问题类型取自本机构分类词表（出厂 `values` 为空，默认进 `skipped`） | `info` | `institutional-configuration` |
| `OT-007` | 点评编号（`reviewNo`）在表内唯一（忽略空白字符） | `warn` | `derived-from-principle` |

### 常用规则级参数

- **`OT-002` (`conditionValues`)**：表示「已回复」的取值，默认 `[是, Y, yes, true, 已回复, √]`。
- **`OT-003`**：读取台账自带的 `replyDeadline` 列，绝不按平台天数推导期限；整列为空时进 `skipped`。
- **`OT-006` (`values`)**：本机构问题分类词表（如 `[卫生, 服务态度, 设施设备, 价格, 噪音, 预订与入住]`）；留空时不核对。

## 台账格式与日期解析规则

接受 JSON 或 YAML，列名匹配忽略大小写、空格、下划线与连字符。日期按墙上时钟解析，仅支持 `2026-03-15`、`2026/3/15`、`2026.3.15` 及可选时分（如 `2026年3月15日` 会被报为不可解析）。

```yaml
hotel: 某某门店
period: 2026 年 3 月
platform: 某某平台
rows:
  - { 序号: '1', 渠道: 某某平台, 房型: 标准大床房, 入住日期: 2026-03-01,
      总分: '4.5', 评分制: 5 分制, 点评内容: 位置方便，前台服务热情，房间隔音一般。,
      是否回复: 是, 回复日期: 2026-03-02, 回复期限: 2026-03-04, 回复人: 张店长,
      问题类型: 噪音, 是否整改: 是 }
```
