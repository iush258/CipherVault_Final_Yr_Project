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
import { Mail, Lock, User, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const registerSchema = z.object({
  name: z.string().min(2, { message: 'Security label must be at least 2 characters.' }),
  email: z.string().email({ message: 'Invalid secure cryptomail address.' }),
  password: z.string().min(6, { message: 'Master Key passphrase must be at least 6 characters.' }),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: 'Master passwords do not match.',
  path: ['confirmPassword']
});

export const Register = () => {
  const { register: authRegister, loading } = useAuth();
  const navigate = useNavigate();

  const {
    register: formRegister,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    }
  });

  const onSubmit = async (data) => {
    try {
      await authRegister(data.name, data.email, data.password);
      toast.success('Secure User Account & ECC Key pairs initialized!');
      navigate('/verify-email');
    } catch (err) {
      toast.error('Registration failed.');
    }
  };

  return (
    <AuthLayout title="Register Device">
      <Card glass className="p-6 border-slate-200/50 dark:border-slate-800/60 shadow-xl space-y-5">
        
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Register Device</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Anchor your device with decentralized storage parameters.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Name / Device Owner"
            placeholder="e.g. Satoshi"
            icon={User}
            error={errors.name}
            {...formRegister('name')}
          />

          <Input
            label="Cryptomail Address"
            type="email"
            placeholder="e.g. node@ciphervault.io"
            icon={Mail}
            error={errors.email}
            {...formRegister('email')}
          />

          <Input
            label="Master Key Passphrase"
            type="password"
            placeholder="••••••••••••"
            icon={Lock}
            error={errors.password}
            {...formRegister('password')}
          />

          <Input
            label="Confirm Master Passphrase"
            type="password"
            placeholder="••••••••••••"
            icon={ShieldCheck}
            error={errors.confirmPassword}
            {...formRegister('confirmPassword')}
          />

          <Button 
            type="submit" 
            className="w-full text-xs py-2.5 bg-gradient-to-r from-blue-600 to-blue-500" 
            disabled={loading}
          >
            {loading ? 'Generating ECC keypairs locally...' : 'Initialize & Bind Device'}
          </Button>
        </form>

        <p className="text-xs text-center text-slate-500 dark:text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="text-blue-500 dark:text-sky-400 font-semibold hover:underline">
            Decrypt Session
          </Link>
        </p>

      </Card>
    </AuthLayout>
  );
};
