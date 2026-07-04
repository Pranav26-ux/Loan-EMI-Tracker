/**
 * Reports page
 * Shows aggregated financial data:
 * - Collection summary (total expected vs received)
 * - Per-member outstanding breakdown
 * - Overdue installments list
 */
import { useMemo } from 'react';
import { getLoans, getMembers } from '../utils/storage.js';
import { buildSchedule, calculateEMI } from '../utils/emi.js';
import { formatINR, formatINRDecimal } from '../utils/currency.js';
import { formatDate } from '../utils/dates.js';
import Badge from '../components/Badge.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Reports() {
  const loans = getLoans();
  const members = getMembers();
  const today = new Date().toISOString().split('T')[0];

  const {
    totalDisbursed,
    totalCollected,
    totalOutstanding,
    overdueItems,
    memberSummaries,
  } = useMemo(() => {
    let totalDisbursed = 0;
    let totalCollected = 0;
    const overdueItems = [];
    const memberMap = {};

    loans.forEach((loan) => {
      const schedule = buildSchedule(loan);
      const emi = calculateEMI(loan.principal, loan.annualRate, loan.tenureMonths);
      const member = members.find((m) => m.id === loan.memberId);
      const memberName = member ? member.name : 'Unknown';

      totalDisbursed += Number(loan.principal);

      schedule.forEach((row) => {
        if (row.paid) {
          totalCollected += row.emi;
        }
        // Overdue = not paid and due date already passed
        if (!row.paid && row.dueDate < today) {
          overdueItems.push({
            loanId: loan.id,
            memberName,
            installmentNumber: row.installmentNumber,
            dueDate: row.dueDate,
            emi: row.emi,
          });
        }
      });

      // Build per-member summary
      if (!memberMap[loan.memberId]) {
        memberMap[loan.memberId] = {
          memberId: loan.memberId,
          memberName,
          totalLoaned: 0,
          totalPaid: 0,
          activeLoans: 0,
        };
      }
      memberMap[loan.memberId].totalLoaned += Number(loan.principal);
      const paidEMI = schedule.filter((r) => r.paid).reduce((s, r) => s + r.emi, 0);
      memberMap[loan.memberId].totalPaid += paidEMI;
      if (loan.status === 'active') memberMap[loan.memberId].activeLoans += 1;
    });

    return {
      totalDisbursed,
      totalCollected: Math.round(totalCollected * 100) / 100,
      totalOutstanding: Math.round((totalDisbursed - totalCollected) * 100) / 100,
      overdueItems,
      memberSummaries: Object.values(memberMap),
    };
  }, [loans, members, today]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-1">Reports</h1>
      <p className="text-sm text-slate-500 mb-6">Financial summary across all loans.</p>

      {/* Collection summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Total Disbursed</p>
          <p className="text-2xl font-bold text-slate-800">{formatINR(totalDisbursed)}</p>
          <p className="text-xs text-slate-400 mt-1">All loans combined</p>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Total Collected</p>
          <p className="text-2xl font-bold text-emerald-600">{formatINR(totalCollected)}</p>
          <p className="text-xs text-slate-400 mt-1">EMIs marked as paid</p>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Outstanding</p>
          <p className="text-2xl font-bold text-amber-600">{formatINR(totalOutstanding)}</p>
          <p className="text-xs text-slate-400 mt-1">Remaining to collect</p>
        </div>
      </div>

      {/* Overdue installments */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm mb-6">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">Overdue Installments</h2>
          {overdueItems.length > 0 && (
            <Badge color="red">{overdueItems.length} overdue</Badge>
          )}
        </div>
        {overdueItems.length === 0 ? (
          <EmptyState title="No overdue installments" description="All due EMIs have been collected." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Member</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Installment</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Due Date</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">EMI Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {overdueItems.map((item, idx) => (
                  <tr key={idx} className="bg-red-50/20 hover:bg-red-50/40 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-slate-800">{item.memberName}</td>
                    <td className="px-5 py-3.5 text-slate-600">#{item.installmentNumber}</td>
                    <td className="px-5 py-3.5 text-red-600">{formatDate(item.dueDate)}</td>
                    <td className="px-5 py-3.5 text-right font-medium text-slate-700">{formatINRDecimal(item.emi)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Per-member breakdown */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700">Member-wise Summary</h2>
        </div>
        {memberSummaries.length === 0 ? (
          <EmptyState title="No data" description="Add members and loans to see this report." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Member</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Loaned</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Paid</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Outstanding</th>
                  <th className="text-center px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Active Loans</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {memberSummaries.map((s) => (
                  <tr key={s.memberId} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-slate-800">{s.memberName}</td>
                    <td className="px-5 py-3.5 text-right text-slate-700">{formatINR(s.totalLoaned)}</td>
                    <td className="px-5 py-3.5 text-right text-emerald-600 font-medium">{formatINR(s.totalPaid)}</td>
                    <td className="px-5 py-3.5 text-right text-amber-600 hidden sm:table-cell">
                      {formatINR(s.totalLoaned - s.totalPaid)}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <Badge color={s.activeLoans > 0 ? 'blue' : 'gray'}>
                        {s.activeLoans}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
