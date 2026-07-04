/**
 * Loans page
 * - Lists all loans with member name, amount, rate, status
 * - Filter by status (all / active / closed)
 * - Add new loan via inline form
 * - Click a row to go to LoanDetail
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, ChevronRight } from 'lucide-react';
import { getLoans, addLoan, getMembers } from '../utils/storage.js';
import { calculateEMI } from '../utils/emi.js';
import { formatINR, formatINRDecimal } from '../utils/currency.js';
import { formatDate } from '../utils/dates.js';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import Badge from '../components/Badge.jsx';
import EmptyState from '../components/EmptyState.jsx';

function newId() {
  return 'l' + Date.now().toString(36);
}

const emptyForm = {
  memberId: '',
  principal: '',
  annualRate: '',
  tenureMonths: '',
  startDate: '',
  purpose: '',
};

export default function Loans() {
  const navigate = useNavigate();
  const members = getMembers();

  const [loans, setLoans] = useState(getLoans);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [filter, setFilter] = useState('all'); // 'all' | 'active' | 'closed'

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  }

  function validate() {
    const errs = {};
    if (!form.memberId) errs.memberId = 'Select a member';
    if (!form.principal || Number(form.principal) <= 0) errs.principal = 'Enter a valid amount';
    if (!form.annualRate || Number(form.annualRate) <= 0) errs.annualRate = 'Enter a valid rate';
    if (!form.tenureMonths || Number(form.tenureMonths) <= 0) errs.tenureMonths = 'Enter months > 0';
    if (!form.startDate) errs.startDate = 'Select start date';
    return errs;
  }

  function handleAdd(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const newLoan = {
      id: newId(),
      memberId: form.memberId,
      principal: Number(form.principal),
      annualRate: Number(form.annualRate),
      tenureMonths: Number(form.tenureMonths),
      startDate: form.startDate,
      purpose: form.purpose.trim(),
      status: 'active',
      payments: [], // no payments recorded yet
    };

    addLoan(newLoan);
    setLoans(getLoans());
    setForm(emptyForm);
    setShowForm(false);
  }

  // Apply filter
  const filtered = loans.filter((l) =>
    filter === 'all' ? true : l.status === filter
  );

  function getMemberName(memberId) {
    const m = members.find((m) => m.id === memberId);
    return m ? m.name : 'Unknown';
  }

  // Preview EMI while filling the form
  const previewEMI =
    form.principal && form.annualRate && form.tenureMonths
      ? calculateEMI(
          Number(form.principal),
          Number(form.annualRate),
          Number(form.tenureMonths)
        )
      : null;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Loans</h1>
          <p className="text-sm text-slate-500 mt-0.5">{loans.length} loan{loans.length !== 1 ? 's' : ''} total</p>
        </div>
        <Button
          onClick={() => {
            setShowForm(!showForm);
            setForm(emptyForm);
            setErrors({});
          }}
          variant={showForm ? 'secondary' : 'primary'}
        >
          <PlusCircle size={16} />
          {showForm ? 'Cancel' : 'New Loan'}
        </Button>
      </div>

      {/* New loan form */}
      {showForm && (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">New Loan</h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Member select */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">
                Member <span className="text-red-500">*</span>
              </label>
              <select
                value={form.memberId}
                onChange={(e) => handleChange('memberId', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-800 
                  focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="">Select member…</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
              {errors.memberId && <p className="text-xs text-red-500">{errors.memberId}</p>}
            </div>

            <Input
              id="purpose"
              label="Purpose (optional)"
              placeholder="e.g. Home renovation"
              value={form.purpose}
              onChange={(e) => handleChange('purpose', e.target.value)}
            />
            <Input
              id="principal"
              label="Loan Amount (₹)"
              type="number"
              placeholder="e.g. 100000"
              value={form.principal}
              onChange={(e) => handleChange('principal', e.target.value)}
              min="1"
              required
              error={errors.principal}
            />
            <Input
              id="annualRate"
              label="Annual Interest Rate (%)"
              type="number"
              placeholder="e.g. 12"
              value={form.annualRate}
              onChange={(e) => handleChange('annualRate', e.target.value)}
              min="0"
              step="0.01"
              required
              error={errors.annualRate}
            />
            <Input
              id="tenureMonths"
              label="Tenure (months)"
              type="number"
              placeholder="e.g. 12"
              value={form.tenureMonths}
              onChange={(e) => handleChange('tenureMonths', e.target.value)}
              min="1"
              required
              error={errors.tenureMonths}
            />
            <Input
              id="startDate"
              label="Start Date"
              type="date"
              value={form.startDate}
              onChange={(e) => handleChange('startDate', e.target.value)}
              required
              error={errors.startDate}
            />

            {/* EMI preview */}
            {previewEMI && (
              <div className="sm:col-span-2 bg-indigo-50 rounded-xl px-4 py-3 text-sm text-indigo-700 font-medium">
                Estimated Monthly EMI: {formatINRDecimal(previewEMI)}
              </div>
            )}

            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Create Loan
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 mb-4 bg-slate-100 p-1 rounded-xl w-fit">
        {['all', 'active', 'closed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize
              ${filter === tab ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Loans table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        {filtered.length === 0 ? (
          <EmptyState
            title="No loans found"
            description={filter !== 'all' ? `No ${filter} loans.` : 'Create your first loan above.'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Member</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Principal</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Rate</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Tenure</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Start Date</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((loan) => (
                  <tr
                    key={loan.id}
                    onClick={() => navigate(`/loans/${loan.id}`)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800">{getMemberName(loan.memberId)}</p>
                      {loan.purpose && (
                        <p className="text-xs text-slate-400 mt-0.5">{loan.purpose}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 font-medium">{formatINR(loan.principal)}</td>
                    <td className="px-5 py-3.5 text-slate-600 hidden sm:table-cell">{loan.annualRate}%</td>
                    <td className="px-5 py-3.5 text-slate-600 hidden md:table-cell">{loan.tenureMonths} mo</td>
                    <td className="px-5 py-3.5 text-slate-500 hidden lg:table-cell">{formatDate(loan.startDate)}</td>
                    <td className="px-5 py-3.5">
                      <Badge color={loan.status === 'active' ? 'green' : 'gray'}>
                        {loan.status === 'active' ? 'Active' : 'Closed'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-slate-400">
                      <ChevronRight size={16} />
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
