import Navbar from './components/Navbar';
// Added Upload, Cloud, and Plus icons
import { Lock, Key, Cpu, Download, ArrowUpRight, ShieldCheck, Upload, Cloud, Plus } from 'lucide-react';

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-black text-zinc-200 selection:bg-cyan-500/30">
      <Navbar />
      
      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto">
        {/* Header with Primary Action */}
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-cyan-500 mb-2">
              <ShieldCheck size={16} />
              <span className="text-xs font-mono uppercase tracking-widest">End-to-End Encrypted</span>
            </div>
            <h1 className="text-4xl font-bold text-white tracking-tight">Security Command</h1>
          </div>

          {/* NEW: Primary Action Button with Neon Glow */}
          <button className="group relative flex items-center gap-2 bg-white text-black px-6 py-3 rounded-xl font-bold transition-all hover:scale-[1.02] active:scale-95 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Upload size={18} className="relative z-10 group-hover:rotate-[-10deg] transition-transform" />
            <span className="relative z-10">Deploy to AWS</span>
            {/* Glow Effect */}
            <div className="absolute inset-0 shadow-[0_0_20px_rgba(34,211,238,0.5)] opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </header>

        {/* Major Stats Grid - Changed to 4 columns to fit Upload Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          
          {/* NEW: Interactive Upload Card */}
          <div className="group relative p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 border-dashed hover:border-cyan-500/50 transition-all cursor-pointer overflow-hidden">
            <div className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-cyan-500/10 rounded-xl border border-cyan-500/20 text-cyan-400 group-hover:scale-110 transition-transform">
                <Cloud size={24} />
              </div>
              <Plus size={16} className="text-zinc-600 group-hover:text-cyan-500 transition-colors" />
            </div>
            <p className="text-white text-sm font-bold">Upload to S3</p>
            <p className="text-zinc-500 text-xs mt-1">Drag & drop or click to browse</p>
            
            {/* Animated Progress Bar (Decorative) */}
            <div className="mt-4 h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
              <div className="h-full bg-cyan-500 w-0 group-hover:w-full transition-all duration-1000 ease-out" />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-cyan-500/50 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-black rounded-xl border border-zinc-800 text-cyan-500"><Lock /></div>
              <span className="text-xs text-zinc-500 font-mono">ENCR-v2</span>
            </div>
            <p className="text-zinc-400 text-sm font-medium">Stored Credentials</p>
            <p className="text-3xl font-bold text-white mt-1">1,248</p>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-purple-500/50 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-black rounded-xl border border-zinc-800 text-purple-500"><Cpu /></div>
              <span className="text-xs text-zinc-500 font-mono">AES-256</span>
            </div>
            <p className="text-zinc-400 text-sm font-medium">Active API Keys</p>
            <p className="text-3xl font-bold text-white mt-1">32</p>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-emerald-500/50 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-black rounded-xl border border-zinc-800 text-emerald-500">
                <Download size={24} />
              </div>
              <span className="text-xs text-zinc-500 font-mono">AWS-S3</span>
            </div>
            <p className="text-zinc-400 text-sm font-medium">AWS Downloads</p>
            <p className="text-3xl font-bold text-white mt-1">4,821</p>
          </div>
        </div>

        {/* Activity Table */}
        <div className="rounded-2xl bg-zinc-900/30 border border-zinc-800 overflow-hidden backdrop-blur-sm">
          <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
            <h2 className="font-bold text-lg text-white">Access Logs</h2>
            <button className="text-sm text-cyan-500 hover:text-cyan-400 transition-colors flex items-center gap-1">
              <Download size={14} />
              Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-xs text-zinc-500 uppercase bg-black/20">
                <tr>
                  <th className="px-6 py-4">Resource</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {[1, 2, 3].map((row) => (
                  <tr key={row} className="hover:bg-white/[0.02] transition-colors group/row">
                    <td className="px-6 py-4 font-medium flex items-center gap-3 text-zinc-200">
                      <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                      Root_Admin_Access
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs px-2 py-1 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                        Encrypted
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-500 text-sm font-mono">2025-08-05 23:44:12</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-zinc-500 group-hover/row:text-cyan-400 transition-colors">
                        <ArrowUpRight size={18}/>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}