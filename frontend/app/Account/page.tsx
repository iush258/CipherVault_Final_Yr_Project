import Navbar from '../components/Navbar';
import Link from 'next/link';
import { 
  User, Mail, Phone, ShieldAlert, Key, 
  Fingerprint, Trash2, LogOut, Cloud, 
  ShieldCheck, FileText, HardDrive, 
  ArrowLeft, EyeOff, Copy, Smartphone, Lock
} from 'lucide-react';

export default function AccountPage() {
  const userData = {
    username: "cypher_admin",
    email: "admin@vault.io",
    phone: "+1 (555) 000-1234",
    passwordHash: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2ec3",
    publicKey: "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABgQC6q...user@vault",
    privateKey: "----------BEGIN PRIVATE KEY----------\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC6q...",
    awsKeyHash: "sha256:77af00021a8d00...f9291", 
  };

  // Mock data including unique AES Keys for each file
  const uploadedFiles = [
    { 
        id: 1, 
        name: "backup_vault_v1.enc", 
        size: "1.2 MB", 
        date: "2025-08-01", 
        aesKey: "aes-256-gcm:7f8a...92b1" 
    },
    { 
        id: 2, 
        name: "prod_db_secret.zip", 
        size: "450 KB", 
        date: "2025-08-03", 
        aesKey: "aes-256-gcm:31ec...bb09" 
    },
    { 
        id: 3, 
        name: "root_access_logs.txt", 
        size: "89 KB", 
        date: "2025-08-05", 
        aesKey: "aes-256-gcm:90da...cc12" 
    },
  ];

  return (
    <div className="min-h-screen bg-black text-zinc-300 pb-20">
      <Navbar />
      
      <main className="pt-24 px-6 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <Link href="/dashboard" className="flex items-center gap-2 text-zinc-500 hover:text-cyan-500 transition-colors mb-2 group w-fit">
              <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              <span className="text-[10px] font-mono uppercase tracking-widest font-bold">Return to Command</span>
            </Link>
            <h1 className="text-3xl font-bold text-white tracking-tight text-glow">Security Profile</h1>
          </div>
          
          <button className="flex items-center justify-center gap-2 px-6 py-2.5 bg-zinc-900 border border-zinc-800 hover:bg-red-950/30 hover:border-red-900/50 text-red-500 transition-all rounded-xl text-xs font-bold uppercase tracking-widest">
            <LogOut size={16} /> Logout Securely
          </button>
        </div>

        {/* CRITICAL WARNING */}
        <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-4">
          <div className="p-2 bg-red-500/20 rounded-lg text-red-500">
            <ShieldAlert size={20} />
          </div>
          <div>
            <h3 className="text-red-500 font-bold text-xs uppercase tracking-widest leading-none mb-1">Warning: Permanent Identity</h3>
            <p className="text-red-200/60 text-xs leading-relaxed">
               Passwords cannot be reset. <span className="font-bold text-red-400 underline">If forgotten, your account and encrypted data will be permanently locked.</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Identity, RSA Keys, and PASSWORD HASH */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Identity Card */}
            <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800">
              <h2 className="text-white font-semibold mb-6 flex items-center gap-2 uppercase text-[10px] tracking-widest">
                <User size={14} className="text-cyan-500" /> Identity
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between border-b border-zinc-800/50 pb-2">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold">Username</span>
                  <span className="text-sm font-mono text-zinc-200">{userData.username}</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800/50 pb-2">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold">Phone</span>
                  <span className="text-sm font-mono text-zinc-200">{userData.phone}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold">Email</span>
                  <span className="text-sm font-mono text-zinc-200">{userData.email}</span>
                </div>
              </div>
            </div>

            {/* PASSWORD HASH (Moved here from right side) */}
            <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 border-l-cyan-500/50">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block mb-3 flex items-center gap-2">
                <Lock size={12} className="text-cyan-500" /> Password Hash (SHA-256)
              </label>
              <div className="p-3 bg-black/50 rounded-lg border border-zinc-800 text-[10px] font-mono text-cyan-600 break-all leading-relaxed">
                {userData.passwordHash}
              </div>
            </div>

            {/* RSA Keypair */}
            <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800">
              <h2 className="text-white font-semibold mb-6 flex items-center gap-2 uppercase text-[10px] tracking-widest">
                <Key size={14} className="text-purple-500" /> RSA Keypair
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block mb-2">Public Key</label>
                  <div className="p-3 bg-black rounded-lg border border-zinc-800 font-mono text-[10px] text-zinc-400 break-all h-24 overflow-y-auto relative scrollbar-hide">
                    {userData.publicKey}
                  </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block mb-2">Private Key</label>
                  <div className="p-3 bg-black/50 rounded-lg border border-zinc-800 font-mono text-[10px] text-zinc-700 select-none">
                    *******************************************************
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: AWS Management & AES Keys */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* AWS Key Hash Info */}
            <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500">
                  <Cloud size={24} />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">AWS Key Hash</h3>
                  <p className="text-[10px] font-mono text-zinc-500">{userData.awsKeyHash}</p>
                </div>
              </div>
              <button className="px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 rounded-lg text-[10px] font-bold uppercase transition-all">
                Delete Key
              </button>
            </div>

            {/* AWS File Table with AES Keys */}
            <div className="rounded-2xl bg-zinc-900/30 border border-zinc-800 overflow-hidden">
              <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/20">
                <h2 className="text-white font-semibold uppercase text-xs tracking-widest">S3 Managed Objects</h2>
                <span className="text-[10px] font-mono bg-zinc-800 px-2 py-1 rounded text-zinc-400">Total: {uploadedFiles.length}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-black/40 text-[10px] uppercase tracking-widest text-zinc-500 border-b border-zinc-800">
                    <tr>
                      <th className="px-6 py-4">Filename</th>
                      <th className="px-6 py-4">AES Encryption Key</th>
                      <th className="px-6 py-4">Size</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                    {uploadedFiles.map((file) => (
                      <tr key={file.id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <FileText size={14} className="text-zinc-500" />
                            <span className="text-sm font-medium text-zinc-200">{file.name}</span>
                          </div>
                        </td>
                        {/* NEW AES KEY COLUMN */}
                        <td className="px-6 py-4">
                          <div className="p-1.5 bg-black/40 border border-zinc-800 rounded font-mono text-[9px] text-emerald-500/80">
                            {file.aesKey}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-[10px] font-mono text-zinc-500 italic">
                          {file.size}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button className="p-2 text-zinc-600 hover:text-red-500 transition-colors">
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bottom Security Badge */}
            <div className="flex items-center justify-center gap-4 py-4 opacity-50">
               <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-zinc-800"></div>
               <ShieldCheck size={20} className="text-zinc-600" />
               <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-zinc-800"></div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}