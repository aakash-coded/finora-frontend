import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Wallet, 
  Landmark, 
  CreditCard,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import api from '../utils/api';
import { 
  fetchAccountsStart, 
  fetchAccountsSuccess, 
  fetchAccountsFailure,
  addAccount,
  updateAccount,
  deleteAccount
} from '../store/slices/accountsSlice';
import { Modal, LoadingSkeleton } from '../components/UI';

const Accounts = () => {
  const dispatch = useDispatch();
  const { accounts, loading, error } = useSelector((state) => state.accounts);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  
  const [editingAccount, setEditingAccount] = useState(null);
  const [deletingAccount, setDeletingAccount] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'cash',
    balance: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const fetchAccounts = async () => {
    dispatch(fetchAccountsStart());
    try {
      const res = await api.get('accounts/');
      dispatch(fetchAccountsSuccess(res.data));
    } catch (err) {
      dispatch(fetchAccountsFailure(err.response?.data?.detail || "Failed to load accounts."));
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleOpenAdd = () => {
    setEditingAccount(null);
    setFormData({ name: '', type: 'cash', balance: '' });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (acc) => {
    setEditingAccount(acc);
    setFormData({
      name: acc.name,
      type: acc.type,
      balance: acc.balance
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (acc) => {
    setDeletingAccount(acc);
    setIsDeleteOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    try {
      if (editingAccount) {
        // Edit Account
        const res = await api.put(`accounts/${editingAccount.id}/`, {
          name: formData.name,
          type: formData.type,
          balance: parseFloat(formData.balance)
        });
        dispatch(updateAccount(res.data));
      } else {
        // Add Account
        const res = await api.post('accounts/', {
          name: formData.name,
          type: formData.type,
          balance: parseFloat(formData.balance)
        });
        dispatch(addAccount(res.data));
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.error || err.response?.data?.detail || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!deletingAccount) return;
    setIsSubmitting(true);
    try {
      await api.delete(`accounts/${deletingAccount.id}/`);
      dispatch(deleteAccount(deletingAccount.id));
      setIsDeleteOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getAccountIcon = (type) => {
    const props = { size: 24, className: "shrink-0" };
    if (type === 'bank') return <Landmark {...props} className="text-emerald-500" />;
    if (type === 'credit_card') return <CreditCard {...props} className="text-rose-500" />;
    return <Wallet {...props} className="text-blue-500" />;
  };

  const getAccountTypeLabel = (type) => {
    if (type === 'bank') return 'Bank Account';
    if (type === 'credit_card') return 'Credit Card';
    return 'Cash Wallet';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-extrabold text-2xl text-slate-800 dark:text-white">
            My Accounts
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Manage your wallets, bank deposits, and credit accounts.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="btn-primary"
        >
          <Plus size={16} /> Add Account
        </button>
      </div>

      {/* Accounts Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <LoadingSkeleton className="h-40 rounded-2xl" />
          <LoadingSkeleton className="h-40 rounded-2xl" />
          <LoadingSkeleton className="h-40 rounded-2xl" />
        </div>
      ) : accounts.length === 0 ? (
        <div className="card-theme p-12 text-center text-slate-500 dark:text-zinc-500 max-w-lg mx-auto">
          <Wallet size={48} className="mx-auto text-slate-300 dark:text-zinc-700 mb-4" />
          <h3 className="font-heading font-bold text-base text-slate-700 dark:text-zinc-300 mb-1">No Accounts Logged</h3>
          <p className="text-xs mb-4">Create an account or cash wallet to begin tracking your expenses.</p>
          <button onClick={handleOpenAdd} className="btn-primary mx-auto">
            <Plus size={16} /> Create Account
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((acc) => (
            <div key={acc.id} className="card-theme p-6 space-y-4 flex flex-col justify-between group relative overflow-hidden">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-slate-50 dark:bg-zinc-800 rounded-2xl">
                    {getAccountIcon(acc.type)}
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-sm text-slate-800 dark:text-white">
                      {acc.name}
                    </h3>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-500 font-medium">
                      {getAccountTypeLabel(acc.type)}
                    </p>
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleOpenEdit(acc)}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button 
                    onClick={() => handleOpenDelete(acc)}
                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Current Balance
                </span>
                <p className="font-heading font-extrabold text-2xl text-slate-800 dark:text-white">
                  ${parseFloat(acc.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD / EDIT ACCOUNT MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAccount ? 'Edit Account' : 'Add Account'}
      >
        {formError && (
          <div className="p-3 mb-4 bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-xs rounded-xl">
            {formError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Account Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Chase Checkings"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full input-theme"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Account Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full input-theme"
            >
              <option value="cash">Cash Wallet</option>
              <option value="bank">Bank Account</option>
              <option value="credit_card">Credit Card</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              {editingAccount ? 'Adjust Balance ($)' : 'Initial Balance ($)'}
            </label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={formData.balance}
              onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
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
              editingAccount ? 'Save Changes' : 'Create Account'
            )}
          </button>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete Account"
      >
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 bg-rose-50 dark:bg-rose-950/20 text-rose-600 rounded-full flex items-center justify-center mx-auto">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h4 className="font-heading font-bold text-slate-800 dark:text-white text-base">
              Are you absolutely sure?
            </h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
              Deleting account <span className="font-bold text-slate-800 dark:text-white">'{deletingAccount?.name}'</span> will also delete all associated transaction ledger history. This action is irreversible.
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
              {isSubmitting && <Loader2 size={12} className="animate-spin" />} Delete Account
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Accounts;
