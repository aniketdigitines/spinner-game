import { useState } from 'react';
import './register.css';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../lib/api';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    inviteCode: '82281491664',
    agree: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async () => {
    if (form.password !== form.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    if (!form.agree) {
      alert('Please accept privacy agreement');
      return;
    }

    const res = await axios.post(`${API_URL}/users/register`, {
      phone: form.phoneNumber,
      password: form.password,
      inviteCode: form.inviteCode,
    });

    alert(res.data.message);
    if (res.status === 201) {
      navigate('/home');
    }
  };

  return (
    <div className="register-container">
      <h2 className="title">Register</h2>

      <div className="input-group">
        <span className="country">+91</span>
        <input
          type="tel"
          name="phoneNumber"
          placeholder="Please enter the phone number"
          value={form.phoneNumber}
          onChange={handleChange}
        />
      </div>

      <input
        type="password"
        name="password"
        placeholder="Set password"
        value={form.password}
        onChange={handleChange}
      />

      <input
        type="password"
        name="confirmPassword"
        placeholder="Confirm password"
        value={form.confirmPassword}
        onChange={handleChange}
      />

      <input type="text" name="inviteCode" value={form.inviteCode} disabled />

      <label className="checkbox">
        <input
          type="checkbox"
          name="agree"
          checked={form.agree}
          onChange={handleChange}
        />
        I have read and agree <span>Privacy Agreement</span>
      </label>

      <button onClick={handleSubmit}>Register</button>

      <p className="login">
        I have an account <span onClick={() => navigate('/login')}>Login</span>
      </p>
    </div>
  );
}
