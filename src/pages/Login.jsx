import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { TrendingUp, Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { authStart, authSuccess, authFailure } from '../store/slices/authSlice';
import api from '../utils/api';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  const [authError, setAuthError] = useState(null);

  const { 
    register, 
    handleSubmit, 
    formState: { errors } 
  } = useForm();

  const onSubmit = async (data) => {
    dispatch(authStart());
    setAuthError(null);
    try {
      // 1. Get tokens
      const tokenRes = await api.post('auth/login/', {
        username: data.username,
        password: data.password
      });

      const { access, refresh } = tokenRes.data;
      
      // Save access token temporary to axios header
      localStorage.setItem('access', access);
      
      // 2. Fetch User Profile Details
      const profileRes = await api.get('auth/profile/');
      
      // Dispatch success
      dispatch(authSuccess({
        user: profileRes.data,
        access,
        refresh
      }));
      
      navigate('/');
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.detail || err.response?.data?.error || "Invalid username or password.";
      setAuthError(errMsg);
      dispatch(authFailure(errMsg));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950 p-4 transition-colors duration-200">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-xl p-8 space-y-6">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex items-center justify-center p-3 rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/25">
            <TrendingUp size={28} />
          </div>
          <h2 className="font-heading font-extrabold text-2xl text-slate-800 dark:text-white">
            Welcome Back
          </h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Log in to manage your premium finance portfolio
          </p>
        </div>

        {/* Global Errors */}
        {(authError || error) && (
          <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl text-red-600 dark:text-red-400 text-xs">
            <AlertCircle size={16} className="shrink-0" />
            <span>{authError || error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Username
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Enter your username"
                {...register('username', { required: 'Username is required' })}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
              <Mail size={16} className="absolute left-3.5 top-3 text-slate-400" />
            </div>
            {errors.username && (
              <span className="text-[10px] text-red-500 font-medium">{errors.username.message}</span>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                placeholder="Enter your password"
                {...register('password', { required: 'Password is required' })}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
              <Lock size={16} className="absolute left-3.5 top-3 text-slate-400" />
            </div>
            {errors.password && (
              <span className="text-[10px] text-red-500 font-medium">{errors.password.message}</span>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-600/10 active:scale-[0.99] disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Loggin in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 dark:text-zinc-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-blue-600 hover:underline font-semibold">
            Create an Account
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Login;
