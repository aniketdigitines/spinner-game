import { useState, useEffect } from 'react';
import { MainLayout } from '../layout/Layout';
import { Button, Input, Card } from '../components/ui/components';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { QrCode, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

export default function Wallet() {
  const { user, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('deposit');
  const [upiDetails, setUpiDetails] = useState(null);
  const [amount, setAmount] = useState('');
  const [txnId, setTxnId] = useState('');
  const [withdrawalDetails, setWithdrawalDetails] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    refreshProfile();
    fetchUpi();
  }, []);

  const fetchUpi = async () => {
    try {
      const { data } = await api.get('/wallet/upi');
      setUpiDetails(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.post('/wallet/deposit', {
        transactionId: txnId,
        amount: parseInt(amount),
      });
      toast.success('Deposit request submitted');
      setAmount('');
      setTxnId('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Deposit failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.post('/wallet/withdraw', {
        amount: parseInt(amount),
        paymentMethod: 'UPI/Bank',
        notes: withdrawalDetails,
      });
      toast.success('Withdrawal requested');
      setAmount('');
      setWithdrawalDetails('');
      refreshProfile();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Withdrawal failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MainLayout>
      <Card className="bg-linear-to-br from-indigo-900 to-slate-900 border-indigo-500/30 mb-6">
        <div className="text-slate-400 text-sm font-medium mb-1">
          Total Balance
        </div>
        <div className="text-4xl font-bold text-white">
          ₹{user?.walletBalance?.toFixed(2) || '0.00'}
        </div>
      </Card>

      <div className="flex bg-slate-900 rounded-xl p-1 mb-6">
        <button
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'deposit' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500'}`}
          onClick={() => setActiveTab('deposit')}
        >
          <ArrowDownLeft size={16} /> Deposit
        </button>
        <button
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'withdraw' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500'}`}
          onClick={() => setActiveTab('withdraw')}
        >
          <ArrowUpRight size={16} /> Withdraw
        </button>
      </div>

      <Card>
        {activeTab === 'deposit' ? (
          <div className="space-y-6">
            <div className="text-center p-4 bg-white rounded-xl">
              {upiDetails?.upiImage ? (
                <img
                  src={`http://localhost:5000${upiDetails.upiImage}`}
                  alt="UPI QR"
                  className="mx-auto w-48 h-48 object-contain"
                />
              ) : (
                <div className="w-48 h-48 mx-auto bg-slate-200 flex items-center justify-center rounded-lg text-slate-400">
                  <QrCode size={48} />
                </div>
              )}
              <p className="mt-2 font-mono text-slate-800 font-bold">
                {upiDetails?.upiId || 'Loading UPI...'}
              </p>
            </div>
            <div className="text-xs text-center text-slate-400">
              Scan QR or copy UPI ID to pay. Then enter details below.
            </div>

            <form onSubmit={handleDeposit} className="space-y-4">
              <Input
                label="Amount Paid"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
              <Input
                label="Transaction ID (UTR)"
                value={txnId}
                onChange={(e) => setTxnId(e.target.value)}
                required
              />
              <Button type="submit" className="w-full" isLoading={isLoading}>
                Submit Request
              </Button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleWithdraw} className="space-y-4">
            <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-yellow-200 text-sm">
              ⚠️ Withdrawals are processed within 24 hours.
            </div>
            <Input
              label="Amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <Input
              label="Bank / UPI Details"
              placeholder="Ex: 9876543210@ybl or Account No..."
              value={withdrawalDetails}
              onChange={(e) => setWithdrawalDetails(e.target.value)}
              required
            />
            <Button type="submit" className="w-full" isLoading={isLoading}>
              Request Withdrawal
            </Button>
          </form>
        )}
      </Card>
    </MainLayout>
  );
}
