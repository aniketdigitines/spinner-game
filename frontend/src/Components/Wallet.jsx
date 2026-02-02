import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../lib/api';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import SideMenu from './SideMenu'; // Adjust path as needed
import './Wallet.css';

const WalletScreen = () => {
  const [menuVisible, setMenuVisible] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [transactionId, setTransactionId] = useState('');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [upiId, setUpiId] = useState('');
  const [upiImage, setUpiImage] = useState('');
  const navigate = useNavigate();

  const toggleMenu = () => setMenuVisible(!menuVisible);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }

    const { id: userId } = jwtDecode(token);

    const fetchWalletBalance = async () => {
      try {
        const response = await axios.get(`${API_URL}/wallet/${userId}`);
        setWalletBalance(response.data.walletBalance);
      } catch (error) {
        console.error('Failed to fetch wallet balance:', error);
      }
    };

    const fetchUpiInfo = async () => {
      try {
        const response = await axios.get(`${API_URL}/get-upi`);
        if (response.data.data) {
          setUpiId(response.data.data.upiId);
          setUpiImage(`${BASE_URL}${response.data.data.upiImage}`);
        } else {
          console.warn('No UPI data found.');
        }
      } catch (error) {
        console.error('Failed to fetch UPI data:', error);
      }
    };

    fetchWalletBalance();
    fetchUpiInfo();
  }, [navigate]);

  const submitTransaction = async () => {
    try {
      const token = localStorage.getItem('token');
      const { id: userId } = jwtDecode(token);

      const response = await axios.post(`${API_URL}/wallet/add-money`, {
        userId,
        transactionId,
        amount: parseFloat(amount),
      });

      setMessage(response.data.message);
      setTransactionId('');
      setAmount('');
    } catch (error) {
      console.error('Error submitting transaction:', error);
      setMessage('Error submitting transaction');
    }
  };

  return (
    <div className="wallet-container">
      <SideMenu menuVisible={menuVisible} toggleMenu={toggleMenu} />
      <div className="wallet-balance-card">
        <h2>Wallet Balance</h2>
        <p>₹{walletBalance.toFixed(2)}</p>
      </div>

      <div className="add-money-section">
        <h3>Add Money</h3>
        <form onSubmit={(e) => e.preventDefault()}>
          <div className="form-group">
            <label htmlFor="transaction-id">Transaction ID:</label>
            <input
              id="transaction-id"
              type="text"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="amount">Amount:</label>
            <input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <button
            type="button"
            onClick={submitTransaction}
            className="submit-btn"
          >
            Submit
          </button>
        </form>
        {message && <p className="message">{message}</p>}
      </div>

      <div className="payment-info">
        <h3>Payment Info</h3>
        <p>
          Send payment to UPI ID: <strong>{upiId || 'Not available'}</strong>
        </p>
        {upiImage && (
          <img
            src={upiImage}
            alt="QR Code for UPI Payment"
            className="upi-image"
          />
        )}
      </div>
    </div>
  );
};

export default WalletScreen;
