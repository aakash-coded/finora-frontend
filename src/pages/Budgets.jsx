import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Calendar, 
  AlertTriangle,
  Loader2,
  CheckCircle,
  HelpCircle,
  Briefcase,
  Zap,
  ShoppingCart,
  Car,
  Film
} from 'lucide-react';
import api from '../utils/api';
import { 
  fetchBudgetsStart, 
  fetchBudgetsSuccess, 
  fetchBudgetsFailure,
  addBudget,
  updateBudget,
  deleteBudget
} from '../store/slices/budgetsSlice';
import { setCategories } from '../store/slices/transactionsSlice';
import { Modal, LoadingSkeleton, Toast } from '../components/UI';

const Budgets = () => {
  const dispatch = useDispatch();
  const { budgets, loading } = useSelector((state) => state.budgets);
  const { categories } = useSelector((state) => state.transactions);
  
  // Date states for filtering
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  // Modals & States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  
  const [editingBudget, setEditingBudget] = useState(null);
  const [deletingBudget, setDeletingBudget] = useState(null);
  const [toast, setToast] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    category: '',
    amount_limit: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear()
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const fetchBudgets = async () => {
    dispatch(fetchBudgetsStart());
    try {
      const res = await api.get('budgets/');
      dispatch(fetchBudgetsSuccess(res.data));
    } catch (err) {
      dispatch(fetchBudgetsFailure(err.response?.data?.detail || "Failed to load budgets."));
    }
  };

  const fetchCategories = async () => {
    try {
      const catRes = await api.get('transactions/categories/');
      dispatch(setCategories(catRes.data));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBudgets();
    fetchCategories();
  }, []);

  const handleOpenAdd = () => {
    setEditingBudget(null);
    setFormData({
      category: '',
      amount_limit: '',
      month: selectedMonth,
      year: selectedYear
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b) => {
    setEditingBudget(b);
    setFormData({
      category: b.category,
      amount_limit: b.amount_limit,
      month: b.month,
      year: b.year
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (b) => {
    setDeletingBudget(b);
    setIsDeleteOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    try {
      if (editingBudget) {
        const res = await api.put(`budgets/${editingBudget.id}/`, {
          category: formData.category,
          amount_limit: parseFloat(formData.amount_limit),
          month: parseInt(formData.month),
          year: parseInt(formData.year)
        });
        dispatch(updateBudget(res.data));
        setToast({ message: "Budget updated successfully!", type: "success" });
      } else {
        const res = await api.post('budgets/', {
          category: formData.category,
          amount_limit: parseFloat(formData.amount_limit),
          month: parseInt(formData.month),
          year: parseInt(formData.year)
        });
        dispatch(addBudget(res.data));
        setToast({ message: "Budget set successfully!", type: "success" });
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.error || err.response?.data?.non_field_errors?.[0] || err.response?.data?.detail || "You may already have a budget set for this category in this month.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!deletingBudget) return;
    setIsSubmitting(true);
    try {
      await api.delete(`budgets/${deletingBudget.id}/`);
      dispatch(deleteBudget(deletingBudget.id));
      setToast({ message: "Budget limit removed.", type: "info" });
      setIsDeleteOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter budgets based on selector
  const filteredBudgets = budgets.filter(
    b => b.month === parseInt(selectedMonth) && b.year === parseInt(selectedYear)
  );

  const months = [
    { value: 1, name: 'January' },
    { value: 2, name: 'February' },
    { value: 3, name: 'March' },
    { value: 4, name: 'April' },
    { value: 5, name: 'May' },
    { value: 6, name: 'June' },
    { value: 7, name: 'July' },
    { value: 8, name: 'August' },
    { value: 9, name: 'September' },
    { value: 10, name: 'October' },
    { value: 11, name: 'November' },
    { value: 12, name: 'December' },
  ];

  const years = [selectedYear - 1, selectedYear, selectedYear + 1];

  const getProgressBarColor = (percentage) => {
    if (percentage >= 100) return 'bg-rose-500';
    if (percentage >= 80) return 'bg-amber-500';
    return 'bg-blue-600';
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-extrabold text-2xl text-slate-800 dark:text-white">
            Monthly Budgets
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Establish spending caps for various expense categories.
          </p>
        </div>
        <button onClick={handleOpenAdd} className="btn-primary">
          <Plus size={16} /> Set Category Budget
        </button>
      </div>

      {/* Selectors Panel */}
      <div className="card-theme p-4 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-zinc-300">
            <Calendar size={16} className="text-slate-400" /> Active Period:
          </div>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="input-theme text-xs py-1.5"
          >
            {months.map(m => (
              <option key={m.value} value={m.value}>{m.name}</option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="input-theme text-xs py-1.5"
          >
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <span className="text-xs font-bold text-slate-400">
          Showing {filteredBudgets.length} Budget Targets
        </span>
      </div>

      {/* Budgets Progress Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <LoadingSkeleton className="h-32 rounded-2xl" />
          <LoadingSkeleton className="h-32 rounded-2xl" />
        </div>
      ) : filteredBudgets.length === 0 ? (
        <div className="card-theme p-12 text-center text-slate-500 dark:text-zinc-500 max-w-lg mx-auto">
          <CheckCircle size={48} className="mx-auto text-slate-300 dark:text-zinc-700 mb-4" />
          <h3 className="font-heading font-bold text-base text-slate-700 dark:text-zinc-300 mb-1">No Budgets Setup</h3>
          <p className="text-xs mb-4">You haven't set any monthly budgets for this period yet.</p>
          <button onClick={handleOpenAdd} className="btn-primary mx-auto">
            <Plus size={16} /> Set First Budget
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredBudgets.map((b) => {
            const percentage = b.amount_limit > 0 ? (b.current_spend / b.amount_limit) * 100 : 0;
            const remaining = b.amount_limit - b.current_spend;
            
            return (
              <div key={b.id} className="card-theme p-6 space-y-4 group relative">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: b.category_details?.color || '#3B82F6' }}
                      />
                      <h3 className="font-heading font-bold text-sm text-slate-800 dark:text-white">
                        {b.category_details?.name}
                      </h3>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-500 font-medium">
                      Limit: ${parseFloat(b.amount_limit).toLocaleString()} • Period: {months.find(m => m.value === b.month)?.name} {b.year}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleOpenEdit(b)}
                      className="p-1 rounded bg-slate-50 dark:bg-zinc-800 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                      <Edit3 size={12} />
                    </button>
                    <button 
                      onClick={() => handleOpenDelete(b)}
                      className="p-1 rounded bg-rose-50 dark:bg-rose-950/20 text-rose-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {/* Progress Indicators */}
                <div className="space-y-2">
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor(percentage)}`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-zinc-400">
                    <span>
                      Spent: ${b.current_spend.toLocaleString([], { minimumFractionDigits: 2 })} ({Math.round(percentage)}%)
                    </span>
                    <span className={remaining >= 0 ? 'text-slate-500' : 'text-rose-500 font-bold'}>
                      {remaining >= 0 ? `Remaining: $${remaining.toLocaleString([], { minimumFractionDigits: 2 })}` : `Over Budget: $${Math.abs(remaining).toLocaleString([], { minimumFractionDigits: 2 })}`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD / EDIT BUDGET MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBudget ? 'Edit Monthly Budget' : 'Configure Spending Target'}
      >
        {formError && (
          <div className="p-3 mb-4 bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-xs rounded-xl">
            {formError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Expense Category
            </label>
            <select
              required
              disabled={!!editingBudget}
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full input-theme disabled:opacity-50"
            >
              <option value="">Select Category</option>
              {categories
                .filter(cat => cat.type === 'expense')
                .map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))
              }
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Budget Limit Amount ($)
            </label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={formData.amount_limit}
              onChange={(e) => setFormData({ ...formData, amount_limit: e.target.value })}
              className="w-full input-theme"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Month</label>
              <select
                value={formData.month}
                onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                className="w-full input-theme"
              >
                {months.map(m => (
                  <option key={m.value} value={m.value}>{m.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Year</label>
              <select
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                className="w-full input-theme"
              >
                {years.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-primary justify-center font-medium mt-4 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Submitting...
              </>
            ) : (
              editingBudget ? 'Save Changes' : 'Set Budget'
            )}
          </button>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Remove Budget Target"
      >
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 bg-rose-50 dark:bg-rose-950/20 text-rose-600 rounded-full flex items-center justify-center mx-auto">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h4 className="font-heading font-bold text-slate-800 dark:text-white text-base">
              Are you sure you want to remove this limit?
            </h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
              This will remove your budget tracking metrics for this category for this month.
            </p>
          </div>
          
          <div className="flex items-center justify-center gap-3 mt-4">
            <button
              onClick={() => setIsDeleteOpen(false)}
              className="px-4 py-2 border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-medium text-xs rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteSubmit}
              disabled={isSubmitting}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs rounded-xl cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              {isSubmitting && <Loader2 size={12} className="animate-spin" />} Delete Limit
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Budgets;
