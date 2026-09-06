'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Hash } from 'lucide-react';
import toast from 'react-hot-toast';

const verificationSchema = z.object({
  code: z.string().regex(/^\d{6}$/, { message: 'Security token must be exactly 6 digits.' })
});

export const EmailVerification = () => {
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [resendAvailableAt, setResendAvailableAt] = React.useState(null);
  const [resending, setResending] = React.useState(false);
  const [checkingStatus, setCheckingStatus] = React.useState(true);
  const [remainingSeconds, setRemainingSeconds] = React.useState(0);

  React.useEffect(() => {
    setEmail(new URLSearchParams(window.location.search).get('email') || '');
  }, []);

  React.useEffect(() => {
    if (!email) {
      setCheckingStatus(false);
      return;
    }

    const loadVerificationStatus = async () => {
      try {
        const response = await fetch(`http://localhost:8000/auth/verification-status?email=${encodeURIComponent(email)}`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.detail || 'Could not load verification status.');

        if (result.is_verified) {
          router.push('/dashboard');
          return;
        }

        if (result.resend_available_in > 0) {
          setResendAvailableAt(Date.now() + result.resend_available_in * 1000);
        }
      } catch (error) {
        toast.error(error.message);
      } finally {
        setCheckingStatus(false);
      }
    };

    loadVerificationStatus();
  }, [email, router]);
  const { register: formRegister, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(verificationSchema),
    defaultValues: { code: '' }
  });

  React.useEffect(() => {
    if (!resendAvailableAt) return undefined;

    const updateCountdown = () => {
      const seconds = Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000));
      setRemainingSeconds(seconds);
      if (seconds === 0) setResendAvailableAt(null);
    };

    updateCountdown();
    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, [resendAvailableAt]);

  const onSubmit = async ({ code }) => {
    if (!email) {
      toast.error('Verification email is missing. Please register again.');
      return;
    }

    try {
      const response = await fetch('http://localhost:8000/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp_code: code.trim() })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || 'Verification failed.');

      toast.success('Email verified successfully.');
      router.push('/dashboard');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const resend = async () => {
    if (!email || resendAvailableAt || resending || checkingStatus) return;

    setResending(true);
    try {
      const response = await fetch('http://localhost:8000/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || 'Could not resend OTP.');

      setResendAvailableAt(Date.now() + 60 * 1000);
      toast.success('A new verification code was sent.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout>
      <Card glass className="p-6 border-slate-200/50 dark:border-slate-800/60 shadow-xl space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Verify Device Link</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">A confirmation token was sent to your registered secure email. Enter it below to unlock access.</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="6-Digit Security Code" placeholder="e.g. 847291" icon={Hash} error={errors.code} {...formRegister('code')} />
          <Button type="submit" className="w-full text-xs py-2.5 bg-gradient-to-r from-blue-600 to-blue-500" disabled={isSubmitting}>
            {isSubmitting ? 'Verifying Link...' : 'Confirm and Bind Session'}
          </Button>
        </form>
        <div className="flex justify-between items-center text-xs text-slate-500">
          <span>
            {checkingStatus
              ? 'Checking resend availability...'
              : resendAvailableAt
                ? `You can request another code in ${remainingSeconds}s`
                : "Didn't receive code?"}
          </span>
          <button type="button" onClick={resend} disabled={!email || Boolean(resendAvailableAt) || resending || checkingStatus} className="text-blue-500 font-semibold hover:underline bg-transparent border-0 outline-none disabled:cursor-not-allowed disabled:opacity-50">
            {resending ? 'Sending...' : resendAvailableAt ? `Resend in ${remainingSeconds}s` : 'Resend'}
          </button>
        </div>
      </Card>
    </AuthLayout>
  );
};
