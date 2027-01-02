# dsh-ota-review-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환) · Node `^24.22.3 || >=26.13.1` · 완전 오프라인 로컬 읽기 전용 플러그인

## 개요

`dsh-ota-review-check`는 호텔·매장 운영 및 고객지원 팀을 위한 오프라인 읽기 전용 DeepSeek Harness(DSH) 플러그인입니다. JSON 또는 YAML 형식의 온라인 리뷰 답변 대장을 읽어 `rules/ota-review-check.yaml`(`OT-001`–`OT-007`) 규칙에 따라 리뷰 내용/평점 기재 여부, 답변일과 담당자, 대장 내 답변 기한과 날짜 순서, 기관별 이슈 분류 어휘, 리뷰 번호 고유성을 행·열 단위로 점검합니다.

> **법적 및 플랫폼 규정 경계**: 중국 전자상거래법 제39조는 플랫폼 사업자를 규율하며 판매자에게 답변 의무를 부과하지 않습니다. 본 플러그인은 플랫폼별 답변 일수를 하드코딩하지 않으며 감성·답변 품질을 정성 평가하지 않습니다. 심각도는 `warn` 또는 `info`로 상한이 제한됩니다.

![dsh-ota-review-check 도구 카드](docs/assets/dsh-ota-review-check-tool-card-2026-12-13.png)

## 빠른 시작

1. DSH에 플러그인을 설치하고 활성화합니다:

```bash
dsh plugin --profile <name> add dsh-ota-review-check
```

2. 기본 샘플(`samples/quickstart/input/OT-001-unsafe.json`)로 대화에서 실행하거나 로컬에서 재현합니다:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

예상 요약: `issueCount: 1`(`warn: 1`, `error: 0`, `info: 0`), `skippedCount: 1`.

![빠른 시작 화면](docs/assets/quickstart.png)

## 핵심 기능

- **리뷰 요소 및 답변 마감 점검(`OT-001`, `OT-002`, `OT-005`)**: 각 행에 `content` 또는 `score` 존재 여부, 답변 완료 행의 `repliedAt`, 담당자 열의 `replier`를 검증합니다.
- **날짜 순서 및 자체 기한 검증(`OT-003`, `OT-004`)**: 답변일이 리뷰/투숙일보다 빠르지 않은지 및 `replyDeadline`과의 정합성을 점검하며, 파싱 불가 날짜는 별도 보고합니다.
- **기관 분류 어휘 및 ID 고유성(`OT-006`, `OT-007`)**: 사용자 지정 분류 어휘(기본값 비어 있음 → `skipped`)와 `reviewNo` 중복을 점검합니다.
- **투명한 `skipped` 및 오프라인 읽기 전용**: 누락 열이나 미설정 어휘는 명시적으로 `skipped`에 기록되며 네트워크 요청이나 파일 수정이 없습니다.

## 작동 방식

![dsh-ota-review-check 워크플로 다이어그램](docs/assets/dsh-ota-review-check-flow-v5-light.svg)

단일 도구 `ota_review_check`를 등록해 JSON/YAML 대장에 `OT-001`–`OT-007`을 평가하고 구조화된 `issues`, `skipped`, `warnings`를 반환합니다.

## 명령, 도구 및 UI

| 도구 | 용도 | 주요 파라미터 |
| --- | --- | --- |
| `ota_review_check` | 온라인 리뷰 답변 대장에 `OT-001`–`OT-007` 마감 및 날짜 검증 실행 | `file`, `material` |

자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요. 결과는 표준 DSH 도구 카드로 표시됩니다.

## 설정

5개 플러그인 설정 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`)는 `cordis.yml` / 프로필 패치에서 설정할 수 있으며 규칙 파라미터는 `rules/ota-review-check.yaml`에 있습니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **권한**: 사용자가 지정한 로컬 대장 파일만 읽습니다(`writes: []`, `network: false`, `external: []`).
- **업무 경계**: 대장 내부 누락과 날짜 모순만 표시하며 리뷰 진위, 악성 여부, 답변 톤이나 플랫폼 규정 준수 여부를 판단하지 않습니다.
- **SLA/어휘 미내장**: `OT-003`은 대장의 `replyDeadline` 열만 사용하며 `OT-006`은 기본 빈 목록입니다.
- **날짜 형식**: 벽시계 기준으로 `YYYY-MM-DD`, `YYYY/M/D`, `YYYY.M.D`(선택적 시분)만 파싱하며 시간대 변환은 수행하지 않습니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **실행 환경**: 완전 오프라인(Windows / macOS / Linux)

## 확장 및 고급 활용

- **기관 분류 어휘 설정**: `rules/ota-review-check.yaml`을 복사해 `OT-006`의 `values`를 채운 뒤 `rulesFile`로 로드합니다.
- **답변 완료 상태어 사용자 지정**: 매장 표기 방식에 맞게 `OT-002`의 `conditionValues`를 조정합니다.

## FAQ

**Q: `replyDeadline` 열이 비어 있으면 자동으로 24시간 또는 48시간 SLA를 적용하나요?**
A: 아니요. 플랫폼별 일수를 하드코딩하지 않으며 `OT-003`이 명시적으로 `skipped`로 보고됩니다.

**Q: `error` 없이 `warn` / `info`가 최대 심각도인 이유는 무엇인가요?**
A: 플랫폼 원문이 포함되지 않았고 전자상거래법 제39조는 플랫폼 대상 규정이므로 로드 시 상한을 강제합니다.

**Q: `2026年3月15日` 같은 날짜가 경고되는 이유는 무엇인가요?**
A: `2026-03-15`, `2026/3/15`, `2026.3.15` 형식만 지원하며 파싱할 수 없는 날짜를 조용히 건너뛰지 않습니다.

## 생태계 및 상호운용성

`dsh-ota-review-check`는 PerryLink DSH 플러그인 제품군에 속하며 `dsh-review-reply-check`와 함께 활용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참조하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다. [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md)를 참고하세요.
