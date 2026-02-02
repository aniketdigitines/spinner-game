import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css'; // Import your custom CSS file for styling
import { API_URL } from '../lib/api';

function Login({ setToken }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const response = await axios.post(`${API_URL}/users/login`, {
        username,
        password,
      });
      const { token } = response.data;
      localStorage.setItem('token', token);
      setToken(token); // Store token in state
      setSuccess('Login successful! Redirecting...');
      setTimeout(() => {
        navigate('/home'); // Navigate to RouletteWheel after a short delay
      }, 1000); // 1-second delay to display success message
    } catch (error) {
      setError('Login failed. Please check your credentials and try again.');
      console.error('Login failed', error);
    }
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h1>Login</h1>
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="login-button">
            Login
          </button>
          <button
            type="submit"
            onClick={() => navigate('/register')}
            className="login-button"
          >
            Register
          </button>
        </form>
        {error && <div className="login-message error">{error}</div>}
        {success && <div className="login-message success">{success}</div>}
      </div>
    </div>
  );
}

export default Login;
