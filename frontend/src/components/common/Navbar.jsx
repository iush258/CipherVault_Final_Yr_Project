'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useTheme } from '../../context/ThemeContext';
import {
  Bell,
  Sun,
  Moon,
  Search,
  Menu,
  ShieldCheck,
  ShieldAlert,
  ChevronRight,
  Lock,
  User
} from 'lucide-react';

export const Navbar = ({ toggleSidebar, onSearch }) => {
  const { isDark, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [scrolled, setScrolled] = useState(false);

  // Fix: detect scroll to apply solid background so content doesn't show through
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const notifications = [
    { id: 1, title: 'Intrusion Blocked', desc: 'Blocked IP 185.220.101.4 trying SSH probe', time: '10m ago', urgent: true },
    { id: 2, title: 'File Shared Successfully', desc: 'Tax_Return_2025.pdf shared with finance@startup.co', time: '1h ago', urgent: false },
    { id: 3, title: 'ECC Keys Loaded', desc: 'Session asymmetric keys successfully anchored', time: '2h ago', urgent: false }
  ];

  const getBreadcrumbs = () => {
    const path = pathname.split('/').filter(Boolean);
    if (path.length === 0) return [{ name: 'Home', path: '/' }];
    return path.map((name, index) => {
      const url = `/${path.slice(0, index + 1).join('/')}`;
      const displayName = name.charAt(0).toUpperCase() + name.slice(1).replace('-', ' ');
      return { name: displayName, path: url };
    });
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchValue(val);
    if (onSearch) onSearch(val);
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header
      className={`h-16 border-b sticky top-0 z-30 flex items-center justify-between gap-2 px-3 sm:px-6 transition-all duration-200 ${
        scrolled
          ? 'border-slate-200 bg-white/95 dark:border-slate-800/80 dark:bg-[#0c121e]/95 backdrop-blur-md shadow-sm'
          : 'border-slate-200 bg-white dark:border-slate-800/80 dark:bg-[#0c121e]'
      }`}
    >
      {/* Breadcrumbs & Mobile Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          aria-label="Open navigation menu"
          className="shrink-0 min-w-10 min-h-10 p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800/80 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center text-xs font-semibold text-slate-500 dark:text-slate-400 gap-1.5">
          <Lock className="w-3.5 h-3.5 text-blue-500 mr-1" />
          <Link href="/dashboard" className="hover:text-blue-500 transition-colors">Vault</Link>
          {breadcrumbs.map((bc, idx) => (
            <React.Fragment key={bc.path}>
              <ChevronRight className="w-3 h-3 opacity-60" />
              <Link
                href={bc.path}
                className={`hover:text-blue-500 transition-colors ${idx === breadcrumbs.length - 1 ? 'text-slate-800 dark:text-slate-200' : ''}`}
              >
                {bc.name}
              </Link>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Center Search */}
      <div className="flex-1 max-w-md mx-6 hidden md:block">
        <div className="relative flex items-center">
          <Search className="absolute left-3 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Search secure database (metadata)..."
            value={searchValue}
            onChange={handleSearchChange}
            className="w-full bg-slate-50 border border-slate-200/80 rounded-lg py-1.5 pl-9 pr-4 text-xs outline-none focus:bg-white focus:border-blue-500 dark:bg-slate-900/60 dark:border-slate-800/80 dark:text-slate-200 dark:focus:bg-slate-950 dark:focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold rounded-full bg-emerald-500/10 text-emerald-500 dark:bg-emerald-500/20 border border-emerald-500/20">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Zero-Knowledge Locked</span>
        </div>

        {/* Theme Toggle — FIXED: was not applying class correctly */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800/80 dark:hover:text-slate-200 transition-colors"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800/80 dark:hover:text-slate-200 transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500"></span>
          </button>

          {showNotifications && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
              <div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-1rem))] bg-white border border-slate-200 dark:bg-[#0f172a] dark:border-slate-800/80 rounded-xl shadow-xl z-50 overflow-hidden py-1.5">
                <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">System Logs</span>
                  <span className="text-[10px] text-blue-500 font-bold hover:underline cursor-pointer">Mark all read</span>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 border-b border-slate-50 dark:border-slate-800/30 flex items-start gap-2.5 last:border-0 ${n.urgent ? 'bg-red-500/5' : ''}`}
                    >
                      {n.urgent
                        ? <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                        : <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                      }
                      <div>
                        <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">{n.title}</h5>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{n.desc}</p>
                        <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 block">{n.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Profile shortcut */}
        <Link href="/profile" aria-label="Open profile" className="shrink-0 flex items-center gap-2 border-l border-slate-200 dark:border-slate-800/80 pl-2 sm:pl-3.5">
          <span className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-500/10 text-blue-500 ring-2 ring-blue-500/20">
            <User className="w-4 h-4" />
          </span>
        </Link>
      </div>
    </header>
  );
};
