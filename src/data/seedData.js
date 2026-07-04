/**
 * Seed data: pre-loaded members and loans for a fresh install.
 * This runs once when the app first loads (checked via localStorage flag).
 */

import { saveMembers, saveLoans, markSeedLoaded } from '../utils/storage.js';

const seedMembers = [
  {
    id: 'm1',
    name: 'Arjun Sharma',
    phone: '9876543210',
    email: 'arjun@example.com',
    address: '12, MG Road, Bangalore',
    joinDate: '2024-01-15',
  },
  {
    id: 'm2',
    name: 'Priya Patel',
    phone: '9123456780',
    email: 'priya@example.com',
    address: '45, Linking Road, Mumbai',
    joinDate: '2024-02-20',
  },
  {
    id: 'm3',
    name: 'Rahul Verma',
    phone: '9988776655',
    email: 'rahul@example.com',
    address: '7, Civil Lines, Delhi',
    joinDate: '2024-03-10',
  },
];

const seedLoans = [
  {
    id: 'l1',
    memberId: 'm1',
    principal: 100000,
    annualRate: 12,
    tenureMonths: 12,
    startDate: '2024-02-01',
    purpose: 'Home Renovation',
    status: 'active',
    payments: [
      { installmentNumber: 1, paidDate: '2024-03-05' },
      { installmentNumber: 2, paidDate: '2024-04-04' },
      { installmentNumber: 3, paidDate: '2024-05-06' },
    ],
  },
  {
    id: 'l2',
    memberId: 'm2',
    principal: 50000,
    annualRate: 10,
    tenureMonths: 6,
    startDate: '2024-03-01',
    purpose: 'Medical Emergency',
    status: 'active',
    payments: [
      { installmentNumber: 1, paidDate: '2024-04-03' },
      { installmentNumber: 2, paidDate: '2024-05-02' },
    ],
  },
  {
    id: 'l3',
    memberId: 'm3',
    principal: 200000,
    annualRate: 9,
    tenureMonths: 24,
    startDate: '2023-06-01',
    purpose: 'Business Expansion',
    status: 'closed',
    payments: Array.from({ length: 24 }, (_, i) => ({
      installmentNumber: i + 1,
      paidDate: `2023-0${Math.min(i + 7, 9)}-05`,
    })),
  },
];

export function loadSeedData() {
  saveMembers(seedMembers);
  saveLoans(seedLoans);
  markSeedLoaded();
}
