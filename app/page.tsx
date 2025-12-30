'use client';

import React, { useState, useEffect } from 'react';
import { useStore } from '@/lib/store';
import { authAPI } from '@/lib/api';
import Login from '@/components/auth/Login';
import OTPVerify from '@/components/auth/OTPVerify';
import Dashboard from '@/components/Dashboard';

type AuthStep = 'login' | 'verify' | 'authenticated';

export default function Home() {
  const [authStep, setAuthStep] = useState<AuthStep>('login');
  const [email, setEmail] = useState('');
  const { token, setUser } = useStore();

  useEffect(() => {
    if (token) {
      loadUser();
    }
  }, [token]);

  const loadUser = async () => {
    try {
      const user = await authAPI.getCurrentUser();
      setUser(user);
      setAuthStep('authenticated');
    } catch (error) {
      useStore.getState().logout();
      setAuthStep('login');
    }
  };

  const handleOTPSent = (userEmail: string) => {
    setEmail(userEmail);
    setAuthStep('verify');
  };

  const handleVerifySuccess = () => {
    setAuthStep('authenticated');
  };

  const handleBack = () => {
    setAuthStep('login');
  };

  return (
    <>
      {authStep === 'login' && <Login onOTPSent={handleOTPSent} />}
      {authStep === 'verify' && (
        <OTPVerify email={email} onBack={handleBack} onSuccess={handleVerifySuccess} />
      )}
      {authStep === 'authenticated' && <Dashboard />}
    </>
  );
}
