import { describe, it, expect } from 'vitest';
import { runOtaReviewCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-ota-review-check v2 compliance', () => {
  it('blocks OTA reply leaking guest mobile number', () => {
    const res = runOtaReviewCheckV2(
      { docId: 'OTA-1', text: 'Guest 13800138000 checked out late.', fields: {} },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.passedDeterministicGate).toBe(false);
    expect(res.deterministicFindings[0]?.ruleId).toBe('OTA-PII-LEAK-01');
  });
});
