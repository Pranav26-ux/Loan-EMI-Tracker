/**
 * Members page
 * - List all members in a table
 * - Add a new member via an inline form
 * - Delete a member (only if they have no active loans)
 */
import { useState } from 'react';
import { UserPlus, Trash2 } from 'lucide-react';
import { getMembers, addMember, deleteMember, getLoans } from '../utils/storage.js';
import { formatDate } from '../utils/dates.js';
import Button from '../components/Button.jsx';
import Input from '../components/Input.jsx';
import EmptyState from '../components/EmptyState.jsx';

// Generate a simple unique ID
function newId() {
  return 'm' + Date.now().toString(36);
}

// Blank form state
const emptyForm = {
  name: '',
  phone: '',
  email: '',
  address: '',
};

export default function Members() {
  // Read fresh from localStorage on every render
  const [members, setMembers] = useState(getMembers);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  // Update a single field in the form
  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' })); // clear error on type
  }

  // Basic validation
  function validate() {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.phone.trim()) newErrors.phone = 'Phone is required';
    else if (!/^\d{10}$/.test(form.phone.trim())) newErrors.phone = 'Enter a valid 10-digit phone';
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Invalid email format';
    return newErrors;
  }

  function handleAdd(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const newMember = {
      id: newId(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      joinDate: new Date().toISOString().split('T')[0],
    };

    addMember(newMember);
    setMembers(getMembers()); // refresh local state
    setForm(emptyForm);
    setShowForm(false);
  }

  function handleDelete(memberId) {
    // Don't delete if the member has active loans
    const loans = getLoans();
    const hasActiveLoan = loans.some(
      (l) => l.memberId === memberId && l.status === 'active'
    );
    if (hasActiveLoan) {
      alert('Cannot delete: this member has active loans.');
      return;
    }
    if (!confirm('Are you sure you want to delete this member?')) return;
    deleteMember(memberId);
    setMembers(getMembers());
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Members</h1>
          <p className="text-sm text-slate-500 mt-0.5">{members.length} registered member{members.length !== 1 ? 's' : ''}</p>
        </div>
        <Button
          onClick={() => {
            setShowForm(!showForm);
            setForm(emptyForm);
            setErrors({});
          }}
          variant={showForm ? 'secondary' : 'primary'}
        >
          <UserPlus size={16} />
          {showForm ? 'Cancel' : 'Add Member'}
        </Button>
      </div>

      {/* Add member form (shown inline) */}
      {showForm && (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">New Member Details</h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="name"
              label="Full Name"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              required
              error={errors.name}
            />
            <Input
              id="phone"
              label="Phone Number"
              type="tel"
              placeholder="10-digit number"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              required
              error={errors.phone}
            />
            <Input
              id="member-email"
              label="Email (optional)"
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              error={errors.email}
            />
            <Input
              id="address"
              label="Address (optional)"
              value={form.address}
              onChange={(e) => handleChange('address', e.target.value)}
            />
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Member
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Members table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        {members.length === 0 ? (
          <EmptyState
            title="No members yet"
            description="Add your first member using the button above."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Name</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Phone</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Email</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Joined</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {members.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800">{member.name}</p>
                      {member.address && (
                        <p className="text-xs text-slate-400 mt-0.5 truncate max-w-xs">{member.address}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{member.phone}</td>
                    <td className="px-5 py-3.5 text-slate-500 hidden sm:table-cell">{member.email || '—'}</td>
                    <td className="px-5 py-3.5 text-slate-500 hidden md:table-cell">{formatDate(member.joinDate)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(member.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete member"
                      >
                        <Trash2 size={15} />
                      </button>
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
