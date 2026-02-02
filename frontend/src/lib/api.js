import axios from 'axios';
export const BASE_URL =
  import.meta.env.VITE_BACKEND_BASE_URL || 'http://localhost:5000';

export const API_URL = `${BASE_URL}/api`; // Adjust if needed

export const MAIN_URL =
  import.meta.env.VITE_MAIN_URL || 'http://localhost:5173';

console.log('API_URL:', API_URL);
// Get user details
export const getUser = async (userId) => {
  const response = await axios.get(`${API_URL}/users/${userId}`);
  return response.data;
};

// Update wallet balance
export const updateWallet = async (userId, amount) => {
  const response = await axios.patch(`${API_URL}/users/${userId}/wallet`, {
    amount,
  });
  return response.data;
};

// Place a bid
export const placeBid = async (bid) => {
  const response = await axios.post(`${API_URL}/bids`, bid);
  return response.data;
};

// Cancel a bid
export const cancelBid = async (bidId) => {
  const response = await axios.delete(`${API_URL}/bids/${bidId}`);
  return response.data;
};

// Get all bids for a user
export const getBidsForSpinner = async (spinnerId, userId) => {
  const response = await axios.get(`${API_URL}/bids/${userId}/${spinnerId}`);
  return response.data;
};

export const saveWinner = async (winner) => {
  const response = await axios.post(`${API_URL}/winners`, winner);
  return response.data;
};
