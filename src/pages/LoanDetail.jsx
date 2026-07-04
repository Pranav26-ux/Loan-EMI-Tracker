/**
 * LoanDetail page (/loans/:loanId)
 * - Shows loan info, member info, EMI amount
 * - Full amortization schedule table
 * - Mark individual installments as paid/unpaid
 * - Close a loan (mark as closed)
 * - Delete a loan
 */
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Circle, Trash2, Lock } from 'lucide-react';
import { getLoanById, updateLoan, deleteLoan, getMembers } from '../utils/storage.js';
import { buildSchedule, calculateEMI, totalInterest } from '../utils/emi.js';
import { formatINR, formatINRDecimal } from '../utils/currency.js';
import { formatDate } from '../utils/dates.js';
import Badge from '../components/Badge.jsx';
import Button from '../components/Button.jsx';

export default function LoanDetail() {
  const { loanId } = useParams();
  const navigate = useNavigate();

  // Load loan and member from localStorage
  const [loan, setLoan] = useState(() => getLoanById(loanId));
  const members = getMembers();

  if (!loan) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500 text-sm">Loan not found.</p>
        <button onClick={() => navigate('/loans')} className="mt-3 text-indigo-600 text-sm hover:underline">
          ← Back to Loans
        </button>
      </div>
    );
  }

  const member = members.find((m) => m.id === loan.memberId);
  const schedule = buildSchedule(loan);
  const emi = calculateEMI(loan.principal, loan.annualRate, loan.tenureMonths);
  const interest = totalInterest(loan.principal, loan.annualRate, loan.tenureMonths);
  const paidCount = schedule.filter((r) => r.paid).length;
  const today = new Date().toISOString().split('T')[0];

  // Toggle an installment between paid and unpaid
  function togglePayment(installmentNumber) {
    if (loan.status === 'closed') return; // no changes on closed loans

    const alreadyPaid = loan.payments.some(
      (p) => p.installmentNumber === installmentNumber
    );

    let newPayments;
    if (alreadyPaid) {
      // Remove the payment record
      newPayments = loan.payments.filter(
        (p) => p.installmentNumber !== installmentNumber
      );
    } else {
      // Add a payment record with today's date
      newPayments = [
        ...loan.payments,
        { installmentNumber, paidDate: today },
      ];
    }

    const updatedLoan = { ...loan, payments: newPayments };
    updateLoan(updatedLoan);
    setLoan(updatedLoan);
  }

  function handleCloseLoan() {
    if (!confirm('Mark this loan as closed? You can no longer record payments.')) return;
    const updatedLoan = { ...loan, status: 'closed' };
    updateLoan(updatedLoan);
    setLoan(updatedLoan);
  }

  function handleDelete() {
    if (!confirm('Delete this loan permanently?')) return;
    deleteLoan(loan.id);
    navigate('/loans');
  }

  return (
    <div>
      {/* Back button */}
      <button
        onClick={() => navigate('/loans')}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-5 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Loans
      </button>

      {/* Loan summary header */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-xl font-bold text-slate-800">
                {member ? member.name : 'Unknown Member'}
              </h1>
              <Badge color={loan.status === 'active' ? 'green' : 'gray'}>
                {loan.status === 'active' ? 'Active' : 'Closed'}
              </Badge>
            </div>
            {loan.purpose && (
              <p className="text-sm text-slate-500">{loan.purpose}</p>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 flex-wrap">
            {loan.status === 'active' && (
              <Button variant="secondary" size="sm" onClick={handleCloseLoan}>
                <Lock size={14} />
                Close Loan
              </Button>
            )}
            <Button variant="danger" size="sm" onClick={handleDelete}>
              <Trash2 size={14} />
              Delete
            </Button>
          </div>
        </div>

        {/* Key numbers */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-100">
          <div>
            <p className="text-xs text-slate-500 font-medium">Principal</p>
            <p className="text-lg font-bold text-slate-800 mt-0.5">{formatINR(loan.principal)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Monthly EMI</p>
            <p className="text-lg font-bold text-indigo-700 mt-0.5">{formatINRDecimal(emi)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Interest</p>
            <p className="text-lg font-bold text-slate-800 mt-0.5">{formatINR(interest)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Progress</p>
            <p className="text-lg font-bold text-slate-800 mt-0.5">{paidCount} / {loan.tenureMonths} EMIs</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${(paidCount / loan.tenureMonths) * 100}%` }}
            />
          </div>
        </div>

        {/* Loan meta */}
        <div className="flex flex-wrap gap-x-6 gap-y-1 mt-4 text-xs text-slate-500">
          <span>Start: {formatDate(loan.startDate)}</span>
          <span>Rate: {loan.annualRate}% p.a.</span>
          <span>Tenure: {loan.tenureMonths} months</span>
          {member && <span>Phone: {member.phone}</span>}
        </div>
      </div>

      {/* Amortization schedule */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700">Repayment Schedule</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {loan.status === 'active'
              ? 'Click the circle icon to mark an installment as paid.'
              : 'This loan is closed. Payments are locked.'}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">#</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Due Date</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">EMI</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Principal</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Interest</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Balance</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Paid</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {schedule.map((row) => {
                const isOverdue = !row.paid && row.dueDate < today;
                return (
                  <tr
                    key={row.installmentNumber}
                    className={`transition-colors ${
                      row.paid
                        ? 'bg-emerald-50/40'
                        : isOverdue
                        ? 'bg-red-50/30'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-5 py-3 text-slate-500 text-xs">{row.installmentNumber}</td>
                    <td className="px-5 py-3 text-slate-700">
                      {formatDate(row.dueDate)}
                      {isOverdue && (
                        <span className="ml-1.5 text-xs text-red-500 font-medium">Overdue</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right font-medium text-slate-800">
                      {formatINRDecimal(row.emi)}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-600 hidden sm:table-cell">
                      {formatINRDecimal(row.principalPart)}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-600 hidden sm:table-cell">
                      {formatINRDecimal(row.interest)}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-500 hidden md:table-cell">
                      {formatINRDecimal(row.balance)}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <button
                        onClick={() => togglePayment(row.installmentNumber)}
                        disabled={loan.status === 'closed'}
                        title={row.paid ? `Paid on ${formatDate(row.paidDate)}` : 'Mark as paid'}
                        className="text-slate-300 hover:text-indigo-500 disabled:hover:text-slate-300 transition-colors disabled:cursor-not-allowed"
                      >
                        {row.paid ? (
                          <CheckCircle size={20} className="text-emerald-500" />
                        ) : (
                          <Circle size={20} />
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
