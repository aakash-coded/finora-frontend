import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Coins, 
  Target, 
  Calendar,
  AlertTriangle,
  Loader2,
  Trophy
} from 'lucide-react';
import api from '../utils/api';
import { 
  fetchSavingsStart, 
  fetchSavingsSuccess, 
  fetchSavingsFailure,
  addSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal
} from '../store/slices/savingsSlice';
import { Modal, LoadingSkeleton, Toast } from '../components/UI';

const Savings = () => {
  const dispatch = useDispatch();
  const { savingsGoals, loading } = useSelector((state) => state.savings);
  
  // Modals & States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isFundOpen, setIsFundOpen] = useState(false);
  
  const [editingGoal, setEditingGoal] = useState(null);
  const [deletingGoal, setDeletingGoal] = useState(null);
  const [fundingGoal, setFundingGoal] = useState(null);
  
  const [toast, setToast] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    target_amount: '',
    current_amount: '',
    target_date: ''
  });
  
  const [fundAmount, setFundAmount] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const fetchSavings = async () => {
    dispatch(fetchSavingsStart());
    try {
      const res = await api.get('savings/');
      dispatch(fetchSavingsSuccess(res.data));
    } catch (err) {
      dispatch(fetchSavingsFailure(err.response?.data?.detail || "Failed to load savings goals."));
    }
  };

  useEffect(() => {
    fetchSavings();
  }, []);

  const handleOpenAdd = () => {
    setEditingGoal(null);
    setFormData({
      name: '',
      target_amount: '',
      current_amount: '0.00',
      target_date: ''
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (goal) => {
    setEditingGoal(goal);
    setFormData({
      name: goal.name,
      target_amount: goal.target_amount,
      current_amount: goal.current_amount,
      target_date: goal.target_date || ''
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (goal) => {
    setDeletingGoal(goal);
    setIsDeleteOpen(true);
  };

  const handleOpenFund = (goal) => {
    setFundingGoal(goal);
    setFundAmount('');
    setFormError(null);
    setIsFundOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    try {
      if (editingGoal) {
        const res = await api.put(`savings/${editingGoal.id}/`, {
          name: formData.name,
          target_amount: parseFloat(formData.target_amount),
          current_amount: parseFloat(formData.current_amount),
          target_date: formData.target_date || null
        });
        dispatch(updateSavingsGoal(res.data));
        setToast({ message: "Savings goal updated successfully!", type: "success" });
      } else {
        const res = await api.post('savings/', {
          name: formData.name,
          target_amount: parseFloat(formData.target_amount),
          current_amount: parseFloat(formData.current_amount),
          target_date: formData.target_date || null
        });
        dispatch(addSavingsGoal(res.data));
        setToast({ message: "Savings goal created successfully!", type: "success" });
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.error || err.response?.data?.detail || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFundSubmit = async (e) => {
    e.preventDefault();
    if (!fundingGoal || !fundAmount) return;
    setIsSubmitting(true);
    setFormError(null);
    try {
      const res = await api.post(`savings/${fundingGoal.id}/add_funds/`, {
        amount: parseFloat(fundAmount)
      });
      dispatch(updateSavingsGoal(res.data));
      setToast({ message: `Successfully added $${fundAmount} to '${fundingGoal.name}'!`, type: "success" });
      setIsFundOpen(false);
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.error || "Failed to add funds.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!deletingGoal) return;
    setIsSubmitting(true);
    try {
      await api.delete(`savings/${deletingGoal.id}/`);
      dispatch(deleteSavingsGoal(deletingGoal.id));
      setToast({ message: "Savings goal deleted.", type: "info" });
      setIsDeleteOpen(false);
    } catch (err) {
      console.error(err);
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-extrabold text-2xl text-slate-800 dark:text-white">
            Savings Goals
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Track goals, record savings, and celebrate your milestones.
          </p>
        </div>
        <button onClick={handleOpenAdd} className="btn-primary">
          <Plus size={16} /> Create Savings Goal
        </button>
      </div>

      {/* Savings Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <LoadingSkeleton className="h-44 rounded-2xl" />
          <LoadingSkeleton className="h-44 rounded-2xl" />
          <LoadingSkeleton className="h-44 rounded-2xl" />
        </div>
      ) : savingsGoals.length === 0 ? (
        <div className="card-theme p-12 text-center text-slate-500 dark:text-zinc-500 max-w-lg mx-auto">
          <Target size={48} className="mx-auto text-slate-300 dark:text-zinc-700 mb-4" />
          <h3 className="font-heading font-bold text-base text-slate-700 dark:text-zinc-300 mb-1">No Active Goals</h3>
          <p className="text-xs mb-4">Set a financial target to begin saving systematically.</p>
          <button onClick={handleOpenAdd} className="btn-primary mx-auto">
            <Plus size={16} /> Create Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savingsGoals.map((goal) => {
            const current = parseFloat(goal.current_amount);
            const target = parseFloat(goal.target_amount);
            const percentage = target > 0 ? Math.round((current / target) * 100) : 0;
            const isFinished = goal.is_completed || current >= target;

            return (
              <div key={goal.id} className="card-theme p-6 space-y-4 flex flex-col justify-between group relative overflow-hidden">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-2xl ${isFinished ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' : 'bg-cyan-50 dark:bg-cyan-950/20 text-cyan-600'}`}>
                      {isFinished ? <Trophy size={24} /> : <Target size={24} />}
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
                        {goal.name} 
                        {isFinished && <span className="text-[10px] bg-emerald-500 text-white px-1.5 py-0.5 rounded font-bold animate-bounce">Completed</span>}
                      </h3>
                      {goal.target_date && (
                        <p className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                          <Calendar size={10} /> Target: {new Date(goal.target_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleOpenEdit(goal)}
                      className="p-1 rounded bg-slate-50 dark:bg-zinc-800 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                      <Edit3 size={12} />
                    </button>
                    <button 
                      onClick={() => handleOpenDelete(goal)}
                      className="p-1 rounded bg-rose-50 dark:bg-rose-950/20 text-rose-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {/* Progress Indicators */}
                <div className="space-y-3">
                  <div className="flex justify-between items-baseline text-xs font-bold text-slate-400">
                    <span className="text-slate-800 dark:text-white text-base">
                      ${current.toLocaleString()} <span className="text-xs font-semibold text-slate-400">/ ${target.toLocaleString()}</span>
                    </span>
                    <span>{percentage}%</span>
                  </div>

                  <div className="w-full h-2.5 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${isFinished ? 'bg-emerald-500' : 'bg-cyan-500'}`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>

                  {/* Add Funds CTA */}
                  {!isFinished && (
                    <button
                      onClick={() => handleOpenFund(goal)}
                      className="w-full py-2 bg-slate-50 dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all border border-slate-200/50 dark:border-zinc-700/50 cursor-pointer"
                    >
                      <Coins size={14} /> Add Savings
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT GOAL MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingGoal ? 'Edit Savings Goal' : 'Create Savings Target'}
      >
        {formError && (
          <div className="p-3 mb-4 bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-xs rounded-xl">
            {formError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Goal Name</label>
            <input
              type="text"
              required
              placeholder="e.g. New Macbook Pro"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full input-theme"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Target Amount ($)</label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={formData.target_amount}
              onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })}
              className="w-full input-theme"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Current Saved Amount ($)</label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={formData.current_amount}
              onChange={(e) => setFormData({ ...formData, current_amount: e.target.value })}
              className="w-full input-theme"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Target Completion Date</label>
            <input
              type="date"
              value={formData.target_date}
              onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
              className="w-full input-theme"
            />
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
              editingGoal ? 'Save Changes' : 'Create Savings Goal'
            )}
          </button>
        </form>
      </Modal>

      {/* ADD FUNDS MODAL */}
      <Modal
        isOpen={isFundOpen}
        onClose={() => setIsFundOpen(false)}
        title={`Add Savings to '${fundingGoal?.name}'`}
      >
        {formError && (
          <div className="p-3 mb-4 bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-xs rounded-xl">
            {formError}
          </div>
        )}
        <form onSubmit={handleFundSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Contribution Amount ($)
            </label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={fundAmount}
              onChange={(e) => setFundAmount(e.target.value)}
              className="w-full input-theme"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-primary justify-center font-medium mt-4 disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Confirm Deposit'}
          </button>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete Savings Goal"
      >
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 bg-rose-50 dark:bg-rose-950/20 text-rose-600 rounded-full flex items-center justify-center mx-auto">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h4 className="font-heading font-bold text-slate-800 dark:text-white text-base">
              Delete savings goal?
            </h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
              Are you sure you want to discard your goal target for <span className="font-bold text-slate-800 dark:text-white">'{deletingGoal?.name}'</span>?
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
              {isSubmitting && <Loader2 size={12} className="animate-spin" />} Delete Target
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Savings;
