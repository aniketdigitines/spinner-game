import { useState, useEffect } from 'react';
import {
  Users,
  Banknote,
  ArrowDownToLine,
  ArrowUpFromLine,
} from 'lucide-react';
import api from '../../services/api';
import { Card } from '../../components/ui/components';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <Card className="p-6 border-slate-800 bg-slate-900/50 backdrop-blur-sm hover:border-slate-700 transition-all">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-400 mb-1">{label}</p>
        <h3 className="text-3xl font-black text-white">{value}</h3>
      </div>
      <div
        className={`p-3 rounded-xl bg-${color}-500/10 text-${color}-500 border border-${color}-500/20`}
      >
        <Icon size={24} />
      </div>
    </div>
  </Card>
);

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingWithdrawals: 0,
    pendingDeposits: 0,
    totalWalletBalance: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/admin/stats');
        setStats(data);
      } catch (err) {
        console.error('Failed to load stats', err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard
        icon={Users}
        label="Total Users"
        value={stats.totalUsers}
        color="indigo"
      />
      <StatCard
        icon={Wallet}
        label="User Wallet Liability"
        value={`₹${stats.totalWalletBalance}`}
        color="emerald"
      />
      <StatCard
        icon={ArrowDownToLine}
        label="Pending Deposits"
        value={stats.pendingDeposits}
        color="yellow"
      />
      <StatCard
        icon={ArrowUpFromLine}
        label="Pending Withdrawals"
        value={stats.pendingWithdrawals}
        color="red"
      />
    </div>
  );
}

// Helper component for Icon not defined previously
const Wallet = ({ size }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
    <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
    <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
  </svg>
);
