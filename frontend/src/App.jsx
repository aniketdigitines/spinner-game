import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Game from './pages/Game';
import Wallet from './pages/Wallet';
import History from './pages/History';
import Profile from './pages/Profile';

// Admin Pages
import { AdminLayout } from './layout/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import Deposits from './pages/admin/Deposits';
import Withdrawals from './pages/admin/Withdrawals';
import Settings from './pages/admin/Settings';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
// ... existing code ...
  if (!user) return <Navigate to="/login" replace />;

  return children;
};

const AdminRoute = () => {
    const { user, loading } = useAuth();
    if (loading) return <div>Loading...</div>;
    return user && user.role === 'admin' ? (
        <AdminLayout>
            <Outlet />
        </AdminLayout>
    ) : <Navigate to="/" />;
};

export default function App() {
  return (
    <div className="antialiased text-slate-200 min-h-screen bg-[#0f172a] selection:bg-indigo-500/30">
      <Toaster
// ... existing code ...
        }}
      />
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* User Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Game />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wallet"
            element={
              <ProtectedRoute>
                <Wallet />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminRoute />}>
            <Route index element={<Dashboard />} />
            <Route path="deposits" element={<Deposits />} />
            <Route path="withdrawals" element={<Withdrawals />} />
            <Route path="settings" element={<Settings />} />
          </Route>

        </Routes>
      </AuthProvider>
    </div>
  );
}

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Game />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wallet"
            element={
              <ProtectedRoute>
                <Wallet />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </div>
  );
}
