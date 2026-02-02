import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../lib/api';
import './AdminPanel.css'; // Import CSS for styling
import ConfirmationPopup from './ConfirmationPopup'; // Reusable confirmation popup
import './AdminPanel.css';

const AdminPanel = () => {
  const [transactions, setTransactions] = useState([]);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [actionType, setActionType] = useState(''); // Approve or Reject

  // Fetch pending transactions
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await axios.get(`${API_URL}/transactions/pending`);
        setTransactions(response.data);
      } catch (error) {
        console.error('Error fetching transactions:', error);
      }
    };
    fetchTransactions();
  }, []);

  // Handle transaction verification
  const verifyTransaction = async (transactionId, status) => {
    try {
      await axios.put(`${API_URL}/wallet/verify-transaction/${transactionId}`, {
        status,
      });
      setTransactions(
        transactions.filter((tx) => tx.transactionId !== transactionId),
      );
    } catch (error) {
      console.error('Error updating transaction status:', error);
    }
  };

  // Open confirmation popup
  const handleAction = (transaction, action) => {
    setSelectedTransaction(transaction);
    setActionType(action);
    setShowPopup(true);
  };

  // Confirm action from the popup
  const confirmAction = () => {
    if (selectedTransaction) {
      verifyTransaction(selectedTransaction.transactionId, actionType);
    }
    setShowPopup(false);
  };

  return (
    <div className="admin-panel-container">
      <h2>Pending Transactions</h2>
      <div className="transaction-list">
        {transactions.length > 0 ? (
          transactions.map((tx) => (
            <div className="transaction-card" key={tx.transactionId}>
              <p>
                <strong>Transaction ID:</strong> {tx.transactionId}
              </p>
              <p>
                <strong>Amount:</strong> ₹{tx.amount}
              </p>
              <div className="action-buttons">
                <button
                  className="approve-btn"
                  onClick={() => handleAction(tx, 'approved')}
                >
                  Approve
                </button>
                <button
                  className="reject-btn"
                  onClick={() => handleAction(tx, 'rejected')}
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        ) : (
          <p>No pending transactions.</p>
        )}
      </div>

      {/* Confirmation Popup */}
      {showPopup && (
        <ConfirmationPopup
          message={`Are you sure you want to ${actionType} this transaction?`}
          onConfirm={confirmAction}
          onCancel={() => setShowPopup(false)}
        />
      )}
    </div>
  );
};

export default AdminPanel;
