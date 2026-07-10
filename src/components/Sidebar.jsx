import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { 
  LayoutDashboard, 
  Wallet, 
  ArrowUpDown, 
  PieChart, 
  Target, 
  BarChart3, 
  Calendar, 
  FileSpreadsheet, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  X
} from 'lucide-react';

const Sidebar = ({ isMobileOpen, onClose }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    if (isMobile) onClose();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Accounts', path: '/accounts', icon: Wallet },
    { name: 'Transactions', path: '/transactions', icon: ArrowUpDown },
    { name: 'Budgets', path: '/budgets', icon: PieChart },
    { name: 'Savings Goals', path: '/savings', icon: Target },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Calendar', path: '/calendar', icon: Calendar },
    { name: 'Reports', path: '/reports', icon: FileSpreadsheet },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobile && isMobileOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
        />
      )}

      <motion.div 
        animate={{ width: isMobile ? '260px' : (isCollapsed ? '72px' : '260px') }}
        className={`
          flex flex-col h-screen border-r border-slate-200 dark:border-zinc-800 transition-colors duration-200
          fixed inset-y-0 left-0 z-50 md:sticky md:z-0 md:translate-x-0
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          transition-transform md:transition-none duration-300 ease-in-out
        `}
        style={{ 
          backgroundColor: 'var(--bg-secondary)',
        }}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between p-4 h-16 border-b border-slate-200 dark:border-zinc-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex items-center justify-center p-2 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
              <TrendingUp size={20} />
            </div>
            {(!isCollapsed || isMobile) && (
              <span className="font-heading font-extrabold text-xl tracking-tight text-slate-800 dark:text-white">
                Finora
              </span>
            )}
          </div>
          
          {/* Collapse Button (Desktop Only) / Close Button (Mobile Only) */}
          {isMobile ? (
            <button 
              onClick={onClose}
              className="p-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-500 dark:text-slate-400 cursor-pointer"
            >
              <X size={16} />
            </button>
          ) : (
            <button 
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-500 dark:text-slate-400 cursor-pointer"
            >
              {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          )}
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => {
                if (isMobile) onClose();
              }}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative
                ${isActive 
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/10' 
                  : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white'}
              `}
            >
              <item.icon size={18} className="shrink-0" />
              {(!isCollapsed || isMobile) && <span className="truncate">{item.name}</span>}
              
              {/* Tooltip for collapsed mode */}
              {isCollapsed && !isMobile && (
                <div className="absolute left-16 scale-0 rounded bg-slate-900 dark:bg-white text-white dark:text-black px-2 py-1 text-xs group-hover:scale-100 transition-all z-50 pointer-events-none whitespace-nowrap">
                  {item.name}
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Footer Profile */}
        <div className="p-3 border-t border-slate-200 dark:border-zinc-800 flex flex-col gap-2">
          {(!isCollapsed || isMobile) && user && (
            <div className="flex items-center gap-3 px-2 py-1.5">
              <img 
                src={user.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'} 
                alt="User profile" 
                className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-zinc-700 bg-slate-100"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-800 dark:text-white truncate">
                  {user.full_name || user.username}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-zinc-500 truncate">
                  {user.email || 'No email'}
                </p>
              </div>
            </div>
          )}
          
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all duration-150 cursor-pointer group relative"
          >
            <LogOut size={18} className="shrink-0" />
            {(!isCollapsed || isMobile) && <span>Logout</span>}
            {isCollapsed && !isMobile && (
              <div className="absolute left-16 scale-0 rounded bg-rose-600 text-white px-2 py-1 text-xs group-hover:scale-100 transition-all z-50 pointer-events-none whitespace-nowrap">
                Logout
              </div>
            )}
          </button>
        </div>
      </motion.div>
    </>
  );
};

export default Sidebar;
