import Navbar from './components/Navbar';
// Added Download icon to the imports
import { Lock, Key, Cpu, Download, ArrowUpRight, ShieldCheck } from 'lucide-react';

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      
      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto">
        {/* Hero Info */}
        <header className="mb-10">
          <div className="flex items-center gap-2 text-cyan-500 mb-2">
            <ShieldCheck size={16} />
            <span className="text-xs font-mono uppercase tracking-widest">End-to-End Encrypted</span>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Security Command</h1>
        </header>

        {/* Major Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-cyan-500/50 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-black rounded-xl border border-zinc-800 text-cyan-500"><Lock /></div>
              <span className="text-xs text-zinc-500 font-mono">ENCR-v2</span>
            </div>
            <p className="text-zinc-400 text-sm font-medium">Stored Credentials</p>
            <p className="text-3xl font-bold text-white mt-1">1,248</p>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-cyan-500/50 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-black rounded-xl border border-zinc-800 text-purple-500"><Cpu /></div>
              <span className="text-xs text-zinc-500 font-mono">AES-256</span>
            </div>
            <p className="text-zinc-400 text-sm font-medium">Active API Keys</p>
            <p className="text-3xl font-bold text-white mt-1">32</p>
          </div>

          {/* Replaced System Health with AWS Downloads */}
          <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-emerald-500/50 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-black rounded-xl border border-zinc-800 text-emerald-500">
                <Download size={24} />
              </div>
              <span className="text-xs text-zinc-500 font-mono">AWS-S3</span>
            </div>
            <p className="text-zinc-400 text-sm font-medium">AWS Files Downloaded</p>
            <p className="text-3xl font-bold text-white mt-1">4,821</p>
          </div>
        </div>

        {/* Activity Table */}
        <div className="rounded-2xl bg-zinc-900/30 border border-zinc-800 overflow-hidden">
          <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
            <h2 className="font-bold text-lg text-white">Access Logs</h2>
            <button className="text-sm text-cyan-500 hover:text-cyan-400 transition-colors">Download Report</button>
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
                  <tr key={row} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 font-medium flex items-center gap-3 text-zinc-200">
                      <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                      Root_Admin_Access
                    </td>
                    <td className="px-6 py-4 text-zinc-400 text-sm italic">Encrypted</td>
                    <td className="px-6 py-4 text-zinc-500 text-sm">2025-08-05 23:44:12</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-zinc-500 hover:text-white transition-colors"><ArrowUpRight size={18}/></button>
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