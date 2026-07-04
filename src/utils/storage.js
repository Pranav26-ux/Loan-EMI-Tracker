/**
 * All localStorage interactions go through this file.
 * This keeps data access consistent and easy to change later.
 */

// --- Auth ---

export function getAuthUser() {
  return JSON.parse(localStorage.getItem('authUser') || 'null');
}

export function setAuthUser(user) {
  localStorage.setItem('authUser', JSON.stringify(user));
}

export function clearAuthUser() {
  localStorage.removeItem('authUser');
}

// --- Members ---

export function getMembers() {
  return JSON.parse(localStorage.getItem('members') || '[]');
}

export function saveMembers(members) {
  localStorage.setItem('members', JSON.stringify(members));
}

export function addMember(member) {
  const members = getMembers();
  members.push(member);
  saveMembers(members);
}

export function updateMember(updatedMember) {
  const members = getMembers().map((m) =>
    m.id === updatedMember.id ? updatedMember : m
  );
  saveMembers(members);
}

export function deleteMember(memberId) {
  const members = getMembers().filter((m) => m.id !== memberId);
  saveMembers(members);
}

// --- Loans ---

export function getLoans() {
  return JSON.parse(localStorage.getItem('loans') || '[]');
}

export function saveLoans(loans) {
  localStorage.setItem('loans', JSON.stringify(loans));
}

export function addLoan(loan) {
  const loans = getLoans();
  loans.push(loan);
  saveLoans(loans);
}

export function getLoanById(loanId) {
  return getLoans().find((l) => l.id === loanId) || null;
}

export function updateLoan(updatedLoan) {
  const loans = getLoans().map((l) =>
    l.id === updatedLoan.id ? updatedLoan : l
  );
  saveLoans(loans);
}

export function deleteLoan(loanId) {
  const loans = getLoans().filter((l) => l.id !== loanId);
  saveLoans(loans);
}

// Check if seed data has been loaded before
export function isSeedLoaded() {
  return localStorage.getItem('seedLoaded') === 'true';
}

export function markSeedLoaded() {
  localStorage.setItem('seedLoaded', 'true');
}
