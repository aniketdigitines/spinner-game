import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL, BASE_URL } from '../../lib/api';

const UpdateUpiForm = () => {
  const [upiId, setUpiId] = useState('');
  const [upiImage, setUpiImage] = useState(null);
  const [existingUpiData, setExistingUpiData] = useState(null);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Fetch existing UPI data on component mount
  useEffect(() => {
    const fetchExistingData = async () => {
      try {
        const response = await axios.get(`${API_URL}/upi`);
        if (response.data) {
          setExistingUpiData(response.data);
          setUpiId(response.data.upiId || ''); // Pre-fill the UPI ID if available
        }
      } catch (error) {
        console.error('Error fetching UPI data:', error);
        setMessage('Failed to fetch existing UPI data.');
      }
    };

    fetchExistingData();
  }, []);

  const handleUpiIdChange = (event) => {
    setUpiId(event.target.value);
  };

  const handleImageChange = (event) => {
    setUpiImage(event.target.files[0]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!upiId || !upiImage) {
      setMessage('Please fill out both fields.');
      return;
    }

    setIsLoading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('upiId', upiId);
    formData.append('files', upiImage);

    try {
      const response = await axios.post(`${API_URL}/update-upi`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.status === 200 || response.status === 201) {
        setMessage(response.data.message);
      }
    } catch (error) {
      console.error('Error updating UPI data:', error);
      setMessage('Failed to update UPI data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="update-upi-form">
      <h2>Update UPI Information</h2>
      {existingUpiData ? (
        <div>
          <p>
            <strong>Existing UPI ID:</strong> {existingUpiData.upiId}
          </p>
          <p>
            <strong>Existing UPI Image:</strong>
            <img
              src={`${BASE_URL}/${existingUpiData.upiImage}`}
              alt="Existing UPI"
              style={{ width: '100px', height: 'auto', margin: '10px 0' }}
            />
          </p>
        </div>
      ) : (
        <p>Loading existing UPI data...</p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="upiId">UPI ID:</label>
          <input
            type="text"
            id="upiId"
            value={upiId}
            onChange={handleUpiIdChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="upiImage">UPI Image:</label>
          <input
            type="file"
            id="upiImage"
            onChange={handleImageChange}
            accept="image/*"
            required
          />
        </div>

        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Uploading...' : 'Submit'}
        </button>
      </form>

      {message && <div className="message">{message}</div>}
    </div>
  );
};

export default UpdateUpiForm;
