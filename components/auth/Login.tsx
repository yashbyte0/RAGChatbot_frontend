'use client';

import React, { useState } from 'react';
import { Mail } from 'lucide-react';
import { authAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import './Auth.css';

interface LoginProps {
  onOTPSent: (email: string) => void;
}

const Login: React.FC<LoginProps> = ({ onOTPSent }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      await authAPI.requestOTP(email);
      toast.success('OTP sent to your email!');
      onOTPSent(email);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <Mail size={48} className="auth-icon" />
          <h1>Welcome Back</h1>
          <p>Enter your email to receive a verification code</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? 'Sending...' : 'Send Verification Code'}
          </button>
        </form>

        <div className="auth-footer">
          <p>We'll send you a one-time password to verify your email</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
