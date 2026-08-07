import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useFiles } from '../../context/FileContext';
import { 
  ShieldAlert, 
  FolderLock, 
  LayoutDashboard, 
  HardDrive, 
  Share2, 
  UploadCloud, 
  ShieldCheck, 
  User, 
  Settings, 
  Terminal, 
  LogOut,
  ChevronRight
} from 'lucide-react';

export const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout, isAdmin } = useAuth();
  const { files } = useFiles();
  const navigate = useNavigate();

  // Calculate storage usage
  const totalStorageLimit = 500 * 1024 * 1024; // 500MB
  const totalUsed = files.reduce((acc, file) => acc + (file.size || 0), 0);
  const percentage = Math.min(100, Math.round((totalUsed / totalStorageLimit) * 100));

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Files', path: '/files', icon: HardDrive },
    { name: 'Shared Files', path: '/shared', icon: Share2 },
    { name: 'Upload', path: '/upload', icon: UploadCloud },
    { name: 'Security Dashboard', path: '/security', icon: ShieldCheck },
    { name: 'IDS Monitor', path: '/ids', icon: ShieldAlert },
    { name: 'Profile', path: '/profile', icon: User },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  if (isAdmin) {
    menuItems.push({ name: 'Admin Console', path: '/admin', icon: Terminal });
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200 bg-white dark:border-slate-800/80 dark:bg-[#0c121e] flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      
      {/* Top Header */}
      <div>
        <div className="h-16 flex items-center gap-2.5 px-6 border-b border-slate-100 dark:border-slate-800/60">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white">
            <FolderLock className="w-4.5 h-4.5" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
            CipherVault
          </span>
        </div>

        {/* Navigation list */}
        <nav className="p-4 space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={toggleSidebar}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
                  }`
                }
              >
                <Icon className="w-4.5 h-4.5" />
                <span className="flex-1">{item.name}</span>
                <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100" />
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Storage and Profile Widget */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/20">
        
        {/* Storage card */}
        <div className="mb-5 p-3 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-800/50">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
            <span>Storage Space</span>
            <span>{percentage}%</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mb-2">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                percentage > 85 ? 'bg-red-500' : percentage > 60 ? 'bg-amber-500' : 'bg-blue-600'
              }`}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {formatSize(totalUsed)} of {formatSize(totalStorageLimit)} used
          </p>
        </div>

        {/* User bar */}
        <div className="flex items-center gap-3">
          <img 
            src={user?.avatarUrl} 
            alt={user?.name} 
            className="w-9 h-9 rounded-full object-cover ring-2 ring-slate-200 dark:ring-slate-800"
          />
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user?.name}</h4>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium tracking-wider uppercase block">{user?.role}</span>
          </div>
          <button 
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 dark:hover:bg-red-500/20 transition-all"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
