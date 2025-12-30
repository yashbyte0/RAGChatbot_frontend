'use client';

import React, { useState } from 'react';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { authAPI } from '@/lib/api';
import { useStore } from '@/lib/store';
import toast from 'react-hot-toast';
import './Auth.css';

interface OTPVerifyProps {
  email: string;
  onBack: () => void;
  onSuccess: () => void;
}

const OTPVerify: React.FC<OTPVerifyProps> = ({ email, onBack, onSuccess }) => {
  const [otp, setOTP] = useState('');
  const [loading, setLoading] = useState(false);
  const setToken = useStore((state) => state.setToken);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (otp.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.verifyOTP(email, otp);
      setToken(response.access_token);
      toast.success('Successfully logged in!');
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await authAPI.requestOTP(email);
      toast.success('New OTP sent!');
    } catch (error) {
      toast.error('Failed to resend OTP');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <button onClick={onBack} className="back-button">
          <ArrowLeft size={20} />
          Back
        </button>

        <div className="auth-header">
          <ShieldCheck size={48} className="auth-icon" />
          <h1>Verify Your Email</h1>
          <p>Enter the 6-digit code sent to</p>
          <p className="email-display">{email}</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="otp">Verification Code</label>
            <input
              id="otp"
              type="text"
              className="input otp-input"
              placeholder="000000"
              value={otp}
              onChange={(e) => setOTP(e.target.value.replace(/\D/g, '').slice(0, 6))}
              disabled={loading}
              maxLength={6}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? 'Verifying...' : 'Verify Code'}
          </button>

          <button type="button" onClick={handleResend} className="btn-link">
            Didn't receive the code? Resend
          </button>
        </form>
      </div>
    </div>
  );
};

export default OTPVerify;
