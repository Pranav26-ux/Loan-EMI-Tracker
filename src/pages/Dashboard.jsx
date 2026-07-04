/**
 * Dashboard page
 *
 * Stat cards:
 *   1. Total Members
 *   2. Active Loans
 *   3. Total Outstanding (unpaid EMI sum across active loans)
 *   4. Closed Loans
 *
 * Sections:
 *   - Recent Loans table (last 5)
 *   - Member-wise outstanding preview with mini progress bars
 *   - Link to full Reports page
 */
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, CreditCard, TrendingUp, CheckCircle2,
  ArrowRight, BarChart3,
} from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
import Badge from '../components/Badge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { getLoans, getMembers } from '../utils/storage.js';
import { buildSchedule } from '../utils/emi.js';
import { formatINR } from '../utils/currency.js';
import { formatDate } from '../utils/dates.js';

export default function Dashboard() {
  const navigate = useNavigate();

  const members = getMembers();
  const loans = getLoans();

  // ── Compute all dashboard data in one pass ──────────────────────────────
  const { stats, memberOutstanding } = useMemo(() => {
    let totalOutstanding = 0; // sum of all unpaid EMIs across active loans
    const memberMap = {};     // memberId → { name, outstanding, activeCount }

    loans.forEach((loan) => {
      const schedule = buildSchedule(loan);

      if (loan.status === 'active') {
        // Outstanding = sum of all unpaid installments for this loan
        const loanOutstanding = schedule
          .filter((r) => !r.paid)
          .reduce((sum, r) => sum + r.emi, 0);

        totalOutstanding += loanOutstanding;

        // Build per-member outstanding map
        if (!memberMap[loan.memberId]) {
          const member = members.find((m) => m.id === loan.memberId);
          memberMap[loan.memberId] = {
            memberId: loan.memberId,
            name: member ? member.name : 'Unknown',
            outstanding: 0,
            activeLoans: 0,
          };
        }
        memberMap[loan.memberId].outstanding += loanOutstanding;
        memberMap[loan.memberId].activeLoans += 1;
      }
    });

    const activeLoans = loans.filter((l) => l.status === 'active');
    const closedLoans = loans.filter((l) => l.status === 'closed');

    return {
      stats: {
        memberCount: members.length,
        activeLoanCount: activeLoans.length,
        closedLoanCount: closedLoans.length,
        totalOutstanding: Math.round(totalOutstanding * 100) / 100,
      },
      // Sort by highest outstanding first, show top 5
      memberOutstanding: Object.values(memberMap)
        .sort((a, b) => b.outstanding - a.outstanding)
        .slice(0, 5),
    };
  }, [members, loans]);

  // Last 5 loans (most recently added first)
  const recentLoans = [...loans].reverse().slice(0, 5);

  function getMemberName(memberId) {
    const m = members.find((m) => m.id === memberId);
    return m ? m.name : 'Unknown';
  }

  return (
    <div className="space-y-6">

      {/* ── Page heading ── */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Welcome back. Here's your loan portfolio at a glance.
        </p>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Members"
          value={stats.memberCount}
          icon={Users}
          iconColor="text-indigo-600"
          iconBg="bg-indigo-50"
        />
        <StatCard
          title="Active Loans"
          value={stats.activeLoanCount}
          icon={CreditCard}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <StatCard
          title="Total Outstanding"
          value={formatINR(stats.totalOutstanding)}
          icon={TrendingUp}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
          subtitle="Unpaid EMIs (active loans)"
        />
        <StatCard
          title="Closed Loans"
          value={stats.closedLoanCount}
          icon={CheckCircle2}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
          subtitle="Fully repaid"
        />
      </div>

      {/* ── Two-column section ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Recent Loans (2/3 width) ── */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700">Recent Loans</h2>
            <button
              onClick={() => navigate('/loans')}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight size={12} />
            </button>
          </div>

          {recentLoans.length === 0 ? (
            <EmptyState
              title="No loans yet"
              description="Create your first loan from the Loans page."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Member</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Amount</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide hidden sm:table-cell">Start</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recentLoans.map((loan) => (
                    <tr
                      key={loan.id}
                      onClick={() => navigate(`/loans/${loan.id}`)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors group"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-800 group-hover:text-indigo-600 transition-colors">
                          {getMemberName(loan.memberId)}
                        </p>
                        {loan.purpose && (
                          <p className="text-xs text-slate-400 mt-0.5">{loan.purpose}</p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 font-medium tabular-nums">
                        {formatINR(loan.principal)}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 text-xs hidden sm:table-cell">
                        {formatDate(loan.startDate)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge color={loan.status === 'active' ? 'green' : 'gray'}>
                          {loan.status === 'active' ? 'Active' : 'Closed'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Member-wise Outstanding (1/3 width) ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700">Outstanding by Member</h2>
            <button
              onClick={() => navigate('/reports')}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 transition-colors"
            >
              Full report <ArrowRight size={12} />
            </button>
          </div>

          {memberOutstanding.length === 0 ? (
            <EmptyState title="No active loans" description="" />
          ) : (
            <div className="flex-1 divide-y divide-slate-50 px-5">
              {memberOutstanding.map((m) => {
                // Bar width relative to the top borrower
                const maxOutstanding = memberOutstanding[0].outstanding;
                const pct = maxOutstanding > 0
                  ? Math.round((m.outstanding / maxOutstanding) * 100)
                  : 0;

                return (
                  <div key={m.memberId} className="py-3.5">
                    <div className="flex items-start justify-between mb-1.5">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{m.name}</p>
                        <p className="text-xs text-slate-400">
                          {m.activeLoans} active loan{m.activeLoans !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-slate-700 ml-3 flex-shrink-0 tabular-nums">
                        {formatINR(m.outstanding)}
                      </span>
                    </div>
                    {/* Mini progress bar */}
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-400 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Go to Reports button */}
          <div className="px-5 py-4 border-t border-slate-100 mt-auto">
            <button
              onClick={() => navigate('/reports')}
              className="w-full flex items-center justify-center gap-2 py-2 px-4
                bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700
                rounded-xl text-sm font-medium transition-all duration-150
                border border-slate-200 hover:border-indigo-200"
            >
              <BarChart3 size={15} />
              View Full Reports
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
