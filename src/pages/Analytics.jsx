import React, { useEffect, useState } from 'react';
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
  LineChart,
  Line,
  Legend
} from 'recharts';
import { Sparkles, Info, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../utils/api';
import { LoadingSkeleton } from '../components/UI';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('analytics/overview/');
      setAnalytics(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#14B8A6'];

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <LoadingSkeleton className="h-80 rounded-2xl" />
          <LoadingSkeleton className="h-80 rounded-2xl" />
          <LoadingSkeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  // Get alert styles for insights
  const getInsightIcon = (type) => {
    const props = { size: 16, className: "shrink-0 mt-0.5" };
    if (type === 'success') return <CheckCircle {...props} className="text-emerald-500" />;
    if (type === 'warning') return <AlertCircle {...props} className="text-amber-500" />;
    if (type === 'danger') return <AlertCircle {...props} className="text-rose-500" />;
    return <Info {...props} className="text-blue-500" />;
  };

  const getInsightBg = (type) => {
    if (type === 'success') return 'bg-emerald-50/50 dark:bg-emerald-950/10 border-emerald-100 dark:border-emerald-950/20';
    if (type === 'warning') return 'bg-amber-50/50 dark:bg-amber-950/10 border-amber-100 dark:border-amber-950/20';
    if (type === 'danger') return 'bg-rose-50/50 dark:bg-rose-950/10 border-rose-100 dark:border-rose-950/20';
    return 'bg-blue-50/50 dark:bg-blue-950/10 border-blue-100 dark:border-blue-950/20';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="font-heading font-extrabold text-2xl text-slate-800 dark:text-white">
          Financial Analytics
        </h2>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
          Detailed visual analysis of your cash flow and categories.
        </p>
      </div>

      {/* Dynamic Insights Grid */}
      <div className="space-y-4">
        <h3 className="font-heading font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
          <Sparkles size={16} className="text-yellow-500" /> AI-Generated Financial Insights
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analytics?.insights?.map((insight, idx) => (
            <div 
              key={idx} 
              className={`p-4 border rounded-2xl flex items-start gap-3 transition-all ${getInsightBg(insight.type)}`}
            >
              {getInsightIcon(insight.type)}
              <div className="space-y-0.5">
                <h4 className="font-heading font-bold text-xs text-slate-800 dark:text-white">
                  {insight.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {insight.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trends Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Income vs Expense Trends */}
        <div className="card-theme p-6 space-y-4">
          <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
            Spending vs Income Trends
          </h3>
          <div className="h-64">
            {analytics?.monthly_trends && analytics.monthly_trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.monthly_trends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} />
                  <ChartTooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Bar dataKey="income" fill="#10B981" radius={[4, 4, 0, 0]} name="Income" />
                  <Bar dataKey="expense" fill="#EF4444" radius={[4, 4, 0, 0]} name="Expense" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">No monthly trends yet.</div>
            )}
          </div>
        </div>

        {/* Net Cash Flow Trend */}
        <div className="card-theme p-6 space-y-4">
          <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
            Monthly Net Cash Flow
          </h3>
          <div className="h-64">
            {analytics?.monthly_trends && analytics.monthly_trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.monthly_trends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} />
                  <ChartTooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                  />
                  <Legend verticalAlign="top" height={36} />
                  <Line type="monotone" dataKey="cash_flow" stroke="#3B82F6" strokeWidth={2.5} name="Cash Flow ($)" activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">No cash flow trends yet.</div>
            )}
          </div>
        </div>
      </div>

      {/* Category Breakdowns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Expenses Pie Chart */}
        <div className="card-theme p-6 space-y-6">
          <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
            Expenses Category Share
          </h3>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="h-44 w-full md:w-1/2 flex items-center justify-center">
              {analytics?.expense_breakdown && analytics.expense_breakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.expense_breakdown}
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {analytics.expense_breakdown.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.color || COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-xs text-slate-400">No expenses recorded</div>
              )}
            </div>

            <div className="flex-1 w-full space-y-2">
              {analytics?.expense_breakdown?.map((cat, idx) => (
                <div key={cat.name} className="flex items-center justify-between text-xs border-b border-slate-100 dark:border-zinc-800/50 pb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color || COLORS[idx % COLORS.length] }} />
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

        {/* Income Sources Pie Chart */}
        <div className="card-theme p-6 space-y-6">
          <h3 className="font-heading font-bold text-base text-slate-800 dark:text-white">
            Income Category Share
          </h3>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="h-44 w-full md:w-1/2 flex items-center justify-center">
              {analytics?.income_breakdown && analytics.income_breakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.income_breakdown}
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {analytics.income_breakdown.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.color || COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-xs text-slate-400">No incomes recorded</div>
              )}
            </div>

            <div className="flex-1 w-full space-y-2">
              {analytics?.income_breakdown?.map((cat, idx) => (
                <div key={cat.name} className="flex items-center justify-between text-xs border-b border-slate-100 dark:border-zinc-800/50 pb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color || COLORS[idx % COLORS.length] }} />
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
      </div>

    </div>
  );
};

export default Analytics;
