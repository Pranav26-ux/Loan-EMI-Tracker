/**
 * emi.js — EMI calculation utilities
 *
 * Two layers:
 *   1. generateEmiSchedule() — the primary function for this assignment.
 *      Uses a fixed 8% annual rate and the reducing-balance method.
 *      Returns a complete amortization schedule with exact zero balance.
 *
 *   2. calculateEMI / buildSchedule / totalInterest — kept for backward
 *      compatibility with the existing UI pages, which support variable rates.
 */

// ─────────────────────────────────────────────────────────────────────────────
// FIXED RATE used by generateEmiSchedule (8% per annum)
// ─────────────────────────────────────────────────────────────────────────────
const ANNUAL_RATE_PERCENT = 8;

/**
 * generateEmiSchedule
 *
 * Generates a complete loan repayment schedule using the reducing-balance method.
 *
 * @param {Object} params
 * @param {number} params.principal    - Loan amount in ₹ (must be > 0)
 * @param {number} params.tenureMonths - Number of monthly installments (must be a whole number > 0)
 * @param {string} params.startDate    - Loan start date as "YYYY-MM-DD"
 *
 * @returns {{
 *   emiAmount: number,
 *   totalInterest: number,
 *   totalPayable: number,
 *   schedule: Array<{
 *     emiNumber: number,
 *     dueDate: string,
 *     emiAmount: number,
 *     principalComponent: number,
 *     interestComponent: number,
 *     outstandingAfterPayment: number
 *   }>
 * }}
 */
export function generateEmiSchedule({ principal, tenureMonths, startDate }) {
  // ── Input validation ──────────────────────────────────────────────────────
  if (principal === undefined || principal === null || isNaN(Number(principal))) {
    throw new Error('principal must be a number');
  }
  if (Number(principal) <= 0) {
    throw new Error('principal must be greater than 0');
  }
  if (tenureMonths === undefined || tenureMonths === null || isNaN(Number(tenureMonths))) {
    throw new Error('tenureMonths must be a number');
  }
  if (Number(tenureMonths) <= 0) {
    throw new Error('tenureMonths must be greater than 0');
  }
  if (!Number.isInteger(Number(tenureMonths))) {
    throw new Error('tenureMonths must be a whole number');
  }

  const P = Number(principal);
  const n = Number(tenureMonths);

  // Monthly interest rate as a decimal  (8% / 12 / 100)
  const r = ANNUAL_RATE_PERCENT / 12 / 100;

  // ── EMI formula: P × r × (1+r)^n / ((1+r)^n − 1) ────────────────────────
  //
  // This gives the exact monthly payment that, when paid n times,
  // fully repays the principal plus all compound interest.
  //
  // We keep emiAmount as a whole rupee (Math.round) for simplicity.
  const exactEmi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const emiAmount = Math.round(exactEmi); // whole rupees

  // ── Build the schedule row by row ─────────────────────────────────────────
  const schedule = [];
  let outstanding = P; // reduces each month by the principal component

  for (let i = 1; i <= n; i++) {
    // Interest for this month = outstanding balance × monthly rate
    // Rounded to whole rupees (reducing-balance method).
    const interestComponent = Math.round(outstanding * r);

    // Principal repaid this month = EMI − interest
    let principalComponent = emiAmount - interestComponent;

    // EMI for this row (may differ on the last row — see below)
    let thisEmi = emiAmount;

    // ── Last-row rounding adjustment ──────────────────────────────────────
    //
    // Due to rounding the EMI to whole rupees, the outstanding balance
    // after n-1 payments may be slightly more or less than one EMI.
    // On the final installment we set the EMI to exactly
    //   (remaining outstanding + last month's interest)
    // so that outstandingAfterPayment becomes exactly ₹0.
    if (i === n) {
      principalComponent = outstanding;              // clear the full remaining balance
      interestComponent;                             // already calculated above
      thisEmi = principalComponent + interestComponent; // actual last payment
    }

    const outstandingAfterPayment = Math.round((outstanding - principalComponent) * 100) / 100;

    // Due date: startDate + i months
    const dueDate = addMonths(startDate, i);

    schedule.push({
      emiNumber: i,
      dueDate,
      emiAmount: thisEmi,
      principalComponent,
      interestComponent,
      outstandingAfterPayment: i === n ? 0 : outstandingAfterPayment,
    });

    outstanding = outstandingAfterPayment;
  }

  // ── Summary figures ───────────────────────────────────────────────────────
  const totalPayable = schedule.reduce((sum, row) => sum + row.emiAmount, 0);
  const totalInterest = totalPayable - P;

  return {
    emiAmount,           // standard monthly installment (whole ₹)
    totalInterest,       // total interest paid over the full tenure
    totalPayable,        // principal + total interest
    schedule,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper: add N months to a "YYYY-MM-DD" string
// ─────────────────────────────────────────────────────────────────────────────
function addMonths(dateStr, months) {
  const date = new Date(dateStr);
  date.setMonth(date.getMonth() + months);
  return date.toISOString().split('T')[0];
}

// ─────────────────────────────────────────────────────────────────────────────
// Legacy helpers — used by the existing UI pages (Loans, LoanDetail, Reports).
// These support a variable annual rate, unlike generateEmiSchedule above.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Calculate the raw EMI for any principal / rate / tenure combination.
 * @param {number} principal
 * @param {number} annualRatePercent  - e.g. 12 for 12%
 * @param {number} tenureMonths
 * @returns {number} EMI rounded to 2 decimal places
 */
export function calculateEMI(principal, annualRatePercent, tenureMonths) {
  const P = Number(principal);
  const r = Number(annualRatePercent) / 12 / 100;
  const n = Number(tenureMonths);

  if (r === 0) {
    return P / n; // zero-interest: divide equally
  }

  const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  return Math.round(emi * 100) / 100;
}

/**
 * Build a full amortization schedule from a loan object.
 * Used by LoanDetail to show the repayment table with paid/unpaid tracking.
 *
 * @param {Object} loan - { principal, annualRate, tenureMonths, startDate, payments[] }
 * @returns {Array} schedule rows
 */
export function buildSchedule(loan) {
  const { principal, annualRate, tenureMonths, startDate, payments = [] } = loan;

  const emi = calculateEMI(principal, annualRate, tenureMonths);
  const r = Number(annualRate) / 12 / 100;

  let balance = Number(principal);
  const schedule = [];

  for (let i = 1; i <= tenureMonths; i++) {
    const interest = Math.round(balance * r * 100) / 100;
    const principalPart = Math.round((emi - interest) * 100) / 100;

    const due = new Date(startDate);
    due.setMonth(due.getMonth() + i);
    const dueDate = due.toISOString().split('T')[0];

    balance = Math.round((balance - principalPart) * 100) / 100;
    if (balance < 0) balance = 0;

    const paymentRecord = payments.find((p) => p.installmentNumber === i);

    schedule.push({
      installmentNumber: i,
      dueDate,
      emi: Math.round(emi * 100) / 100,
      principalPart,
      interest,
      balance,
      paid: paymentRecord ? true : false,
      paidDate: paymentRecord ? paymentRecord.paidDate : null,
    });
  }

  return schedule;
}

/**
 * Total interest over the full loan tenure.
 * @param {number} principal
 * @param {number} annualRate
 * @param {number} tenureMonths
 * @returns {number}
 */
export function totalInterest(principal, annualRate, tenureMonths) {
  const emi = calculateEMI(principal, annualRate, tenureMonths);
  return Math.round((emi * tenureMonths - Number(principal)) * 100) / 100;
}
