import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { 
  Search, 
  Bell, 
  Sun, 
  Moon, 
  User, 
  Settings, 
  LogOut,
  CheckCheck,
  Menu
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { logout } from '../store/slices/authSlice';
import { 
  setNotifications, 
  setUnreadCount, 
  markRead, 
  markAllRead 
} from '../store/slices/notificationsSlice';
import api from '../utils/api';

const Navbar = ({ onMenuToggle }) => {
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  
  const { user } = useSelector((state) => state.auth);
  const { notifications, unreadCount } = useSelector((state) => state.notifications);
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Get dynamic page title based on path
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path === '/accounts') return 'My Accounts';
    if (path === '/transactions') return 'Transactions Ledger';
    if (path === '/budgets') return 'Monthly Budgets';
    if (path === '/savings') return 'Savings Goals';
    if (path === '/analytics') return 'Financial Analytics';
    if (path === '/calendar') return 'Calendar Ledger';
    if (path === '/reports') return 'Financial Reports';
    if (path === '/settings') return 'Settings';
    if (path === '/profile') return 'My Profile';
    return 'Finora';
  };

  // Close dropdowns on outside clicks
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch unread count & recent notifications
  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const countRes = await api.get('notifications/unread_count/');
      dispatch(setUnreadCount(countRes.data.unread_count));
      
      const listRes = await api.get('notifications/');
      dispatch(setNotifications(listRes.data));
    } catch (err) {
      console.error("Failed to load notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll for notifications every 60 seconds
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      await api.post('notifications/mark_all_as_read/');
      dispatch(markAllRead());
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkSingleRead = async (id) => {
    try {
      await api.patch(`notifications/${id}/`, { is_read: true });
      dispatch(markRead(id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/transactions?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header 
      className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-zinc-800 transition-colors duration-200 sticky top-0 z-40 bg-opacity-80 backdrop-blur-md"
      style={{ backgroundColor: 'var(--bg-secondary)' }}
    >
      {/* Title & Hamburger */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="p-2 -ml-2 rounded-xl text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors md:hidden cursor-pointer"
        >
          <Menu size={20} />
        </button>
        <h1 className="font-heading font-bold text-xl text-slate-800 dark:text-white truncate max-w-[180px] sm:max-w-none">
          {getPageTitle()}
        </h1>
      </div>

      {/* Action Area */}
      <div className="flex items-center gap-6">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-64 pl-10 pr-4 py-1.5 text-sm rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
          <Search size={16} className="absolute left-3.5 top-2.5 text-slate-400" />
        </form>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        {/* Notification Center */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer relative"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-[10px] text-white font-bold flex items-center justify-center rounded-full animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl overflow-hidden z-50">
              <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="font-heading font-semibold text-sm text-slate-800 dark:text-white">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button 
                    onClick={handleMarkAllRead}
                    className="text-xs text-blue-600 hover:text-blue-500 flex items-center gap-1 font-medium cursor-pointer"
                  >
                    <CheckCheck size={14} /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No notifications
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      className={`p-3.5 hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors flex flex-col gap-1 ${!notif.is_read ? 'bg-blue-50/20 dark:bg-blue-950/5' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={`font-semibold text-xs text-slate-800 dark:text-white ${!notif.is_read ? 'text-blue-600 dark:text-blue-400' : ''}`}>
                          {notif.title}
                        </span>
                        {!notif.is_read && (
                          <button 
                            onClick={() => handleMarkSingleRead(notif.id)}
                            className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-2">
                        {notif.message}
                      </p>
                      <span className="text-[9px] text-slate-400 mt-1">
                        {new Date(notif.created_at).toLocaleDateString()} {new Date(notif.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        {user && (
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 cursor-pointer p-0.5 rounded-full hover:ring-2 hover:ring-slate-200 dark:hover:ring-zinc-700 transition-all"
            >
              <img 
                src={user.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'} 
                alt="User avatar" 
                className="w-8 h-8 rounded-full object-cover bg-slate-100"
              />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-3 w-48 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl overflow-hidden z-50 py-1.5">
                <div className="px-4 py-2 border-b border-slate-100 dark:border-zinc-800 mb-1">
                  <p className="text-xs font-semibold text-slate-800 dark:text-white truncate">
                    {user.full_name || user.username}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {user.email || 'No email'}
                  </p>
                </div>
                
                <Link
                  to="/settings"
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center gap-2 px-4 py-2 text-xs text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/60"
                >
                  <Settings size={14} /> Settings
                </Link>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 w-full text-left cursor-pointer"
                >
                  <LogOut size={14} /> Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
