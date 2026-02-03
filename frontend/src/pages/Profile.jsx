import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layout/Layout';
import { Button, Card } from '../components/ui/components';
import { LogOut } from 'lucide-react';

export default function Profile() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <MainLayout>
      <div className="flex flex-col items-center py-8">
        <div className="w-24 h-24 bg-linear-to-tr from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-4xl font-bold text-white mb-4 shadow-xl shadow-indigo-500/30">
          {user.username.substring(0, 1)}
        </div>
        <h2 className="text-2xl font-bold text-white">{user.username}</h2>
        <div className="text-slate-400 text-sm">ID: {user._id}</div>
      </div>

      <div className="space-y-4">
        <Card className="flex justify-between items-center">
          <span className="text-slate-400">Status</span>
          <span className="text-green-400 font-bold uppercase tracking-wider text-sm bg-green-900/30 px-2 py-1 rounded">
            {user.status}
          </span>
        </Card>

        <Card className="flex justify-between items-center">
          <span className="text-slate-400">Role</span>
          <span className="text-slate-200 capitalize">{user.role}</span>
        </Card>

        <Button variant="danger" className="w-full mt-8" onClick={logout}>
          <LogOut size={18} className="mr-2" /> Logout
        </Button>
      </div>
    </MainLayout>
  );
}
