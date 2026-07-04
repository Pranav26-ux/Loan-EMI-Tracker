/**
 * emi.test.js — Vitest tests for generateEmiSchedule
 *
 * Run with:  npx vitest run
 * or add "test": "vitest run" to package.json scripts.
 *
 * What we test:
 *   - Correct schedule length (tenure months)
 *   - Outstanding reaches exactly 0 in the last row
 *   - Outstanding strictly decreases every month (reducing balance)
 *   - Interest component changes each month (because balance reduces)
 *   - 1-month loan clears correctly in a single installment
 *   - Small principal (₹1000, 3 months) works correctly
 *   - Invalid inputs throw descriptive errors
 */

import { describe, it, expect } from 'vitest';
import { generateEmiSchedule } from './emi.js';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

// Standard test loan: ₹1,00,000 for 12 months starting 2024-01-01
const standardLoan = {
  principal: 100000,
  tenureMonths: 12,
  startDate: '2024-01-01',
};

// ─────────────────────────────────────────────────────────────────────────────
// Test Suite 1: Basic structure & correctness
// ─────────────────────────────────────────────────────────────────────────────

describe('generateEmiSchedule — basic structure', () => {

  it('returns the four top-level keys', () => {
    const result = generateEmiSchedule(standardLoan);
    expect(result).toHaveProperty('emiAmount');
    expect(result).toHaveProperty('totalInterest');
    expect(result).toHaveProperty('totalPayable');
    expect(result).toHaveProperty('schedule');
  });

  it('schedule length equals tenureMonths', () => {
    const result = generateEmiSchedule(standardLoan);
    expect(result.schedule).toHaveLength(standardLoan.tenureMonths);
  });

  it('each row has all required fields', () => {
    const { schedule } = generateEmiSchedule(standardLoan);
    schedule.forEach((row) => {
      expect(row).toHaveProperty('emiNumber');
      expect(row).toHaveProperty('dueDate');
      expect(row).toHaveProperty('emiAmount');
      expect(row).toHaveProperty('principalComponent');
      expect(row).toHaveProperty('interestComponent');
      expect(row).toHaveProperty('outstandingAfterPayment');
    });
  });

  it('emiNumbers run from 1 to tenureMonths in order', () => {
    const { schedule } = generateEmiSchedule(standardLoan);
    schedule.forEach((row, idx) => {
      expect(row.emiNumber).toBe(idx + 1);
    });
  });

  it('emiAmount is a whole number (no paise)', () => {
    const { emiAmount } = generateEmiSchedule(standardLoan);
    expect(Number.isInteger(emiAmount)).toBe(true);
  });

  it('totalPayable equals totalInterest + principal', () => {
    const { totalPayable, totalInterest, emiAmount } = generateEmiSchedule(standardLoan);
    expect(totalPayable).toBe(standardLoan.principal + totalInterest);
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// Test Suite 2: Reducing-balance correctness
// ─────────────────────────────────────────────────────────────────────────────

describe('generateEmiSchedule — reducing balance method', () => {

  it('outstanding becomes exactly 0 after the last installment', () => {
    const { schedule } = generateEmiSchedule(standardLoan);
    const lastRow = schedule[schedule.length - 1];
    expect(lastRow.outstandingAfterPayment).toBe(0);
  });

  it('outstanding strictly decreases every month', () => {
    const { schedule } = generateEmiSchedule(standardLoan);
    for (let i = 1; i < schedule.length - 1; i++) {
      // Each month's remaining balance must be less than the previous month's
      expect(schedule[i].outstandingAfterPayment).toBeLessThan(
        schedule[i - 1].outstandingAfterPayment
      );
    }
  });

  it('interest component decreases over time (reducing balance effect)', () => {
    const { schedule } = generateEmiSchedule(standardLoan);
    // Interest in last regular month must be less than in the first month
    // (because the balance is much lower by then)
    const firstInterest = schedule[0].interestComponent;
    const lastInterest = schedule[schedule.length - 2].interestComponent; // second-to-last (last may be adjusted)
    expect(lastInterest).toBeLessThan(firstInterest);
  });

  it('principal component increases over time (mirror of interest drop)', () => {
    const { schedule } = generateEmiSchedule(standardLoan);
    // Principal component of month 1 < month 6 < month 11 (roughly)
    expect(schedule[0].principalComponent).toBeLessThan(schedule[5].principalComponent);
    expect(schedule[5].principalComponent).toBeLessThan(schedule[10].principalComponent);
  });

  it('principalComponent + interestComponent = emiAmount for each row', () => {
    const { schedule } = generateEmiSchedule(standardLoan);
    schedule.forEach((row) => {
      // On every row: principal + interest = the EMI paid that month
      expect(row.principalComponent + row.interestComponent).toBe(row.emiAmount);
    });
  });

  it('sum of all principalComponents equals the loan principal', () => {
    const { schedule } = generateEmiSchedule(standardLoan);
    const totalPrincipalRepaid = schedule.reduce(
      (sum, row) => sum + row.principalComponent,
      0
    );
    // Allow ±1 rupee tolerance for whole-number rounding
    expect(Math.abs(totalPrincipalRepaid - standardLoan.principal)).toBeLessThanOrEqual(1);
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// Test Suite 3: Edge cases
// ─────────────────────────────────────────────────────────────────────────────

describe('generateEmiSchedule — edge cases', () => {

  it('1-month loan: clears the entire outstanding in one EMI', () => {
    const result = generateEmiSchedule({
      principal: 10000,
      tenureMonths: 1,
      startDate: '2024-03-01',
    });

    expect(result.schedule).toHaveLength(1);

    const only = result.schedule[0];
    expect(only.outstandingAfterPayment).toBe(0);

    // The single EMI = principal + one month's interest
    const expectedInterest = Math.round(10000 * (8 / 12 / 100));
    expect(only.interestComponent).toBe(expectedInterest);
    expect(only.principalComponent).toBe(10000);
    expect(only.emiAmount).toBe(10000 + expectedInterest);
  });

  it('small principal (₹1000, 3 months) — outstanding reaches zero', () => {
    const result = generateEmiSchedule({
      principal: 1000,
      tenureMonths: 3,
      startDate: '2024-06-01',
    });

    expect(result.schedule).toHaveLength(3);
    expect(result.schedule[2].outstandingAfterPayment).toBe(0);
  });

  it('large principal (₹50,00,000, 240 months) — outstanding reaches zero', () => {
    const result = generateEmiSchedule({
      principal: 5000000,
      tenureMonths: 240,
      startDate: '2020-01-01',
    });

    expect(result.schedule).toHaveLength(240);
    expect(result.schedule[239].outstandingAfterPayment).toBe(0);
  });

  it('due dates advance by one month each row', () => {
    const { schedule } = generateEmiSchedule({
      principal: 50000,
      tenureMonths: 6,
      startDate: '2024-01-01',
    });

    // Row 1 due: 2024-02-01, Row 2: 2024-03-01, ...
    expect(schedule[0].dueDate).toBe('2024-02-01');
    expect(schedule[1].dueDate).toBe('2024-03-01');
    expect(schedule[5].dueDate).toBe('2024-07-01');
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// Test Suite 4: Input validation errors
// ─────────────────────────────────────────────────────────────────────────────

describe('generateEmiSchedule — input validation', () => {

  it('throws when principal is 0', () => {
    expect(() =>
      generateEmiSchedule({ principal: 0, tenureMonths: 12, startDate: '2024-01-01' })
    ).toThrow('principal must be greater than 0');
  });

  it('throws when principal is negative', () => {
    expect(() =>
      generateEmiSchedule({ principal: -5000, tenureMonths: 12, startDate: '2024-01-01' })
    ).toThrow('principal must be greater than 0');
  });

  it('throws when principal is missing / undefined', () => {
    expect(() =>
      generateEmiSchedule({ tenureMonths: 12, startDate: '2024-01-01' })
    ).toThrow();
  });

  it('throws when tenureMonths is 0', () => {
    expect(() =>
      generateEmiSchedule({ principal: 10000, tenureMonths: 0, startDate: '2024-01-01' })
    ).toThrow('tenureMonths must be greater than 0');
  });

  it('throws when tenureMonths is negative', () => {
    expect(() =>
      generateEmiSchedule({ principal: 10000, tenureMonths: -6, startDate: '2024-01-01' })
    ).toThrow('tenureMonths must be greater than 0');
  });

  it('throws when tenureMonths is a decimal (not a whole number)', () => {
    expect(() =>
      generateEmiSchedule({ principal: 10000, tenureMonths: 12.5, startDate: '2024-01-01' })
    ).toThrow('tenureMonths must be a whole number');
  });

  it('throws when tenureMonths is missing / undefined', () => {
    expect(() =>
      generateEmiSchedule({ principal: 10000, startDate: '2024-01-01' })
    ).toThrow();
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// Test Suite 5: Known numeric values  (regression / sanity check)
// ─────────────────────────────────────────────────────────────────────────────

describe('generateEmiSchedule — known numeric values', () => {

  it('₹1,00,000 for 12 months at 8% gives EMI ≈ ₹8699', () => {
    /*
     * Manual check:
     *   r = 8/12/100 = 0.006667
     *   EMI = 100000 × 0.006667 × (1.006667^12) / (1.006667^12 - 1)
     *       = 8698.84…  → rounds to ₹8699
     */
    const { emiAmount } = generateEmiSchedule(standardLoan);
    expect(emiAmount).toBe(8699);
  });

  it('₹1,00,000 for 12 months: first month interest = ₹667', () => {
    // First month interest = 100000 × 8/12/100 = 666.67 → round → 667
    const { schedule } = generateEmiSchedule(standardLoan);
    expect(schedule[0].interestComponent).toBe(667);
  });

  it('totalPayable > principal (because interest is charged)', () => {
    const { totalPayable } = generateEmiSchedule(standardLoan);
    expect(totalPayable).toBeGreaterThan(standardLoan.principal);
  });

  it('totalInterest is positive', () => {
    const { totalInterest } = generateEmiSchedule(standardLoan);
    expect(totalInterest).toBeGreaterThan(0);
  });

});
