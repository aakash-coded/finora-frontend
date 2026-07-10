import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { 
  FileSpreadsheet, 
  Printer, 
  ArrowUpRight, 
  ArrowDownLeft,
  Calendar,
  Wallet
} from 'lucide-react';

const Reports = () => {
  const { transactions } = useSelector((state) => state.transactions);
  const { accounts } = useSelector((state) => state.accounts);
  
  // Filter settings
  const [reportType, setReportType] = useState('all'); // all, income, expense
  const [selectedAccount, setSelectedAccount] = useState('all');
  const [selectedDuration, setSelectedDuration] = useState('30'); // 7, 30, 90, 365, all

  // Filter transactions based on report setting
  const filteredTxs = transactions.filter((tx) => {
    // 1. Filter Type
    if (reportType !== 'all' && tx.type !== reportType) return false;
    
    // 2. Filter Account
    if (selectedAccount !== 'all' && tx.account.toString() !== selectedAccount.toString()) return false;
    
    // 3. Filter Duration
    if (selectedDuration !== 'all') {
      const txDate = new Date(tx.date);
      const today = new Date();
      const diffTime = Math.abs(today - txDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > parseInt(selectedDuration)) return false;
    }
    
    return true;
  });

  // Calculate totals
  const totalIncome = filteredTxs
    .filter(tx => tx.type === 'income')
    .reduce((acc, curr) => acc + parseFloat(curr.amount), 0);

  const totalExpense = filteredTxs
    .filter(tx => tx.type === 'expense')
    .reduce((acc, curr) => acc + parseFloat(curr.amount), 0);

  // Export to CSV Functionality
  const exportToCSV = () => {
    const headers = ['Date', 'Account', 'Type', 'Category', 'Notes', 'Amount'];
    const rows = filteredTxs.map(tx => [
      tx.date,
      tx.account_name,
      tx.type.toUpperCase(),
      tx.category_details?.name || 'Uncategorized',
      tx.notes || '',
      tx.amount
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Finora_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print Report
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Print CSS Injector */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
            background-color: white !important;
            color: black !important;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="font-heading font-extrabold text-2xl text-slate-800 dark:text-white">
            Financial Reports
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Generate and export custom statement summaries.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-semibold text-xs rounded-xl shadow-sm cursor-pointer transition-all"
          >
            <FileSpreadsheet size={14} /> Export CSV
          </button>
          <button
            onClick={handlePrint}
            className="btn-primary"
          >
            <Printer size={14} /> Print / Export PDF
          </button>
        </div>
      </div>

      {/* Filters Form - Hide when printing */}
      <div className="card-theme p-5 grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Statement Type</label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="w-full input-theme"
          >
            <option value="all">All Statements</option>
            <option value="income">Incomes Only</option>
            <option value="expense">Expenses Only</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Account Filter</label>
          <select
            value={selectedAccount}
            onChange={(e) => setSelectedAccount(e.target.value)}
            className="w-full input-theme"
          >
            <option value="all">All Accounts</option>
            {accounts.map(acc => (
              <option key={acc.id} value={acc.id}>{acc.name}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">Duration</label>
          <select
            value={selectedDuration}
            onChange={(e) => setSelectedDuration(e.target.value)}
            className="w-full input-theme"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="365">Last Year</option>
            <option value="all">Lifetime History</option>
          </select>
        </div>
      </div>

      {/* Printable Report Block */}
      <div id="print-area" className="space-y-6">
        
        {/* Print Header (Only visible on print layout) */}
        <div className="hidden border-b pb-4 mb-4 flex justify-between items-center">
          <div>
            <h2 className="font-heading font-extrabold text-2xl text-slate-800">
              Finora Ledger Report
            </h2>
            <p className="text-xs text-slate-500">
              Generated on {new Date().toLocaleDateString()}
            </p>
          </div>
          <span className="font-bold text-sm text-blue-600">Fintech Dashboard Statement</span>
        </div>

        {/* Report Overview Totals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-theme p-6 border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Income</span>
              <p className="font-heading font-extrabold text-xl text-slate-800 dark:text-white">
                ${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <ArrowUpRight size={20} />
            </div>
          </div>

          <div className="card-theme p-6 border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Expenses</span>
              <p className="font-heading font-extrabold text-xl text-slate-800 dark:text-white">
                ${totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-2.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-xl">
              <ArrowDownLeft size={20} />
            </div>
          </div>

          <div className="card-theme p-6 border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400">Net Flow</span>
              <p className={`font-heading font-extrabold text-xl ${totalIncome - totalExpense >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                ${(totalIncome - totalExpense).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-xl">
              <Wallet size={20} />
            </div>
          </div>
        </div>

        {/* Ledger Table Print Layout */}
        <div className="card-theme overflow-hidden border border-slate-200 dark:border-zinc-800">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Account</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Notes</th>
                <th className="px-6 py-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800 text-xs">
              {filteredTxs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-400">
                    No transactions match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredTxs.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/20 dark:hover:bg-zinc-800/10 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-slate-800 dark:text-zinc-200">
                      {new Date(tx.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500 dark:text-zinc-400">
                      {tx.account_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-600 dark:text-zinc-300">
                      {tx.category_details?.name || 'Uncategorized'}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-zinc-300 truncate max-w-xs">
                      {tx.notes || '-'}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap font-bold">
                      <span className={tx.type === 'income' ? 'text-emerald-500' : 'text-slate-800 dark:text-white'}>
                        {tx.type === 'income' ? '+' : '-'}${parseFloat(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default Reports;
