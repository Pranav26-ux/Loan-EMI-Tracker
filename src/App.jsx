/**
 * App.jsx — Root component
 * Sets up React Router with all routes.
 * Guards authenticated routes: redirects to /login if not logged in.
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { getAuthUser } from './utils/storage.js';
import AppShell from './components/AppShell.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Members from './pages/Members.jsx';
import Loans from './pages/Loans.jsx';
import LoanDetail from './pages/LoanDetail.jsx';
import Reports from './pages/Reports.jsx';

/**
 * ProtectedRoute: wraps any route that requires login.
 * If user is not in localStorage, redirect to /login.
 */
function ProtectedRoute({ children }) {
  const user = getAuthUser();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Protected routes — all wrapped in AppShell (sidebar layout) */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          {/* Default redirect from / to /dashboard */}
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="members" element={<Members />} />
          <Route path="loans" element={<Loans />} />
          <Route path="loans/:loanId" element={<LoanDetail />} />
          <Route path="reports" element={<Reports />} />
        </Route>

        {/* Catch-all — redirect to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
