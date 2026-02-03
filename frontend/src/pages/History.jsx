import { useEffect, useState } from 'react';
import { MainLayout } from '../layout/Layout';
import { Card } from '../components/ui/components';
import api from '../services/api';

export default function History() {
  const [bids, setBids] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState('bids');

  const fetchData = async () => {
    try {
      if (activeTab === 'bids') {
        const { data } = await api.get('/game/bids/my');
        setBids(data);
      } else {
        const { data: deposits } = await api.get('/wallet/transactions');
        const { data: withdrawals } = await api.get('/wallet/withdrawals');
        // Merge and sort
        const combined = [
          ...deposits.map((d) => ({ ...d, type: 'deposit' })),
          ...withdrawals.map((w) => ({ ...w, type: 'withdrawal' })),
        ].sort(
          (a, b) =>
            new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt),
        );

        setTransactions(combined);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  return (
    <MainLayout>
      <h1 className="text-2xl font-bold text-white mb-6">Activity History</h1>

      <div className="flex bg-slate-900 rounded-xl p-1 mb-6">
        <button
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'bids' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
          onClick={() => setActiveTab('bids')}
        >
          Game Bids
        </button>
        <button
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'transactions' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
          onClick={() => setActiveTab('transactions')}
        >
          Transactions
        </button>
      </div>

      <div className="space-y-3">
        {activeTab === 'bids'
          ? bids.map((bid) => (
              <Card
                key={bid._id}
                className="p-4 flex justify-between items-center shadow-sm hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="font-bold text-white capitalize">
                    {bid.betType}: {bid.betValue}
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(bid.date).toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-red-400">
                    -₹{bid.betAmount}
                  </div>
                  {/* <div className="text-[10px] text-slate-500 outline outline-1 outline-slate-700 px-1 rounded">PENDING</div> */}
                  {/* Status tracking for bids is complex without result linking, keeping simple for now */}
                </div>
              </Card>
            ))
          : transactions.map((txn) => (
              <Card
                key={txn._id}
                className="p-4 flex justify-between items-center"
              >
                <div>
                  <div className="font-bold text-white capitalize">
                    {txn.type}
                  </div>
                  <div className="text-xs text-slate-500">
                    {txn.type === 'deposit'
                      ? `Txn: ${txn.transactionId}`
                      : txn.paymentMethod}
                  </div>
                  <div className="text-[10px] text-slate-600">
                    {new Date(txn.date || txn.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={`font-bold ${txn.type === 'deposit' ? 'text-green-400' : 'text-white'}`}
                  >
                    {txn.type === 'deposit' ? '+' : '-'}₹{txn.amount}
                  </div>
                  <div
                    className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full inline-block mt-1 ${
                      txn.status.toLowerCase() === 'approved'
                        ? 'bg-green-500/20 text-green-400'
                        : txn.status.toLowerCase() === 'rejected' ||
                            txn.status.toLowerCase() === 'denied'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-yellow-500/20 text-yellow-500'
                    }`}
                  >
                    {txn.status}
                  </div>
                </div>
              </Card>
            ))}

        {activeTab === 'bids' && bids.length === 0 && (
          <div className="text-center text-slate-500 py-10">No bids yet</div>
        )}
        {activeTab === 'transactions' && transactions.length === 0 && (
          <div className="text-center text-slate-500 py-10">
            No transactions yet
          </div>
        )}
      </div>
    </MainLayout>
  );
}
