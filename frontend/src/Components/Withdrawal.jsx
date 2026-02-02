import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../lib/api';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import './Withdrawal.css';
import SideMenu from './SideMenu';

const WithdrawalScreen = () => {
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [notes, setNotes] = useState('');
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [menuVisible, setMenuVisible] = useState(false); // State for SideMenu visibility
  const navigate = useNavigate();

  const fetchRequests = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }

    const { id: userId } = jwtDecode(token);

    try {
      const response = await axios.get(`${API_URL}/withdrawals/${userId}`, {
        params: { status: statusFilter || undefined },
      });
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching withdrawal requests:', error);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }

    const { id: userId } = jwtDecode(token);

    if (amount <= 0) {
      alert('Amount must be greater than zero.');
      return;
    }

    try {
      await axios.post(`${API_URL}/withdrawals`, {
        amount,
        paymentMethod,
        notes,
        userId,
      });
      alert('Withdrawal request submitted successfully!');
      setAmount('');
      setPaymentMethod('');
      setNotes('');
      fetchRequests();
    } catch (error) {
      alert('Error submitting request: ' + error.message);
    }
  };

  const toggleMenu = () => setMenuVisible(!menuVisible);

  return (
    <div className="withdrawal-container">
      {/* Include the SideMenu */}
      <SideMenu menuVisible={menuVisible} toggleMenu={toggleMenu} />

      <div className="form-card">
        <h2>Request a Withdrawal</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="amount">Amount:</label>
            <input
              id="amount"
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="payment-method">Payment Method:</label>
            <select
              id="payment-method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              required
            >
              <option value="">Select Payment Method</option>
              <option value="bank">Bank Transfer</option>
              <option value="paypal">PayPal</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="notes">Notes (optional):</label>
            <textarea
              id="notes"
              placeholder="Add any notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <button type="submit" className="submit-btn">
            Submit Request
          </button>
        </form>
      </div>

      <div className="requests-container">
        <h3>Your Withdrawal Requests</h3>
        <select
          className="filter-dropdown"
          onChange={(e) => setStatusFilter(e.target.value)}
          value={statusFilter}
        >
          <option value="">All</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Denied">Denied</option>
        </select>
        {requests.length === 0 ? (
          <p>No withdrawal requests found.</p>
        ) : (
          requests.map((request) => (
            <div className="request-card" key={request._id}>
              <p>
                <strong>Amount:</strong> ₹{request.amount}
              </p>
              <p className={`status status-${request.status.toLowerCase()}`}>
                <strong>Status:</strong> {request.status}
              </p>
              <p className="date">
                <strong>Date:</strong>{' '}
                {new Date(request.createdAt).toLocaleDateString()}
              </p>
              {request.notes && <p className="notes">Notes: {request.notes}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default WithdrawalScreen;
