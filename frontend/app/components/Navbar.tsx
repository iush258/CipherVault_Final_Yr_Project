"use client";
import Link from 'next/link';
import { Shield, User, LogIn, UserPlus, LayoutDashboard } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-cyan-500 p-1 rounded-lg">
            <Shield className="text-black w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tighter text-white">
            CYPHER<span className="text-cyan-500">VAULT</span>
          </span>
        </Link>

        <div className="flex items-center gap-8">
          {/* <Link href="/dashboard" className="text-zinc-400 hover:text-white transition-colors text-sm font-medium flex items-center gap-2">
            <LayoutDashboard size={16}/> Dashboard
          </Link> */}
          <Link href="/Account" className="text-zinc-400 hover:text-white transition-colors text-sm font-medium flex items-center gap-2">
            <User size={16}/> Account
          </Link>
          
          <div className="h-4 w-px bg-zinc-800" />

          <Link href="/Login" className="text-zinc-400 hover:text-white transition-colors text-sm font-medium flex items-center gap-2">
            <LogIn size={16}/> Login
          </Link>
          <Link href="/Signup" className="bg-white text-black px-4 py-2 rounded-lg text-sm font-bold hover:bg-cyan-500 hover:text-white transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            Sign Up
          </Link>
        </div>
      </div>
    </nav>
  );
}