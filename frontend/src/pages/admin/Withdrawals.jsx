import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Card } from '../../components/ui/components';
import { Check, X } from 'lucide-react';

export default function Withdrawals() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWithdrawals = async () => {
    try {
      const { data } = await api.get('/admin/withdrawals/pending');
      setWithdrawals(data);
    } catch (error) {
      toast.error('Failed to fetch withdrawals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const handleAction = async (id, status) => {
    try {
      await api.put(`/admin/withdrawals/${id}/status`, { status });
      toast.success(`Withdrawal ${status}`);
      fetchWithdrawals();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  if (loading) return <div className="text-slate-400">Loading requests...</div>;

  return (
    <div className="space-y-6">
      <Card className="p-0 overflow-hidden bg-slate-900 border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-950 text-slate-200 uppercase font-bold text-xs tracking-wider">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Details</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {withdrawals.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500">
                    No pending withdrawal requests.
                  </td>
                </tr>
              ) : (
                withdrawals.map((req) => (
                  <tr
                    key={req._id}
                    className="hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="p-4 font-medium text-white">
                      {req.userId?.username || 'Unknown'}
                    </td>
                    <td className="p-4">
                      <div className="font-mono text-xs text-slate-300">
                        {req.upiId || 'Bank Transfer'}
                      </div>
                    </td>
                    <td className="p-4 font-bold text-red-400">
                      ₹{req.amount}
                    </td>
                    <td className="p-4 text-xs">
                      {new Date(req.createdAt).toLocaleString()}
                    </td>
                    <td className="p-4 flex justify-end gap-2">
                      <button
                        onClick={() => handleAction(req._id, 'Approved')}
                        className="p-2 bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500 hover:text-white transition-all border border-green-500/20"
                        title="Approve"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        onClick={() => handleAction(req._id, 'Denied')}
                        className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                        title="Deny"
                      >
                        <X size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
