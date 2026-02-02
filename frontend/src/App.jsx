import React, { useState } from 'react';
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from 'react-router-dom';
import RouletteWheel from './Components/RouletteWheel.jsx';
import Login from './Components/Login.jsx';
import WalletScreen from './Components/Wallet.jsx';
import TransactionHistory from './Components/TransactionHistory.jsx';
import AdminPanel from './Components/Admin/Transactions.jsx';
import WithdrawalScreen from './Components/Withdrawal.jsx';
import AdminWithdrawalRequests from './Components/Admin/Withdrawls.jsx';
import UpdateUpi from './Components/Admin/UpdateUpi.jsx';
import Register from './Components/Register.jsx';
import TirangaHome from './Components/TirangaHome.jsx';
import EarningsChart from './Components/EarningsChart.jsx';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  return (
    <Router>
      <Routes>
        {/* Route for Login */}
        <Route path="/login" element={<Login setToken={setToken} />} />
        {/* Protected Route for RouletteWheel */}
        <Route
          path="/roulette"
          element={token ? <RouletteWheel /> : <Navigate to="/login" />}
        />
        <Route
          path="/wallet"
          element={token ? <WalletScreen /> : <Navigate to="/login" />}
        />
        <Route
          path="/transaction-history"
          element={token ? <TransactionHistory /> : <Navigate to="/login" />}
        />
        <Route
          path="/transaction-verification"
          element={token ? <AdminPanel /> : <Navigate to="/login" />}
        />
        <Route
          path="/withdrawals"
          element={token ? <WithdrawalScreen /> : <Navigate to="/login" />}
        />
        <Route
          path="/withdrawals-requests"
          element={
            token ? <AdminWithdrawalRequests /> : <Navigate to="/login" />
          }
        />
        <Route
          path="/home"
          element={token ? <TirangaHome /> : <Navigate to="/login" />}
        />
        <Route
          path="/earnings"
          element={token ? <EarningsChart /> : <Navigate to="/login" />}
        />
        <Route
          path="/register"
          element={token ? <RouletteWheel /> : <Register />}
        />
        <Route
          path="/update-upi"
          element={token ? <UpdateUpi /> : <Navigate to="/login" />}
        />
        {/* Redirect to Login by default */}
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
