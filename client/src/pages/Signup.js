import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Auth.css';

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...dataToSend } = formData;
      const response = await axios.post('/api/auth/signup', dataToSend);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="new-auth-container">
      <div className="new-auth-card">
        {/* Left Side - Welcome Section */}
        <div className="auth-left">
          <div className="welcome-content">
            <h1 className="welcome-title">WELCOME !</h1>
            <p className="welcome-subtitle">Create your account<br />to get started</p>
          </div>
          <div className="doctor-illustration">
            <svg viewBox="0 0 400 600" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Simple doctor illustration */}
              <circle cx="200" cy="150" r="60" fill="#D4A574"/>
              <circle cx="185" cy="145" r="5" fill="#2C5F8D"/>
              <circle cx="215" cy="145" r="5" fill="#2C5F8D"/>
              <path d="M190 162 Q200 168 210 162" stroke="#8B6F47" strokeWidth="3" fill="none"/>
              <ellipse cx="200" cy="100" rx="70" ry="40" fill="#8B6F47"/>
              <rect x="150" y="200" width="100" height="200" rx="20" fill="#E8F4F8"/>
              <rect x="140" y="250" width="120" height="150" rx="15" fill="#FFFFFF"/>
              <rect x="165" y="220" width="70" height="40" rx="10" fill="#2C5F8D"/>
              <circle cx="230" cy="340" r="25" fill="#5DADE2" opacity="0.5"/>
              <path d="M230 325 L230 355 M215 340 L245 340" stroke="#2C5F8D" strokeWidth="3"/>
            </svg>
          </div>
        </div>

        {/* Right Side - Form Section */}
        <div className="auth-right">
          <div className="logo-section">
            <div className="logo-icon">
              <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M30 20 L50 10 L70 20 L70 50 Q70 75 50 85 Q30 75 30 50 Z" fill="#17a2b8"/>
                <path d="M42 45 Q50 50 58 45 M45 48 Q50 52 55 48" stroke="white" strokeWidth="2.5" fill="none"/>
                <ellipse cx="50" cy="35" rx="12" ry="15" fill="white"/>
                <path d="M45 30 Q50 25 55 30 M45 32 Q50 28 55 32 M45 34 Q50 31 55 34 M45 36 Q50 33 55 36" stroke="#17a2b8" strokeWidth="1.5"/>
              </svg>
            </div>
            <div className="logo-text">
              <span className="logo-name">MedPrint</span>
              <span className="logo-subtitle">Hospital</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="new-auth-form">
            <div className="form-group-new">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group-new">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group-new">
              <label>Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                />
                <button 
                  type="button" 
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <div className="form-group-new">
              <label>Confirm Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                />
                <button 
                  type="button" 
                  className="toggle-password"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {error && <span className="error-text">{error}</span>}
            </div>

            <button type="submit" className="new-btn-login" disabled={loading}>
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>

          <div className="new-auth-footer">
            <p className="signup-text">
              Already have an account? <Link to="/login" className="signup-link">Log In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
