import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Lock, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const resetSchema = z.object({
  password: z.string().min(6, { message: 'Master password must be at least 6 characters.' }),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords must match.',
  path: ['confirmPassword']
});

export const ResetPassword = () => {
  const navigate = useNavigate();
  
  const {
    register: formRegister,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirmPassword: '' }
  });

  const onSubmit = async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    toast.success('Master Key successfully rotated. Re-encrypting key metadata...');
    navigate('/login');
  };

  return (
    <AuthLayout title="Reset Vault Keys">
      <Card glass className="p-6 border-slate-200/50 dark:border-slate-800/60 shadow-xl space-y-6">
        
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Rotate Master Passphrase</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Rotate your local encryption key. This will update your local database anchors.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="New Master Key Passphrase"
            type="password"
            placeholder="••••••••••••"
            icon={Lock}
            error={errors.password}
            {...formRegister('password')}
          />

          <Input
            label="Confirm New Passphrase"
            type="password"
            placeholder="••••••••••••"
            icon={Lock}
            error={errors.confirmPassword}
            {...formRegister('confirmPassword')}
          />

          <Button 
            type="submit" 
            className="w-full text-xs py-2.5 bg-gradient-to-r from-blue-600 to-blue-500" 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Rotating key schemas...' : 'Update Session Keys'}
          </Button>
        </form>

      </Card>
    </AuthLayout>
  );
};
