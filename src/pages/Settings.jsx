import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  User, 
  Settings as SettingsIcon, 
  Lock, 
  Loader2, 
  Upload,
  Globe,
  DollarSign
} from 'lucide-react';
import api from '../utils/api';
import { updateUser } from '../store/slices/authSlice';
import { Toast } from '../components/UI';

const Settings = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  
  const [activeTab, setActiveTab] = useState('profile');
  const [toast, setToast] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // Forms state
  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    avatar: null
  });

  const [systemForm, setSystemForm] = useState({
    currency: user?.currency || 'USD',
    date_format: user?.date_format || 'YYYY-MM-DD',
    time_format: user?.time_format || '24h'
  });

  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    new_password: '',
    confirm_password: ''
  });

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);

    const postData = new FormData();
    postData.append('full_name', profileForm.full_name);
    postData.append('email', profileForm.email);
    if (profileForm.avatar) {
      postData.append('avatar', profileForm.avatar);
    }

    try {
      const res = await api.patch('auth/profile/', postData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      dispatch(updateUser(res.data));
      setToast({ message: "Profile updated successfully!", type: "success" });
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.error || "Failed to update profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSystemSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    try {
      const res = await api.patch('auth/profile/', systemForm);
      dispatch(updateUser(res.data));
      setToast({ message: "System preferences saved!", type: "success" });
    } catch (err) {
      console.error(err);
      setFormError("Failed to update preferences.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setFormError("New passwords do not match.");
      return;
    }
    setIsSubmitting(true);
    setFormError(null);
    try {
      await api.post('auth/change-password/', {
        old_password: passwordForm.old_password,
        new_password: passwordForm.new_password
      });
      setToast({ message: "Password updated successfully!", type: "success" });
      setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.error || "Incorrect original password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}

      {/* Header */}
      <div>
        <h2 className="font-heading font-extrabold text-2xl text-slate-800 dark:text-white">
          Configuration Settings
        </h2>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
          Customize your profile, currency choices, date formatting, and passwords.
        </p>
      </div>

      {/* Settings Layout */}
      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Navigation Sidebar Tabs */}
        <div className="w-full md:w-64 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-3 space-y-1">
          <button
            onClick={() => { setActiveTab('profile'); setFormError(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-xs text-left cursor-pointer transition-all ${activeTab === 'profile' ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/10' : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800'}`}
          >
            <User size={16} /> Edit Profile
          </button>
          <button
            onClick={() => { setActiveTab('system'); setFormError(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-xs text-left cursor-pointer transition-all ${activeTab === 'system' ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/10' : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800'}`}
          >
            <SettingsIcon size={16} /> System Preferences
          </button>
          <button
            onClick={() => { setActiveTab('security'); setFormError(null); }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-xs text-left cursor-pointer transition-all ${activeTab === 'security' ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/10' : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800'}`}
          >
            <Lock size={16} /> Security Settings
          </button>
        </div>

        {/* Dynamic Panels */}
        <div className="flex-1 w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6">
          {formError && (
            <div className="p-3 mb-4 bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-xs rounded-xl">
              {formError}
            </div>
          )}

          {/* 1. EDIT PROFILE TAB */}
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSubmit} className="space-y-6">
              <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white border-b pb-2">
                Personal Profile Details
              </h3>
              
              <div className="flex flex-col md:flex-row gap-6 items-center">
                <img
                  src={user?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                  alt="Avatar details"
                  className="w-20 h-20 rounded-full object-cover border border-slate-200 dark:border-zinc-700 bg-slate-50"
                />
                
                <div className="space-y-1 w-full md:w-auto">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <Upload size={14} /> Upload Avatar Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProfileForm({ ...profileForm, avatar: e.target.files[0] })}
                    className="text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Username (Permanent)</label>
                  <input
                    type="text"
                    disabled
                    value={user?.username || ''}
                    className="w-full input-theme bg-slate-50 dark:bg-zinc-800 text-slate-500 opacity-70"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.full_name}
                    onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                    className="w-full input-theme"
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Email Address</label>
                  <input
                    type="email"
                    required
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="w-full input-theme"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary"
              >
                {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Save Changes'}
              </button>
            </form>
          )}

          {/* 2. SYSTEM PREFERENCES TAB */}
          {activeTab === 'system' && (
            <form onSubmit={handleSystemSubmit} className="space-y-6">
              <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white border-b pb-2">
                System Preferences & Formats
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300 flex items-center gap-1">
                    <DollarSign size={14} /> Default Currency
                  </label>
                  <select
                    value={systemForm.currency}
                    onChange={(e) => setSystemForm({ ...systemForm, currency: e.target.value })}
                    className="w-full input-theme"
                  >
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                    <option value="INR">INR (₹) - Indian Rupee</option>
                    <option value="CAD">CAD ($) - Canadian Dollar</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300 flex items-center gap-1">
                    <Globe size={14} /> Date Format
                  </label>
                  <select
                    value={systemForm.date_format}
                    onChange={(e) => setSystemForm({ ...systemForm, date_format: e.target.value })}
                    className="w-full input-theme"
                  >
                    <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-06-29)</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 29/06/2026)</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 06/29/2026)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Time Format</label>
                  <select
                    value={systemForm.time_format}
                    onChange={(e) => setSystemForm({ ...systemForm, time_format: e.target.value })}
                    className="w-full input-theme"
                  >
                    <option value="24h">24 Hour (e.g. 14:30)</option>
                    <option value="12h">12 Hour (e.g. 02:30 PM)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary"
              >
                {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Save Preferences'}
              </button>
            </form>
          )}

          {/* 3. SECURITY SETTINGS TAB */}
          {activeTab === 'security' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white border-b pb-2">
                Security Password Settings
              </h3>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Current Password</label>
                  <input
                    type="password"
                    required
                    placeholder="Enter current password"
                    value={passwordForm.old_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, old_password: e.target.value })}
                    className="w-full input-theme"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">New Password</label>
                    <input
                      type="password"
                      required
                      placeholder="Enter new password"
                      value={passwordForm.new_password}
                      onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                      className="w-full input-theme"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      placeholder="Confirm new password"
                      value={passwordForm.confirm_password}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                      className="w-full input-theme"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary"
              >
                {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Change Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
