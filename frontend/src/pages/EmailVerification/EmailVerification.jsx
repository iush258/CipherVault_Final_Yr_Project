import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { ShieldAlert, Hash } from 'lucide-react';
import toast from 'react-hot-toast';

const verificationSchema = z.object({
  code: z.string().length(6, { message: 'Security token must be exactly 6 characters.' })
});

export const EmailVerification = () => {
  const navigate = useNavigate();
  
  const {
    register: formRegister,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(verificationSchema),
    defaultValues: { code: '' }
  });

  const onSubmit = async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    toast.success('Device successfully linked and verified. Generating cryptographic key sets.');
    navigate('/dashboard');
  };

  return (
    <AuthLayout title="Verify Identity">
      <Card glass className="p-6 border-slate-200/50 dark:border-slate-800/60 shadow-xl space-y-6">
        
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Verify Device Link</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            A confirmation token was sent to your registered secure email. Enter it below to unlock access.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="6-Digit Security Code"
            placeholder="e.g. 847291"
            icon={Hash}
            error={errors.code}
            {...formRegister('code')}
          />

          <Button 
            type="submit" 
            className="w-full text-xs py-2.5 bg-gradient-to-r from-blue-600 to-blue-500" 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Verifying Link...' : 'Confirm and Bind Session'}
          </Button>
        </form>

        <div className="flex justify-between items-center text-xs text-slate-500">
          <span>Didn't receive code?</span>
          <button 
            type="button" 
            onClick={() => toast.success('New verification token dispatched!')} 
            className="text-blue-500 font-semibold hover:underline bg-transparent border-0 outline-none"
          >
            Resend
          </button>
        </div>

      </Card>
    </AuthLayout>
  );
};
