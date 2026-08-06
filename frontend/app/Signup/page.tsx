import Link from 'next/link';
import { Shield, Lock, Mail, User, Smartphone, ShieldAlert, ArrowRight } from 'lucide-react';

export default function Signup() {
  return (
    <div className="min-h-screen bg-black flex flex-col justify-center items-center px-6 py-12">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-8 group">
        <div className="p-2 bg-cyan-500 rounded-lg group-hover:shadow-[0_0_15px_rgba(6,182,212,0.5)] transition-all">
          <Shield className="text-black" size={24} />
        </div>
        <span className="font-bold text-white tracking-tighter text-2xl">VAULT.AI</span>
      </Link>

      <div className="w-full max-w-md">
        <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-8 backdrop-blur-sm shadow-2xl">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white tracking-tight">Create Security ID</h1>
            <p className="text-zinc-500 text-sm mt-1">Initialize your encrypted storage vault.</p>
          </div>

          <form className="space-y-5">
            <div>
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block mb-2">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                <input 
                  type="text" 
                  className="w-full bg-black border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white text-sm focus:border-cyan-500 outline-none transition-all font-mono"
                  placeholder="operator_01"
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
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block mb-2">Phone Number</label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                <input 
                  type="tel" 
                  className="w-full bg-black border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white text-sm focus:border-cyan-500 outline-none transition-all font-mono"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block mb-2">Master Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={16} />
                <input 
                  type="password" 
                  className="w-full bg-black border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white text-sm focus:border-cyan-500 outline-none transition-all font-mono"
                  placeholder="••••••••••••"
                />
              </div>
            </div>

            {/* SECURITY DISCLAIMER */}
            <div className="p-3 bg-red-500/5 border border-red-500/20 rounded-lg flex gap-3">
              <ShieldAlert className="text-red-500 shrink-0" size={16} />
              <p className="text-[10px] text-red-200/60 leading-tight italic">
                By clicking "Initialize", you acknowledge that we cannot reset your password if lost. Ensure you have a physical backup.
              </p>
            </div>

            <button className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-cyan-500 transition-all flex items-center justify-center gap-2 group">
              Initialize Account <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <p className="text-center text-zinc-500 text-xs mt-8 font-medium">
            Already have a Security ID? <Link href="/login" className="text-cyan-500 hover:underline">Access Vault</Link>
          </p>
        </div>
      </div>
    </div>
  );
}