import { Link, useLocation } from 'react-router-dom';
import { Home, Wallet, History, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const { user } = useAuth();

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-slate-800">
      <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-bold text-lg">
            D
          </div>
          <span className="font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
            GAME SPINNER
          </span>
        </Link>

        {user && (
          <Link
            to="/wallet"
            className="flex items-center gap-2 bg-slate-800 rounded-full px-3 py-1 border border-slate-700"
          >
            <span className="text-yellow-400 font-bold">
              ₹{user.walletBalance.toFixed(2)}
            </span>
          </Link>
        )}
      </div>
    </nav>
  );
};

export const BottomNav = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const items = [
    { path: '/', icon: Home, label: 'Game' },
    { path: '/wallet', icon: Wallet, label: 'Wallet' },
    { path: '/history', icon: History, label: 'History' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-lg border-t border-slate-800 z-50 pb-safe">
      <div className="max-w-md mx-auto flex justify-around items-center h-16">
        {items.map(({ path, icon: Icon, label }) => (
          <Link
            key={path}
            to={path}
            className={`flex flex-col items-center gap-1 transition-colors ${
              isActive(path)
                ? 'text-indigo-400'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Icon size={24} strokeWidth={isActive(path) ? 2.5 : 2} />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#0f172a] pb-20 flex flex-col">
      <Navbar />
      <main className="md:max-w-md md:mx-auto p-4 animate-fade-in">
        {children}
      </main>
      <BottomNav />
    </div>
  );
};
