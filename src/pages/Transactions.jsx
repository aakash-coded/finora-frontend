import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Search, 
  Filter, 
  Eye, 
  X, 
  Loader2, 
  ArrowUpDown,
  Upload,
  Calendar,
  Tag as TagIcon,
  AlertTriangle
} from 'lucide-react';
import api from '../utils/api';
import { 
  fetchStart, 
  fetchFailure, 
  setTransactions, 
  addTransaction, 
  updateTransaction, 
  deleteTransaction,
  setCategories
} from '../store/slices/transactionsSlice';
import { Modal, LoadingSkeleton, Toast } from '../components/UI';

const Transactions = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { transactions, categories, loading } = useSelector((state) => state.transactions);
  const { accounts } = useSelector((state) => state.accounts);
  
  // Modals & States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isReceiptViewOpen, setIsReceiptViewOpen] = useState(false);
  
  const [editingTx, setEditingTx] = useState(null);
  const [deletingTx, setDeletingTx] = useState(null);
  const [activeReceiptUrl, setActiveReceiptUrl] = useState(null);
  
  // Toast notifications
  const [toast, setToast] = useState(null);
  
  // Advanced filters state
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [filterType, setFilterType] = useState('');
  const [filterAccount, setFilterAccount] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterMinAmount, setFilterMinAmount] = useState('');
  const [filterMaxAmount, setFilterMaxAmount] = useState('');

  // Transaction form state
  const [formData, setFormData] = useState({
    type: 'expense',
    account: '',
    category: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString([], { hour12: false }),
    notes: '',
    tag_names: '',
    receipt: null
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const fetchTransactions = async () => {
    dispatch(fetchStart());
    try {
      // Build query string
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (filterType) params.append('type', filterType);
      if (filterAccount) params.append('account', filterAccount);
      if (filterCategory) params.append('category', filterCategory);
      if (filterStartDate) params.append('start_date', filterStartDate);
      if (filterEndDate) params.append('end_date', filterEndDate);
      if (filterMinAmount) params.append('min_amount', filterMinAmount);
      if (filterMaxAmount) params.append('max_amount', filterMaxAmount);
      
      const res = await api.get(`transactions/?${params.toString()}`);
      dispatch(setTransactions(res.data));
    } catch (err) {
      dispatch(fetchFailure(err.response?.data?.detail || "Failed to load transactions."));
    }
  };

  const fetchCategoriesAndAccounts = async () => {
    try {
      const catRes = await api.get('transactions/categories/');
      dispatch(setCategories(catRes.data));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [searchQuery, filterType, filterAccount, filterCategory, filterStartDate, filterEndDate, filterMinAmount, filterMaxAmount]);

  useEffect(() => {
    fetchCategoriesAndAccounts();
  }, []);

  const handleOpenAdd = () => {
    setEditingTx(null);
    setFormData({
      type: 'expense',
      account: accounts[0]?.id || '',
      category: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour12: false }).substring(0, 5),
      notes: '',
      tag_names: '',
      receipt: null
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tx) => {
    setEditingTx(tx);
    const tags = tx.tags_details ? tx.tags_details.map(t => t.name).join(', ') : '';
    setFormData({
      type: tx.type,
      account: tx.account,
      category: tx.category || '',
      amount: tx.amount,
      date: tx.date,
      time: tx.time ? tx.time.substring(0, 5) : '',
      notes: tx.notes || '',
      tag_names: tags,
      receipt: null
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenDelete = (tx) => {
    setDeletingTx(tx);
    setIsDeleteOpen(true);
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, receipt: e.target.files[0] });
  };

  const handleTxSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);

    // Create FormData for file upload support
    const postData = new FormData();
    postData.append('type', formData.type);
    postData.append('account', formData.account);
    if (formData.category) {
      postData.append('category', formData.category);
    }
    postData.append('amount', formData.amount);
    postData.append('date', formData.date);
    if (formData.time) postData.append('time', formData.time);
    postData.append('notes', formData.notes);
    
    // Parse tags list
    const tags = formData.tag_names ? formData.tag_names.split(',').map(t => t.trim()).filter(Boolean) : [];
    tags.forEach(tag => {
      postData.append('tag_names', tag);
    });

    if (formData.receipt) {
      postData.append('receipt', formData.receipt);
    }

    try {
      if (editingTx) {
        const res = await api.put(`transactions/${editingTx.id}/`, postData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        dispatch(updateTransaction(res.data));
        setToast({ message: "Transaction updated successfully!", type: "success" });
      } else {
        const res = await api.post('transactions/', postData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        dispatch(addTransaction(res.data));
        setToast({ message: "Transaction logged successfully!", type: "success" });
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.error || err.response?.data?.detail || "Failed to submit transaction.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!deletingTx) return;
    setIsSubmitting(true);
    try {
      await api.delete(`transactions/${deletingTx.id}/`);
      dispatch(deleteTransaction(deletingTx.id));
      setToast({ message: "Transaction deleted successfully.", type: "info" });
      setIsDeleteOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetFilters = () => {
    setFilterType('');
    setFilterAccount('');
    setFilterCategory('');
    setFilterStartDate('');
    setFilterEndDate('');
    setFilterMinAmount('');
    setFilterMaxAmount('');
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
            Transactions Ledger
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Browse and search your transaction statements.
          </p>
        </div>
        <button onClick={handleOpenAdd} className="btn-primary">
          <Plus size={16} /> Add Transaction
        </button>
      </div>

      {/* Search & Filters Controls */}
      <div className="flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <input
            type="text"
            placeholder="Search by notes, account, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
          <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
        </div>
        
        {/* Filters Toggler */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-medium text-sm rounded-xl transition-all shadow-sm cursor-pointer w-full md:w-auto justify-center"
        >
          <Filter size={16} /> Filters
        </button>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="card-theme p-4 md:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Transaction Type</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full input-theme"
            >
              <option value="">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Wallet / Account</label>
            <select
              value={filterAccount}
              onChange={(e) => setFilterAccount(e.target.value)}
              className="w-full input-theme"
            >
              <option value="">All Accounts</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Category</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full input-theme"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name} ({cat.type})</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Min Amount ($)</label>
            <input
              type="number"
              placeholder="0.00"
              value={filterMinAmount}
              onChange={(e) => setFilterMinAmount(e.target.value)}
              className="w-full input-theme"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Max Amount ($)</label>
            <input
              type="number"
              placeholder="1000.00"
              value={filterMaxAmount}
              onChange={(e) => setFilterMaxAmount(e.target.value)}
              className="w-full input-theme"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Start Date</label>
            <input
              type="date"
              value={filterStartDate}
              onChange={(e) => setFilterStartDate(e.target.value)}
              className="w-full input-theme"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">End Date</label>
            <input
              type="date"
              value={filterEndDate}
              onChange={(e) => setFilterEndDate(e.target.value)}
              className="w-full input-theme"
            />
          </div>

          <div className="flex items-end justify-end">
            <button
              onClick={resetFilters}
              className="text-xs text-rose-500 hover:underline font-semibold cursor-pointer pb-2"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      )}

      {/* Ledger Table */}
      {loading ? (
        <div className="space-y-4">
          <LoadingSkeleton className="h-12 w-full rounded-xl" />
          <LoadingSkeleton className="h-12 w-full rounded-xl" />
          <LoadingSkeleton className="h-12 w-full rounded-xl" />
        </div>
      ) : transactions.length === 0 ? (
        <div className="card-theme p-12 text-center text-slate-400">
          No transactions matched your search filters.
        </div>
      ) : (
        <div className="card-theme overflow-hidden border border-slate-200 dark:border-zinc-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Account</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Notes</th>
                  <th className="px-6 py-4">Tags</th>
                  <th className="px-6 py-4">Receipt</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800 text-xs">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-zinc-800/10 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-800 dark:text-zinc-200">
                      {new Date(tx.date).toLocaleDateString()} {tx.time && tx.time.substring(0, 5)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500 dark:text-zinc-400">
                      {tx.account_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span 
                        className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                        style={{ 
                          backgroundColor: `${tx.category_details?.color}20` || '#e2e8f0', 
                          color: tx.category_details?.color || '#475569' 
                        }}
                      >
                        {tx.category_details?.name || "Uncategorized"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-700 dark:text-zinc-300 max-w-xs truncate">
                      {tx.notes || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {tx.tags_details?.map(tag => (
                          <span key={tag.id} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 text-[9px] font-medium flex items-center gap-0.5">
                            <TagIcon size={8} /> {tag.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {tx.receipt ? (
                        <button
                          onClick={() => { setActiveReceiptUrl(tx.receipt); setIsReceiptViewOpen(true); }}
                          className="text-blue-600 hover:text-blue-500 font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye size={12} /> View
                        </button>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap font-bold">
                      <span className={tx.type === 'income' ? 'text-emerald-500' : 'text-slate-800 dark:text-white'}>
                        {tx.type === 'income' ? '+' : '-'}${parseFloat(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button 
                          onClick={() => handleOpenEdit(tx)}
                          className="p-1 rounded bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                        >
                          <Edit3 size={12} />
                        </button>
                        <button 
                          onClick={() => handleOpenDelete(tx)}
                          className="p-1 rounded bg-rose-50 dark:bg-rose-950/20 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/30 cursor-pointer"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD / EDIT TRANSACTION MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTx ? 'Edit Transaction Details' : 'Log Transaction Statement'}
      >
        {formError && (
          <div className="p-3 mb-4 bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-xs rounded-xl">
            {formError}
          </div>
        )}
        
        {/* Type selector */}
        <div className="flex bg-slate-100 dark:bg-zinc-800 p-1 rounded-xl mb-4">
          <button
            type="button"
            onClick={() => setFormData({ ...formData, type: 'expense', category: '' })}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg text-center cursor-pointer transition-all ${formData.type === 'expense' ? 'bg-white dark:bg-zinc-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-zinc-400'}`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => setFormData({ ...formData, type: 'income', category: '' })}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg text-center cursor-pointer transition-all ${formData.type === 'income' ? 'bg-white dark:bg-zinc-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-zinc-400'}`}
          >
            Income
          </button>
        </div>

        <form onSubmit={handleTxSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Account / Wallet</label>
              <select
                required
                value={formData.account}
                onChange={(e) => setFormData({ ...formData, account: e.target.value })}
                className="w-full input-theme"
              >
                <option value="">Select Account</option>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Category</label>
              <select
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full input-theme"
              >
                <option value="">Select Category</option>
                {categories
                  .filter(cat => cat.type === formData.type)
                  .map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))
                }
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full input-theme"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Date</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full input-theme"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Time (Optional)</label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full input-theme"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Tags (comma separated)</label>
              <input
                type="text"
                placeholder="e.g. rent, main, monthly"
                value={formData.tag_names}
                onChange={(e) => setFormData({ ...formData, tag_names: e.target.value })}
                className="w-full input-theme"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Notes</label>
            <input
              type="text"
              placeholder="e.g. Coffee with client"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full input-theme"
            />
          </div>

          {/* Receipt Upload */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Upload size={14} /> Upload Receipt Image
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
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
              editingTx ? 'Save Changes' : 'Log Transaction'
            )}
          </button>
        </form>
      </Modal>

      {/* RECEIPT VIEW MODAL */}
      <Modal
        isOpen={isReceiptViewOpen}
        onClose={() => setIsReceiptViewOpen(false)}
        title="Receipt Image Attachment"
      >
        <div className="flex items-center justify-center p-2 border border-slate-100 dark:border-zinc-800 rounded-2xl overflow-hidden bg-slate-50 dark:bg-zinc-950">
          <img 
            src={activeReceiptUrl} 
            alt="Receipt attachment" 
            className="max-h-[60vh] object-contain rounded-xl"
          />
        </div>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete Transaction"
      >
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 bg-rose-50 dark:bg-rose-950/20 text-rose-600 rounded-full flex items-center justify-center mx-auto">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h4 className="font-heading font-bold text-slate-800 dark:text-white text-base">
              Are you sure you want to delete this log?
            </h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
              This action will remove the transaction record and immediately adjust your account balance.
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
              {isSubmitting && <Loader2 size={12} className="animate-spin" />} Delete Record
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Transactions;
