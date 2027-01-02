# OTA Review Reply Check (`dsh-ota-review-check`)

Offline, local read-only DeepSeek Harness plugin for hospitality operations and customer-service teams: evaluates online review reply ledgers line by line against `rules/ota-review-check.yaml` (`OT-001`–`OT-007`) and outputs row-and-column issue reports with explicit `skipped` entries.

![dsh-ota-review-check quickstart output](assets/quickstart.png)

## Who It Is For

- Hotel, hospitality, and retail ops teams auditing daily or weekly OTA review reply registers for missing reply dates, responders, or empty review rows.
- QA leads checking reply chronology, ledger-recorded reply deadlines (`replyDeadline`), and duplicate `reviewNo` entries.
- Teams enforcing internal issue-category vocabularies completely offline without uploading customer feedback.

## Key Capabilities

- **Review & Reply Closure (`OT-001`, `OT-002`, `OT-005`)**: Confirms each row has `content` or `score`, replied rows populate `repliedAt`, and responder columns populate `replier`.
- **Chronology & Self-Declared Deadlines (`OT-003`, `OT-004`)**: Verifies `repliedAt` is not earlier than review/check-in date and checks consistency with `replyDeadline`; unparseable dates are flagged explicitly.
- **Category Vocabulary & ID Uniqueness (`OT-006`, `OT-007`)**: Checks issue categories against your custom allowlist (empty by default, reporting under `skipped`) and flags duplicate `reviewNo` values.
- **Transparent `skipped` & Zero Side Effects**: Missing columns or unconfigured allowlists report explicitly in `skipped`, with zero writes and zero network calls.

![dsh-ota-review-check workflow diagram](assets/dsh-ota-review-check-flow-v5-light.svg)

## Try This First After Install

> Run this check with the bundled sample and tell me how many issues were found and their severity levels.

*(Bundled sample: `samples/quickstart/input/OT-001-unsafe.json`, ready to run out of the box.)*

## Safety & Scope Boundaries

- **Strictly Read-Only & Offline**: Reads only user-specified local files (`writes: []`, `network: false`, `external: []`) without altering source ledgers.
- **Legal & Platform Rule Boundary**: Article 39 of China's E-Commerce Law binds platform operators rather than obligating merchants to reply. This plugin never hardcodes platform SLA windows or judges reply tone/sentiment, and caps severities at `warn` or `info`.
- **Wall-Clock Date Parsing**: Parses `YYYY-MM-DD`, `YYYY/M/D`, and `YYYY.M.D` (with optional `HH:mm`) without timezone conversion.
