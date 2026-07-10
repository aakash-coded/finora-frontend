import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Wallet,
  Plus, 
  ArrowRight,
  Loader2,
  CalendarDays,
  Target,
  Sparkles,
  PieChart as PieIcon,
  HelpCircle,
  Briefcase,
  Zap,
  ShoppingCart,
  Car,
  Film
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import api from '../utils/api';
import { fetchAccountsStart, fetchAccountsSuccess } from '../store/slices/accountsSlice';
import { LoadingSkeleton, Modal } from '../components/UI';

// Reusable animated counter
const AnimatedCounter = ({ value, prefix = "$" }) => {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    let start = 0;
    const end = parseFloat(value) || 0;
    if (end === 0) {
      setCount(0);
      return;
    }
    const duration = 800; // ms
    const increment = end / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if ((increment > 0 && start >= end) || (increment < 0 && start <= end)) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(start);
      }
    }, 16);
    
    return () => clearInterval(timer);
  }, [value]);

  return <span>{prefix}{count.toLocaleString([], { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>;
};

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { accounts } = useSelector((state) => state.accounts);
  
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [upcomingRecurring, setUpcomingRecurring] = useState([]);
  
  // Quick Action Modal States
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txFormType, setTxFormType] = useState('expense');
  const [categories, setCategories] = useState([]);
  const [txData, setTxData] = useState({
    account: '',
    category: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
    tag_names: ''
  });
  const [isSubmittingTx, setIsSubmittingTx] = useState(false);
  const [txError, setTxError] = useState(null);

  // Fetch Dashboard Data
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Analytics
      const analRes = await api.get('analytics/overview/');
      setAnalytics(analRes.data);

      // 2. Fetch Accounts
      dispatch(fetchAccountsStart());
      const acctRes = await api.get('accounts/');
      dispatch(fetchAccountsSuccess(acctRes.data));

      // 3. Fetch Recent Transactions
      const txRes = await api.get('transactions/');
      setRecentTransactions(txRes.data.slice(0, 5));

      // 4. Fetch Recurring Transactions
      const recRes = await api.get('transactions/recurring/');
      setUpcomingRecurring(recRes.data.filter(r => r.is_active).slice(0, 3));
      
      // 5. Fetch Categories for Quick Action
      const catRes = await api.get('transactions/categories/');
      setCategories(catRes.data);

    } catch (err) {
      console.error("Failed to load dashboard statistics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleQuickTxSubmit = async (e) => {
    e.preventDefault();
    setIsSubmittingTx(true);
    setTxError(null);
    try {
      const tags = txData.tag_names ? txData.tag_names.split(',').map(t => t.trim()).filter(Boolean) : [];
      const payload = {
        account: txData.account,
        amount: parseFloat(txData.amount),
        type: txFormType,
        date: txData.date,
        notes: txData.notes,
        tag_names: tags
      };
      if (txData.category) {
        payload.category = txData.category;
      }
      await api.post('transactions/', payload);
      
      // Reset & Reload
      setIsTxModalOpen(false);
      setTxData({
        account: '',
        category: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        notes: '',
        tag_names: ''
      });
      loadDashboardData();
    } catch (err) {
      console.error(err);
      setTxError(err.response?.data?.error || err.response?.data?.detail || "Failed to log transaction.");
    } finally {
      setIsSubmittingTx(false);
    }
  };

  // Helper for rendering Lucide icons dynamically
  const renderCatIcon = (iconName, colorClass) => {
    const props = { className: colorClass, size: 18 };
    if (iconName === 'Home') return <HomeIcon {...props} />;
    if (iconName === 'ShoppingCart') return <ShoppingCart {...props} />;
    if (iconName === 'Zap') return <Zap {...props} />;
    if (iconName === 'Car') return <Car {...props} />;
    if (iconName === 'Film') return <Film {...props} />;
    if (iconName === 'Briefcase') return <Briefcase {...props} />;
    return <HelpCircle {...props} />;
  };

  const HomeIcon = ({ className, size }) => <span className={className}>🏠</span>; // fallback

  // Current formatted date
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#14B8A6'];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <LoadingSkeleton className="h-8 w-64" />
            <LoadingSkeleton className="h-4 w-40" />
          </div>
          <LoadingSkeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <LoadingSkeleton className="h-28 rounded-2xl" />
          <LoadingSkeleton className="h-28 rounded-2xl" />
          <LoadingSkeleton className="h-28 rounded-2xl" />
          <LoadingSkeleton className="h-28 rounded-2xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <LoadingSkeleton className="h-80 md:col-span-2 rounded-2xl" />
          <LoadingSkeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  // Dashboard Stats
  const totalBalance = accounts.reduce((acc, curr) => acc + parseFloat(curr.balance), 0);
  const incomeThisMonth = analytics?.total_income || 0;
  const expensesThisMonth = analytics?.total_expense || 0;
  const netSavingsThisMonth = analytics?.net_savings || 0;

  return (
    <div className="space-y-8">
      {/* Personalized Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-white leading-tight">
            Hi, {user?.full_name || user?.username}!
          </h2>
          <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400 mt-1 text-sm">
            <CalendarDays size={16} />
            <span>{formattedDate}</span>
          </div>
        </div>

        {/* Quick Action Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setTxFormType('expense'); setIsTxModalOpen(true); }}
            className="btn-primary"
          >
            <Plus size={16} /> Log Expense
          </button>
          <button
            onClick={() => { setTxFormType('income'); setIsTxModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-medium text-sm rounded-xl transition-all shadow-sm cursor-pointer"
          >
            <Plus size={16} /> Log Income
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Total Balance */}
        <div className="card-theme p-6 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">
              Total Balance
            </p>
            <h3 className="font-heading font-extrabold text-2xl text-slate-800 dark:text-white">
              <AnimatedCounter value={totalBalance} />
            </h3>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-2xl">
            <Wallet size={24} />
          </div>
        </div>

        {/* Income This Month */}
        <div className="card-theme p-6 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">
              Monthly Income
            </p>
            <h3 className="font-heading font-extrabold text-2xl text-slate-800 dark:text-white">
              <AnimatedCounter value={incomeThisMonth} />
            </h3>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-2xl">
            <TrendingUp size={24} />
          </div>
        </div>

        {/* Expenses This Month */}
        <div className="card-theme p-6 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">
              Monthly Expenses
            </p>
            <h3 className="font-heading font-extrabold text-2xl text-slate-800 dark:text-white">
              <AnimatedCounter value={expensesThisMonth} />
            </h3>
          </div>
          <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-2xl">
            <TrendingDown size={24} />
          </div>
        </div>

        {/* Net Savings This Month */}
        <div className="card-theme p-6 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">
              Net Savings
            </p>
            <h3 className={`font-heading font-extrabold text-2xl ${netSavingsThisMonth >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
              <AnimatedCounter value={netSavingsThisMonth} />
            </h3>
          </div>
          <div className="p-3 bg-cyan-50 dark:bg-cyan-950/20 text-cyan-600 dark:text-cyan-400 rounded-2xl">
            <DollarSign size={24} />
          </div>
        </div>
      </div>

      {/* AI-like Smart Insights Bar */}
      {analytics?.insights && analytics.insights.length > 0 && (
        <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-zinc-900 dark:to-zinc-800 border border-blue-100 dark:border-zinc-800 rounded-2xl flex items-start gap-3">
          <div className="p-2 bg-blue-600 text-white rounded-xl shadow-md">
            <Sparkles size={16} />
          </div>
          <div className="space-y-0.5">
            <h4 className="font-heading font-bold text-xs text-slate-800 dark:text-white">
              Finora Smart Insight: {analytics.insights[0].title}
            </h4>
            <p className="text-xs text-slate-600 dark:text-zinc-300">
              {analytics.insights[0].message}
            </p>
          </div>
        </div>
      )}

      {/* Main Charts & Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income vs Expenses Bar Chart */}
        <div className="card-theme p-6 lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
              Monthly Trends
            </h3>
            <span className="text-xs text-slate-400">Last 6 Months</span>
          </div>
          
          <div className="h-64">
            {analytics?.monthly_trends && analytics.monthly_trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.monthly_trends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} />
                  <ChartTooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                    labelStyle={{ color: 'var(--text-primary)', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="income" fill="#10B981" radius={[4, 4, 0, 0]} name="Income" />
                  <Bar dataKey="expense" fill="#EF4444" radius={[4, 4, 0, 0]} name="Expenses" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Log more income and expenses to populate monthly trends.
              </div>
            )}
          </div>
        </div>

        {/* Expense Category Breakdown Doughnut Chart */}
        <div className="card-theme p-6 space-y-6">
          <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
            Category Breakdown
          </h3>

          <div className="h-44 relative flex items-center justify-center">
            {analytics?.expense_breakdown && analytics.expense_breakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.expense_breakdown}
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {analytics.expense_breakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-400">No expenses recorded this month</div>
            )}
            
            {/* Center Stat */}
            <div className="absolute text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400">Spent This Month</span>
              <p className="font-heading font-extrabold text-base text-slate-800 dark:text-white">
                ${expensesThisMonth.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Categorized Legend List */}
          <div className="space-y-2 max-h-36 overflow-y-auto">
            {analytics?.expense_breakdown?.slice(0, 4).map((cat, index) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color || COLORS[index % COLORS.length] }} />
                  <span className="text-slate-600 dark:text-zinc-300 font-medium">{cat.name}</span>
                </div>
                <span className="font-semibold text-slate-800 dark:text-white">
                  ${cat.value.toLocaleString()} ({cat.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ledger & Targets Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions list */}
        <div className="card-theme p-6 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
              Recent Transactions
            </h3>
            <Link to="/transactions" className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-medium">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-zinc-800">
            {recentTransactions.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No transactions logged yet. Click "Log Expense" to start!
              </div>
            ) : (
              recentTransactions.map((tx) => (
                <div key={tx.id} className="py-3.5 flex items-center justify-between hover:bg-slate-50/20 dark:hover:bg-zinc-800/10 px-2 rounded-xl transition-all">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 shrink-0">
                      {renderCatIcon(tx.category_details?.icon, `text-[${tx.category_details?.color || '#3B82F6'}]`)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">
                        {tx.notes || tx.category_details?.name || "Uncategorized"}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {tx.account_name} • {new Date(tx.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <span className={`font-semibold text-sm ${tx.type === 'income' ? 'text-emerald-500' : 'text-slate-800 dark:text-white'}`}>
                    {tx.type === 'income' ? '+' : '-'}${parseFloat(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Savings Goals Widgets */}
        <div className="card-theme p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
              Savings Targets
            </h3>
            <Link to="/savings" className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-medium">
              Manage <ArrowRight size={14} />
            </Link>
          </div>

          <div className="space-y-4">
            {analytics?.savings_goals && analytics.savings_goals.length > 0 ? (
              analytics.savings_goals.slice(0, 2).map((goal) => (
                <div key={goal.name} className="space-y-2 border border-slate-100 dark:border-zinc-800/50 p-3 rounded-2xl bg-slate-50/50 dark:bg-zinc-800/10">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-950/20 text-cyan-600 dark:text-cyan-400">
                        <Target size={14} />
                      </div>
                      <span className="font-semibold text-slate-800 dark:text-white">{goal.name}</span>
                    </div>
                    <span className="font-bold text-slate-500 dark:text-zinc-400">{goal.percentage}%</span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full h-2 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-cyan-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(goal.percentage, 100)}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Current: ${goal.current.toLocaleString()}</span>
                    <span>Target: ${goal.target.toLocaleString()}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">
                No active savings goals. Set one in the Savings panel!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* QUICK TRANSACTION MODAL */}
      <Modal 
        isOpen={isTxModalOpen} 
        onClose={() => setIsTxModalOpen(false)}
        title={txFormType === 'income' ? 'Log Income Transaction' : 'Log Expense Transaction'}
      >
        {txError && (
          <div className="p-3 mb-4 bg-rose-50 dark:bg-rose-950/25 text-rose-600 dark:text-rose-400 text-xs rounded-xl border border-rose-200 dark:border-rose-900/50">
            {txError}
          </div>
        )}
        <form onSubmit={handleQuickTxSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Account / Wallet</label>
            <select
              required
              value={txData.account}
              onChange={(e) => setTxData({ ...txData, account: e.target.value })}
              className="w-full input-theme"
            >
              <option value="">Select Account</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name} (${acc.balance})</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Category</label>
            <select
              required
              value={txData.category}
              onChange={(e) => setTxData({ ...txData, category: e.target.value })}
              className="w-full input-theme"
            >
              <option value="">Select Category</option>
              {categories
                .filter(cat => cat.type === txFormType)
                .map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))
              }
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Amount ($)</label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={txData.amount}
              onChange={(e) => setTxData({ ...txData, amount: e.target.value })}
              className="w-full input-theme"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Date</label>
            <input
              type="date"
              required
              value={txData.date}
              onChange={(e) => setTxData({ ...txData, date: e.target.value })}
              className="w-full input-theme"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Notes</label>
            <input
              type="text"
              placeholder="e.g. Weekly grocery shopping"
              value={txData.notes}
              onChange={(e) => setTxData({ ...txData, notes: e.target.value })}
              className="w-full input-theme"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Tags (comma separated)</label>
            <input
              type="text"
              placeholder="e.g. food, weekly, main"
              value={txData.tag_names}
              onChange={(e) => setTxData({ ...txData, tag_names: e.target.value })}
              className="w-full input-theme"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmittingTx}
            className="w-full btn-primary justify-center font-medium mt-4 disabled:opacity-50"
          >
            {isSubmittingTx ? <Loader2 size={16} className="animate-spin" /> : 'Log Transaction'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Dashboard;
