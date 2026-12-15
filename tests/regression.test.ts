import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'
import type { TableCheckOptions } from '../src/shared/rows.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'ota-review-check.yaml')

async function loadPack() {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: Partial<TableCheckOptions> = {}): TableCheckOptions {
  return {
    plugin: 'dsh-ota-review-check',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
    ...overrides,
  }
}

async function run(material: unknown, overrides: Partial<TableCheckOptions> = {}) {
  const pack = await loadPack()
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, runOptions(overrides))
}

describe('regression: conditional replier and missing comparison dates', () => {
  it('only requires a replier on replied reviews', async () => {
    const material = {
      rows: [
        { 点评内容: 'A', 是否回复: '是', 回复人: '' },
        { 点评内容: 'B', 是否回复: '否', 回复人: '' },
      ],
    }
    const report = await run(material, { onlyRules: ['OT-005'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'OT-005')).toHaveLength(1)
  })

  it('records OT-003 and OT-004 as skipped when dates have no values', async () => {
    const material = {
      rows: [{ 点评内容: 'A', 入住日期: '2026-01-01', 回复期限: '', 回复日期: '' }],
    }
    const report = await run(material, { onlyRules: ['OT-003', 'OT-004'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'OT-003' || issue.ruleId === 'OT-004')).toHaveLength(0)
    expect(report.skipped.some((entry) => entry.rule === 'OT-003')).toBe(true)
    expect(report.skipped.some((entry) => entry.rule === 'OT-004')).toBe(true)
  })
})
