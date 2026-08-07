import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Mail, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const forgotSchema = z.object({
  email: z.string().email({ message: 'Invalid secure cryptomail address.' })
});

export const ForgotPassword = () => {
  const {
    register: formRegister,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' }
  });

  const onSubmit = async (data) => {
    // Simulate reset link dispatch
    await new Promise((resolve) => setTimeout(resolve, 800));
    toast.success('Passphrase reset packet dispatched! Verify your cryptomail inbox.');
  };

  return (
    <AuthLayout title="Recover Account">
      <Card glass className="p-6 border-slate-200/50 dark:border-slate-800/60 shadow-xl space-y-6">
        
        <div className="space-y-1">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
          </Link>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 mt-3">Passphrase Recovery</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Request an encrypted reset packet to load your security configuration.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Recovery Cryptomail"
            type="email"
            placeholder="e.g. keymaster@ciphervault.io"
            icon={Mail}
            error={errors.email}
            {...formRegister('email')}
          />

          <Button 
            type="submit" 
            className="w-full text-xs py-2.5 bg-gradient-to-r from-blue-600 to-blue-500" 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Requesting Reset Payload...' : 'Send Recovery Packet'}
          </Button>
        </form>

      </Card>
    </AuthLayout>
  );
};
