import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Mail, Lock, ShieldAlert, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid secure cryptomail address.' }),
  password: z.string().min(6, { message: 'Master Key passphrase must be at least 6 characters.' })
});

export const Login = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  
  const {
    register: formRegister,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data) => {
    try {
      await login(data.email, data.password);
      toast.success('Zero-Knowledge Session established. Asymmetric keys loaded.');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Authentication check failed. Invalid credentials.');
    }
  };

  return (
    <AuthLayout title="Secure Gateway">
      <Card glass className="p-6 border-slate-200/50 dark:border-slate-800/60 shadow-xl space-y-6">
        
        {/* Title */}
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Establish Session</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enter credentials. Asymmetric ECC keys will generate locally.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Cryptomail Address"
            type="email"
            placeholder="e.g. dev@ciphervault.io"
            icon={Mail}
            error={errors.email}
            {...formRegister('email')}
          />

          <div className="space-y-1">
            <Input
              label="Master Key Passphrase"
              type="password"
              placeholder="••••••••••••"
              icon={Lock}
              error={errors.password}
              {...formRegister('password')}
            />
            <div className="text-right">
              <Link 
                to="/forgot-password" 
                className="text-[11px] text-blue-500 dark:text-sky-400 font-semibold hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full text-xs py-2.5 mt-2 bg-gradient-to-r from-blue-600 to-blue-500" 
            disabled={loading}
          >
            {loading ? 'Initializing cryptographic keys...' : 'Decrypt Vault Session'}
          </Button>
        </form>

        {/* Info Box */}
        <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
            No password hash is sent in cleartext. Authenticated using local proof validation.
          </p>
        </div>

        {/* Redirect */}
        <p className="text-xs text-center text-slate-500 dark:text-slate-400">
          First time securing your storage?{' '}
          <Link to="/register" className="text-blue-500 dark:text-sky-400 font-semibold hover:underline">
            Register Client
          </Link>
        </p>

      </Card>
    </AuthLayout>
  );
};
