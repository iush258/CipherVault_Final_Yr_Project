import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { 
  FolderLock, 
  ShieldCheck, 
  Cpu, 
  Share2, 
  ChevronDown, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  ArrowRight, 
  HardDrive, 
  Lock,
  Sparkles,
  Zap,
  Globe
} from 'lucide-react';

export const Landing = () => {
  const { isDark, toggleTheme } = useTheme();
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);

  const features = [
    {
      icon: Lock,
      title: 'Zero-Knowledge Encryption',
      desc: 'All encryption and decryption runs client-side. We never receive, process, or hold your plain text keys.'
    },
    {
      icon: Cpu,
      title: 'ECC Key Pair Exchange',
      desc: 'Secures your file keys with Secp256k1 Elliptic Curve cryptography, safeguarding your file keys from brute force.'
    },
    {
      icon: Share2,
      title: 'Proxy Re-Encryption',
      desc: 'Securely share files with team members without sharing your master key, or decrypting and re-uploading.'
    },
    {
      icon: ShieldCheck,
      title: 'Intrusion Detection System',
      desc: 'Monitor real-time threat dashboards, honeypot telemetry, SQL injection blocks, and suspicious activities.'
    },
    {
      icon: HardDrive,
      title: 'Decentralized Chunk Storage',
      desc: 'Encrypted pieces of files are stored across distributed clusters, providing redundancy and resilience against cloud server hacks.'
    },
    {
      icon: Zap,
      title: 'Fast Performance',
      desc: 'Highly optimized multi-thread AES engines in Javascript execute encryption locally in milliseconds.'
    }
  ];

  const workflowSteps = [
    { step: '01', title: 'Local Key Generation', desc: 'Asymmetric ECC keys are created instantly in your browser session.' },
    { step: '02', title: 'AES-256 Symmetric Locking', desc: 'Each file is locked with a unique symmetric key before it is transmitted.' },
    { step: '03', title: 'Re-encryption Share Ring', desc: 'Share requests create re-encryption packets for target user keys without decrypting file data.' },
    { step: '04', title: 'SHA-256 Integrity Verification', desc: 'On download, the file hash is evaluated to ensure absolute zero-tamper protection.' }
  ];

  const faqs = [
    { q: 'Is my master password stored on the server?', a: 'No. Your master password is used client-side to generate cryptographic keys. Only secure hashes are stored for authentication.' },
    { q: 'What happens if I lose my private keys?', a: 'Since we hold a zero-knowledge stance, we cannot recover your files if you lose your private keys. Please backup your recovery phrase securely.' },
    { q: 'How does Proxy Re-Encryption work?', a: 'Proxy Re-Encryption allows our server to re-encrypt files from your public key to a recipient’s public key, without ever knowing the underlying plaintext of the files or key material.' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#070b13] dark:text-slate-100 transition-colors duration-200">
      
      {/* Navbar with Glassmorphism */}
      <nav className="sticky top-0 z-50 glass border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-2">
            <div className="w-8.5 h-8.5 rounded-lg bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white">
              <FolderLock className="w-4.5 h-4.5" />
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              CipherVault
            </span>
          </div>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600 dark:text-slate-400">
            <a href="#features" className="hover:text-blue-500 dark:hover:text-blue-400 transition-colors">Features</a>
            <a href="#workflow" className="hover:text-blue-500 dark:hover:text-blue-400 transition-colors">How it Works</a>
            <a href="#pricing" className="hover:text-blue-500 dark:hover:text-blue-400 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-blue-500 dark:hover:text-blue-400 transition-colors">FAQs</a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link to={isAuthenticated ? "/dashboard" : "/login"}>
              <Button size="sm">
                {isAuthenticated ? 'Go to Console' : 'Access Vault'}
              </Button>
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center gap-2">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-500"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </nav>

      {/* Mobile nav drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c121e] px-4 py-4"
          >
            <div className="flex flex-col gap-4 text-sm font-semibold text-slate-600 dark:text-slate-400">
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-500">Features</a>
              <a href="#workflow" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-500">How it Works</a>
              <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-500">Pricing</a>
              <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-500">FAQs</a>
              <Link to={isAuthenticated ? "/dashboard" : "/login"} onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full">
                  {isAuthenticated ? 'Dashboard' : 'Sign In'}
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32 px-4 sm:px-6 lg:px-8 border-b border-slate-100 dark:border-slate-900">
        <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none"></div>
        
        {/* Glow Spheres */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>
        <div className="absolute top-40 left-1/3 w-[300px] h-[300px] bg-sky-500/10 dark:bg-sky-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>

        <div className="max-w-5xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Introducing Zero-Knowledge sharing with Proxy Re-Encryption</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-none bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent"
          >
            Sovereign file security. <br className="hidden sm:inline" /> Zero storage trust required.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed"
          >
            CipherVault allows you to store files, sync directories, and share private documents with client-side zero-knowledge proofs. Even our infrastructure database cannot scan your files.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link to="/register">
              <Button size="lg" className="px-8 flex items-center gap-2">
                Create Secure Account <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <a href="#workflow">
              <Button size="lg" variant="outline" className="px-8">
                How It Works
              </Button>
            </a>
          </motion.div>
        </div>

        {/* Animated encryption workflow graphics placeholder */}
        <div className="max-w-4xl mx-auto mt-16 p-4 rounded-2xl bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
          <div className="h-44 sm:h-52 flex items-center justify-center relative">
            <div className="absolute inset-0 bg-slate-50/50 dark:bg-slate-950/40 pointer-events-none"></div>
            
            {/* Simulated Animated Cryptographic Nodes */}
            <div className="flex flex-col sm:flex-row items-center justify-between w-full max-w-2xl px-6 relative z-10 gap-6 sm:gap-0">
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-500 flex items-center justify-center shadow-lg">
                  <HardDrive className="w-6 h-6 animate-bounce" />
                </div>
                <span className="text-[10px] font-bold mt-2 text-slate-500">Local Plaintext</span>
              </div>

              <div className="hidden sm:block flex-1 h-0.5 border-t-2 border-dashed border-blue-500/30 mx-4 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-emerald-500 h-0.5 animate-pulse"></div>
              </div>

              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-tr from-blue-600 to-sky-400 text-white flex items-center justify-center shadow-lg ring-4 ring-blue-500/20">
                  <Lock className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold mt-2 bg-gradient-to-r from-blue-500 to-sky-400 bg-clip-text text-transparent">AES-256 Client Shield</span>
              </div>

              <div className="hidden sm:block flex-1 h-0.5 border-t-2 border-dashed border-emerald-500/30 mx-4"></div>

              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 flex items-center justify-center shadow-lg">
                  <Globe className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold mt-2 text-slate-500">Decentralized Cloud</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-2xl sm:text-3xl font-extrabold">End-to-End Cryptographic Infrastructure</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Engineered around trustless network models, ensuring absolute control over file life cycles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <Card key={feat.title} hoverEffect className="flex flex-col items-start gap-4">
                <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-400">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">{feat.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Workflow Timeline Section */}
      <section id="workflow" className="py-20 bg-slate-100/50 dark:bg-slate-900/20 border-y border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          
          <div className="text-center space-y-3 mb-16">
            <h2 className="text-2xl sm:text-3xl font-extrabold">Client-Side Secure Pipeline</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              The lifecycle of a single file from local select to zero-knowledge storage and recipient download.
            </p>
          </div>

          <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 space-y-12">
            {workflowSteps.map((step, idx) => (
              <div key={step.step} className="relative pl-8">
                {/* Timeline dot */}
                <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-blue-600 border-4 border-slate-50 dark:border-[#070b13] flex items-center justify-center"></div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-blue-500 dark:text-blue-400">{step.step}</span>
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{step.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Pricing Cards */}
      <section id="pricing" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-2xl sm:text-3xl font-extrabold font-sans">Transparent Crypto-Storage Plans</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Sovereign storage plans built to scale with developers and secure organizations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          
          {/* Card 1 */}
          <Card className="flex flex-col justify-between p-6">
            <div className="space-y-4">
              <span className="text-xs font-extrabold uppercase text-slate-400">Personal Dev</span>
              <div className="flex items-baseline gap-1 text-slate-800 dark:text-slate-100">
                <span className="text-3xl font-extrabold">$0</span>
                <span className="text-xs text-slate-500">/ forever</span>
              </div>
              <p className="text-xs text-slate-500">Perfect plan to secure individual keys, credential files, and tax records.</p>
              <ul className="text-xs space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800/80 text-slate-600 dark:text-slate-400">
                <li>• 10 GB Zero-Knowledge space</li>
                <li>• ECC Keypair verification</li>
                <li>• Max upload size: 100MB</li>
              </ul>
            </div>
            <Link to="/register" className="mt-8">
              <Button variant="outline" className="w-full">Sign Up Free</Button>
            </Link>
          </Card>

          {/* Card 2 */}
          <Card className="flex flex-col justify-between p-6 border-blue-500 dark:border-blue-500/50 shadow-blue-500/5 relative before:absolute before:top-0 before:left-0 before:right-0 before:h-1 before:bg-blue-600">
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase text-blue-500 flex items-center gap-1.5">
                Popular <Sparkles className="w-3 h-3" />
              </span>
              <div className="flex items-baseline gap-1 text-slate-800 dark:text-slate-100">
                <span className="text-3xl font-extrabold">$12</span>
                <span className="text-xs text-slate-500">/ month</span>
              </div>
              <p className="text-xs text-slate-500">Robust secure sharing logs, proxy re-encryption, and larger files.</p>
              <ul className="text-xs space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800/80 text-slate-600 dark:text-slate-400">
                <li>• 250 GB Encrypted Space</li>
                <li>• Full Proxy Re-Encryption Sharing</li>
                <li>• Live Intrusion Detection Dashboard</li>
                <li>• Priority API endpoints</li>
              </ul>
            </div>
            <Link to="/register" className="mt-8">
              <Button className="w-full">Upgrade Dev Pro</Button>
            </Link>
          </Card>

          {/* Card 3 */}
          <Card className="flex flex-col justify-between p-6">
            <div className="space-y-4">
              <span className="text-xs font-extrabold uppercase text-slate-400">Sovereign Enterprise</span>
              <div className="flex items-baseline gap-1 text-slate-800 dark:text-slate-100">
                <span className="text-3xl font-extrabold">$49</span>
                <span className="text-xs text-slate-500">/ month</span>
              </div>
              <p className="text-xs text-slate-500">Dedicated cloud storage buckets and team roles management.</p>
              <ul className="text-xs space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800/80 text-slate-600 dark:text-slate-400">
                <li>• 2 TB Dedicated bucket storage</li>
                <li>• Custom Cloud Provider integration</li>
                <li>• Advanced honeypots and threat triggers</li>
                <li>• SLA support</li>
              </ul>
            </div>
            <Link to="/register" className="mt-8">
              <Button variant="outline" className="w-full">Contact Security</Button>
            </Link>
          </Card>

        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-slate-100/50 dark:bg-slate-900/20 border-y border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 mb-16">
            <h2 className="text-2xl font-extrabold">Validated by Security Researchers</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="p-6 space-y-4 bg-white/50 dark:bg-slate-950/40">
              <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                "We audited CipherVault's client-side envelope encryption and local key isolation. The zero-knowledge design is completely solid. They enforce perfect forward secrecy for each uploaded block."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-300"></div>
                <div>
                  <h4 className="text-xs font-bold">Dr. Evelyn Vance</h4>
                  <span className="text-[10px] text-slate-400">Cryptographic Auditor, SecLabs</span>
                </div>
              </div>
            </Card>

            <Card className="p-6 space-y-4 bg-white/50 dark:bg-slate-950/40">
              <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                "The proxy re-encryption makes secure document sharing incredibly smooth. We share database credentials and security keys inside our team without ever creating plaintext copies on any cloud provider."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-300"></div>
                <div>
                  <h4 className="text-xs font-bold">Marcus Sterling</h4>
                  <span className="text-[10px] text-slate-400">Lead Security Engineer, DevFlow</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center space-y-3 mb-16">
          <h2 className="text-2xl font-extrabold">Security Architecture FAQs</h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div 
              key={idx}
              className="border-b border-slate-200 dark:border-slate-800 pb-4"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full flex justify-between items-center py-2 text-left font-semibold text-sm hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${activeFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {activeFaq === idx && (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-2 pl-1">
                  {faq.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-12 px-4 sm:px-6 lg:px-8 bg-white dark:bg-[#0c121e]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white">
              <FolderLock className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-sm tracking-tight text-slate-800 dark:text-slate-200">
              CipherVault
            </span>
          </div>

          <p className="text-xs text-slate-400 text-center">
            Designed for secure cloud vaults. Built with end-to-end cryptographic edge parameters.
          </p>

          <div className="flex gap-6 text-xs text-slate-400">
            <a href="#" className="hover:underline">Github API</a>
            <a href="#" className="hover:underline">PGP Keys</a>
            <a href="#" className="hover:underline">Status</a>
          </div>

        </div>
      </footer>

    </div>
  );
};
