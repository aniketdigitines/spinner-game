import { useState, useEffect } from 'react';
import { useSocket } from '../hooks/useSocket';
import { useAuth } from '../context/AuthContext';
import { MainLayout } from '../layout/Layout';
import Spinner from '../components/game/Spinner';
import { Button, Input, Card } from '../components/ui/components';
import api from '../services/api';
import toast from 'react-hot-toast';
import { History as HistoryIcon, Trash2 } from 'lucide-react';

// Simplified Colors for 10 numbers
const COLORS = [
  { name: 'red', hex: '#dc2626', label: 'Red' },
  { name: 'black', hex: '#0f172a', label: 'Black' },
  { name: 'white', hex: '#f1f5f9', label: 'White' },
  { name: 'green', hex: '#16a34a', label: 'Green' },
  { name: 'yellow', hex: '#ca8a04', label: 'Yellow' },
];

export default function Game() {
  const { spinnerState, winner } = useSocket();
  const { user, refreshProfile } = useAuth();
  const [selectedBetType, setSelectedBetType] = useState('color');
  const [selectedBetValue, setSelectedBetValue] = useState(null);
  const [betAmount, setBetAmount] = useState('10');
  const [showResult, setShowResult] = useState(false);
  const [myBids, setMyBids] = useState([]);

  // Fetch current round bids when spinnerId changes
  useEffect(() => {
    if (spinnerState.spinnerId) {
      api
        .get('/game/bids/my')
        .then((res) => {
          // Filter bids for the current round only
          const currentRoundBids = res.data.filter(
            (b) => b.spinnerId === spinnerState.spinnerId,
          );
          setMyBids(currentRoundBids);
        })
        .catch((err) => console.error('Failed to fetch bids', err));
    }
  }, [spinnerState.spinnerId]);

  // Watch for winner to refresh balance & show result
  useEffect(() => {
    if (winner && spinnerState.isBreakTime) {
      // Delay showing result until spinner roughly stops (9s)
      const timer = setTimeout(() => {
        setShowResult(true);
        refreshProfile();
      }, 9000);
      return () => clearTimeout(timer);
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShowResult(false);
    }
  }, [winner, spinnerState.isBreakTime, refreshProfile]);

  const handleSelectBet = (type, value) => {
    setSelectedBetType(type);
    setSelectedBetValue(value);
  };

  const handlePlaceBid = async () => {
    if (myBids.length > 0) {
      toast.error('You can only place one bet per round!');
      return;
    }
    if (!selectedBetValue || !betAmount) {
      toast.error('Select an option and enter amount');
      return;
    }
    // Betting is closed during break time (spinning) or last 5 seconds (aligned with backend)
    if (spinnerState.isBreakTime || spinnerState.timer < 5) {
      toast.error('Betting Closed! Wait for next round.');
      return;
    }
    if (parseInt(betAmount) > user.walletBalance) {
      toast.error('Insufficient User Balance');
      return;
    }

    try {
      const { data } = await api.post('/game/bids', {
        betType: selectedBetType,
        betValue: selectedBetValue,
        betAmount: parseInt(betAmount),
      });
      toast.success('Bid Placed!');
      refreshProfile();

      // Add new bid to list
      setMyBids((prev) => [data, ...prev]);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place bid');
    }
  };

  const handleCancelBid = async (bidId) => {
    // Check if cancellation is allowed (time > 5s)
    if (spinnerState.isBreakTime || spinnerState.timer < 5) {
      toast.error('Too late to cancel bet!');
      return;
    }

    try {
      await api.delete(`/game/bids/${bidId}`);
      toast.success('Bid Cancelled');
      refreshProfile();

      // Remove from local list
      setMyBids((prev) => prev.filter((b) => b._id !== bidId));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel bid');
    }
  };

  // Auto-select amounts
  const amounts = [10, 50, 100, 500];

  return (
    <MainLayout>
      {/* Game Header (Timer & Status) */}
      <div className="flex justify-between items-center mb-4 px-2">
        <div className="flex items-center gap-2">
          <HistoryIcon className="text-slate-500" size={20} />
          <span className="text-sm font-bold text-slate-400">
            Round ID: #{spinnerState.spinnerId?.substring(0, 6)}
          </span>
        </div>
      </div>

      {/* Status Bar / Timer */}
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-linear-to-r from-transparent via-indigo-900/50 to-transparent blur-xl"></div>
        <div className="relative flex justify-center">
          {spinnerState.isBreakTime ? (
            <div className="bg-linear-to-r from-red-900/80 to-slate-900/80 border border-red-500/50 rounded-full px-8 py-2 flex items-center gap-3 shadow-[0_0_20px_rgba(239,68,68,0.3)]">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
              <span className="font-bold text-red-100 tracking-wider uppercase text-sm">
                Spinning...
              </span>
            </div>
          ) : (
            <div className="bg-linear-to-r from-green-900/80 to-slate-900/80 border border-green-500/50 rounded-full px-8 py-2 flex items-center gap-3 shadow-[0_0_20px_rgba(34,197,94,0.3)]">
              <span className="font-bold text-green-100 tracking-wider uppercase text-sm">
                Place Your Bets
              </span>
              <div className="w-8 h-8 rounded-full bg-green-500 text-slate-900 flex items-center justify-center font-bold text-sm mx-1">
                {spinnerState.timer}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* The Wheel */}
      <Spinner
        winner={winner}
        isSpinning={spinnerState.mustSpin}
        startTimer={spinnerState.timer}
      />

      {/* Recent Winner Banner - Only shows AFTER spin completes (controlled by showResult) */}
      {showResult && winner && (
        <div className="text-center mb-6 animate-fade-in-up">
          <div className="inline-block bg-linear-to-b from-yellow-400/20 to-yellow-600/10 border border-yellow-500/30 rounded-xl p-4 min-w-50 backdrop-blur-md relative overflow-hidden">
            <div className="absolute inset-0 bg-yellow-500/10 animate-pulse"></div>
            <span className="text-xs text-yellow-500 font-bold uppercase tracking-widest block mb-1 relative z-10">
              Winner
            </span>
            <div className="text-3xl font-black text-white flex items-center justify-center gap-2 relative z-10">
              <span className="text-4xl drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]">
                {winner.prizeNumber}
              </span>
              <span className="text-lg opacity-80 capitalize">
                ({winner.winningColor})
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Betting Interface */}
      <div
        className={`transition-all duration-300 ${spinnerState.isBreakTime ? 'opacity-50 pointer-events-none grayscale' : 'opacity-100'}`}
      >
        {/* Selection Grid - Displaying BOTH Colors and Numbers */}
        <Card
          className={`border-t border-slate-700/50 bg-slate-800/80 backdrop-blur-xl space-y-6 ${myBids.length > 0 ? 'opacity-50 pointer-events-none grayscale' : ''}`}
        >
          {/* Color Row */}
          <div>
            <div className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wide">
              Select Color (x2)
            </div>
            <div className="grid grid-cols-5 gap-3">
              {COLORS.map((color) => (
                <button
                  key={color.name}
                  onClick={() => handleSelectBet('color', color.name)}
                  className={`h-14 rounded-xl border-2 transition-all active:scale-95 flex items-center justify-center relative overflow-hidden group ${
                    selectedBetType === 'color' &&
                    selectedBetValue === color.name
                      ? 'border-white scale-105 shadow-xl ring-2 ring-white/20'
                      : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color.hex }}
                >
                  {selectedBetType === 'color' &&
                    selectedBetValue === color.name && (
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <span className="text-white font-bold drop-shadow-md text-xl">
                          ✓
                        </span>
                      </div>
                    )}
                </button>
              ))}
            </div>
          </div>

          {/* Number Grid */}
          <div>
            <div className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wide">
              Select Number (x9)
            </div>
            <div className="grid grid-cols-5 gap-3">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  onClick={() => handleSelectBet('number', num.toString())}
                  className={`aspect-square text-lg font-black rounded-xl border-2 transition-all ${
                    selectedBetType === 'number' &&
                    selectedBetValue === num.toString()
                      ? 'bg-indigo-600 border-white text-white shadow-lg scale-105 ring-2 ring-indigo-400/50'
                      : 'bg-slate-700/50 border-slate-600 text-slate-300 hover:bg-slate-700 hover:border-slate-500'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-slate-700/50"></div>

          {/* Amount Selection */}
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-2">
              {amounts.map((amt) => (
                <button
                  key={amt}
                  onClick={() => setBetAmount(amt.toString())}
                  className={`py-2 rounded-lg text-xs font-bold border transition-colors ${
                    betAmount === amt.toString()
                      ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                      : 'bg-slate-900 border-slate-700 text-slate-500 hover:border-slate-500'
                  }`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>

            <div className="flex gap-3 md:justify-center justify-start">
              <Input
                className="bg-slate-900/80 border-slate-700 text-lg font-bold"
                placeholder="Custom Amount"
                type="number"
                value={betAmount}
                onChange={(e) => setBetAmount(e.target.value)}
              />
              <Button
                size="sm"
                className={`px-8 shadow-lg border transition-all ${
                  myBids.length > 0
                    ? 'bg-slate-700 border-slate-600 text-slate-400 shadow-none cursor-not-allowed'
                    : 'bg-linear-to-r from-indigo-600 to-purple-600 hover:to-purple-700 shadow-indigo-500/25 border-indigo-400/20'
                }`}
                onClick={handlePlaceBid}
                disabled={spinnerState.isBreakTime || myBids.length > 0}
              >
                {myBids.length > 0 ? 'BET PLACED' : 'PLACE BET'}
              </Button>
            </div>
          </div>
        </Card>

        {/* My Bets Section */}
        {myBids.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-bold text-slate-400 mb-3 uppercase tracking-wide flex justify-between items-center">
              <span>Your Bets</span>
              <span className="text-xs text-slate-500 font-normal normal-case">
                Cancel enabled until 5s left
              </span>
            </h3>
            <div className="space-y-2">
              {myBids.map((bid, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 animate-fade-in-left group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2 h-8 rounded-full ${bid.betType === 'color' ? 'bg-indigo-500' : 'bg-purple-500'}`}
                    ></div>
                    <div>
                      <div className="text-sm font-bold text-white capitalize">
                        {bid.betType === 'color'
                          ? bid.betValue
                          : `Number ${bid.betValue}`}
                      </div>
                      <div className="text-xs text-slate-500">
                        {bid.betType === 'color' ? '2x Payout' : '9x Payout'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="font-bold text-green-400">
                      ₹{bid.betAmount}
                    </div>
                    {/* Cancel Button - Only show if cancellation is possible */}
                    {!spinnerState.isBreakTime && spinnerState.timer >= 5 && (
                      <button
                        onClick={() => handleCancelBid(bid._id)}
                        className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-colors"
                        title="Cancel Bet"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
