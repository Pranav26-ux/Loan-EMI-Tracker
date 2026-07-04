/**
 * AppShell: the outer layout with sidebar navigation.
 * - Desktop: fixed left sidebar
 * - Mobile: slide-in drawer with hamburger
 * All authenticated pages render inside this shell via <Outlet />.
 */
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  BarChart3,
  LogOut,
  Menu,
  X,
  IndianRupee,
  UserCircle,
} from 'lucide-react';
import { clearAuthUser, getAuthUser } from '../utils/storage.js';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/members',   label: 'Members',   icon: Users },
  { to: '/loans',     label: 'Loans',     icon: CreditCard },
  { to: '/reports',   label: 'Reports',   icon: BarChart3 },
];

// Map route prefixes to human-readable page titles for the top bar
const pageTitles = {
  '/dashboard': 'Dashboard',
  '/members':   'Members',
  '/loans':     'Loans',
  '/reports':   'Reports',
};

export default function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getAuthUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Derive current page title from the URL
  const currentTitle =
    Object.entries(pageTitles).find(([path]) =>
      location.pathname.startsWith(path)
    )?.[1] ?? 'Loan EMI Tracker';

  function handleLogout() {
    clearAuthUser();
    navigate('/login');
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">

      {/* ─────────────── Sidebar ─────────────── */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 w-60 bg-white border-r border-slate-100
          flex flex-col transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:relative md:translate-x-0 md:flex md:flex-shrink-0
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-slate-100 flex-shrink-0">
          <div className="bg-indigo-600 text-white p-1.5 rounded-lg shadow-sm shadow-indigo-300">
            <IndianRupee size={18} strokeWidth={2.5} />
          </div>
          <div>
            <span className="text-sm font-bold text-slate-800 block leading-none">
              Loan EMI Tracker
            </span>
            <span className="text-xs text-slate-400">Staff Portal</span>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
                ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-100'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom: user info + logout */}
        <div className="px-3 py-4 border-t border-slate-100 flex-shrink-0 space-y-1">
          {/* User badge */}
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 mb-2">
            <UserCircle size={22} className="text-slate-400" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-700 truncate">
                {user?.name ?? 'Staff User'}
              </p>
              <p className="text-xs text-slate-400 truncate">{user?.email ?? ''}</p>
            </div>
          </div>
          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium
              text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all duration-150"
          >
            <LogOut size={18} strokeWidth={2} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/25 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ─────────────── Main content ─────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Desktop top bar — shows page title */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center px-6 hidden md:flex flex-shrink-0">
          <h2 className="text-sm font-semibold text-slate-700">{currentTitle}</h2>
        </header>

        {/* Mobile top bar — hamburger + logo */}
        <header className="h-14 bg-white border-b border-slate-100 flex items-center px-4 gap-3 md:hidden flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Toggle menu"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
              <IndianRupee size={15} strokeWidth={2.5} />
            </div>
            <span className="text-sm font-bold text-slate-800">Loan EMI Tracker</span>
          </div>
        </header>

        {/* Scrollable page area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
