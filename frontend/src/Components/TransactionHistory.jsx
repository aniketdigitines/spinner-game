import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../lib/api';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import SideMenu from './SideMenu'; // Adjust the path as needed
import './TransactionHistory.css';

const TransactionHistory = () => {
  const [menuVisible, setMenuVisible] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const navigate = useNavigate();

  const toggleMenu = () => setMenuVisible(!menuVisible);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }

    const { id: userId } = jwtDecode(token);

    const fetchTransactions = async () => {
      try {
        const response = await axios.get(`${API_URL}/transactions/${userId}`);
        setTransactions(response.data.transactions);
      } catch (error) {
        console.error('Failed to fetch transactions:', error);
      }
    };

    fetchTransactions();
  }, [navigate]);

  return (
    <div className="transaction-history-container">
      <SideMenu menuVisible={menuVisible} toggleMenu={toggleMenu} />
      <h2>Transaction History</h2>
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Transaction ID</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length > 0 ? (
            transactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>{transaction.transactionId}</td>
                <td>₹{transaction.amount}</td>
                <td>{new Date(transaction.date).toLocaleDateString()}</td>
                <td>
                  <span
                    className={`status ${transaction.status.toLowerCase()}`}
                  >
                    {transaction.status}
                  </span>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4">No transactions found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionHistory;
