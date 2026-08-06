import Link from 'next/link';
import { Shield, Lock, Mail, User, ShieldCheck, ArrowRight } from 'lucide-react';

export default function Login() {
  return (
    <div className="min-h-screen bg-black flex flex-col justify-center items-center px-6 py-12">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-8 group">
        <div className="p-2 bg-cyan-500 rounded-lg group-hover:shadow-[0_0_15px_rgba(6,182,212,0.5)] transition-all text-black">
          <Shield size={24} />
        </div>
        <span className="font-bold text-white tracking-tighter text-2xl font-mono">VAULT.AI</span>
      </Link>

      <div className="w-full max-w-md">
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm shadow-2xl">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white tracking-tight">System Login</h1>
            <p className="text-zinc-500 text-sm mt-1 uppercase tracking-widest font-mono text-[10px]">Enter Clearance Credentials</p>
          </div>

          <form className="space-y-6">
            <div>
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block mb-2">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                <input 
                  type="text" 
                  className="w-full bg-black border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white text-sm focus:border-cyan-500 outline-none transition-all font-mono"
                  placeholder="cypher_admin"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                <input 
                  type="email" 
                  className="w-full bg-black border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white text-sm focus:border-cyan-500 outline-none transition-all font-mono"
                  placeholder="admin@vault.io"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                <input 
                  type="password" 
                  className="w-full bg-black border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white text-sm focus:border-cyan-500 outline-none transition-all font-mono"
                  placeholder="••••••••••••"
                />
              </div>
            </div>

            <button className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 group shadow-[0_0_15px_rgba(8,145,178,0.2)]">
              Decrypt & Access <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          {/* NO FORGET PASSWORD OPTION - REPLACED WITH ENCOURAGEMENT */}
          <div className="mt-8 pt-8 border-t border-zinc-800/50">
            <div className="flex items-center justify-between text-xs font-medium">
               <span className="text-zinc-600">Need an account?</span>
               <Link href="/signup" className="text-white hover:text-cyan-500 transition-colors">Register Operator</Link>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 opacity-50">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span className="text-[9px] uppercase tracking-[0.2em] text-zinc-500 font-bold">End-to-End Encryption Active</span>
        </div>
      </div>
    </div>
  );
}