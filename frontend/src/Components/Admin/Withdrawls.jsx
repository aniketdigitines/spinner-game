import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Withdrawls.css';
import { API_URL } from '../../lib/api';

const AdminWithdrawalRequests = () => {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [transactionId, setTransactionId] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [isApprovePopupOpen, setIsApprovePopupOpen] = useState(false);
  const [isDenyPopupOpen, setIsDenyPopupOpen] = useState(false);

  // Function to fetch withdrawal requests
  const fetchRequests = async () => {
    try {
      const response = await axios.get(`${API_URL}/withdrawals`);
      setRequests(response.data);
    } catch (err) {
      console.error('Error fetching withdrawal requests:', err);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async () => {
    try {
      await axios.put(`${API_URL}/withdrawals/approve/${selectedRequest._id}`, {
        transactionId,
      });
      alert('Withdrawal request approved successfully!');
      setIsApprovePopupOpen(false);
      fetchRequests(); // Refresh requests after approval
    } catch (err) {
      alert(err.response?.data?.error || 'Error approving request');
    }
  };

  const handleDeny = async () => {
    try {
      await axios.put(`${API_URL}/withdrawals/deny/${selectedRequest._id}`, {
        cancelReason,
      });
      alert('Withdrawal request denied successfully!');
      setIsDenyPopupOpen(false);
      fetchRequests(); // Refresh requests after denial
    } catch (err) {
      alert(err.response?.data?.error || 'Error denying request');
    }
  };

  return (
    <div>
      <h2>Pending Withdrawal Requests</h2>
      <ul>
        {requests.map((request) => (
          <li key={request._id}>
            Amount: {request.amount} - Status: {request.status}
            <button
              onClick={() => {
                setSelectedRequest(request);
                setIsApprovePopupOpen(true);
              }}
            >
              Approve
            </button>
            <button
              onClick={() => {
                setSelectedRequest(request);
                setIsDenyPopupOpen(true);
              }}
            >
              Deny
            </button>
          </li>
        ))}
      </ul>

      {isApprovePopupOpen && (
        <div className="popup">
          <h3>Approve Withdrawal</h3>
          <input
            type="text"
            placeholder="Enter Transaction ID"
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value)}
          />
          <button onClick={handleApprove}>Submit</button>
          <button onClick={() => setIsApprovePopupOpen(false)}>Cancel</button>
        </div>
      )}

      {isDenyPopupOpen && (
        <div className="popup">
          <h3>Deny Withdrawal</h3>
          <textarea
            placeholder="Enter Cancel Reason"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          ></textarea>
          <button onClick={handleDeny}>Submit</button>
          <button onClick={() => setIsDenyPopupOpen(false)}>Cancel</button>
        </div>
      )}
    </div>
  );
};

export default AdminWithdrawalRequests;
