import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-6 space-y-6 relative overflow-hidden">
      
      {/* Background Matrix/Grid Overlay */}
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none"></div>

      <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 flex items-center justify-center animate-bounce">
        <ShieldAlert className="w-8 h-8" />
      </div>

      <div className="text-center space-y-2 relative z-10 max-w-sm">
        <h1 className="text-4xl font-extrabold tracking-tight">404 - Out of bounds</h1>
        <p className="text-xs text-slate-400 leading-relaxed">
          The requested cryptographic route does not exist. The vault router has blocked this probe.
        </p>
      </div>

      <Link to="/" className="relative z-10">
        <Button size="md" icon={ArrowLeft}>
          Return to Safety
        </Button>
      </Link>

    </div>
  );
};
