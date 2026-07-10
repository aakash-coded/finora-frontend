import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpRight, 
  ArrowDownLeft,
  Calendar as CalendarIcon
} from 'lucide-react';
import api from '../utils/api';
import { setTransactions } from '../store/slices/transactionsSlice';
import { Modal } from '../components/UI';

const CalendarPage = () => {
  const dispatch = useDispatch();
  const { transactions } = useSelector((state) => state.transactions);
  
  // Active calendar date
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedDateTxs, setSelectedDateTxs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await api.get('transactions/');
        dispatch(setTransactions(res.data));
      } catch (err) {
        console.error(err);
      }
    };
    fetchTransactions();
  }, [dispatch]);

  // Group transactions by date string YYYY-MM-DD
  const txsByDate = {};
  transactions.forEach((tx) => {
    const dStr = tx.date; // already YYYY-MM-DD from backend
    if (!txsByDate[dStr]) {
      txsByDate[dStr] = {
        incomes: 0.0,
        expenses: 0.0,
        list: []
      };
    }
    txsByDate[dStr].list.push(tx);
    if (tx.type === 'income') {
      txsByDate[dStr].incomes += parseFloat(tx.amount);
    } else {
      txsByDate[dStr].expenses += parseFloat(tx.amount);
    }
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // First day of the month (0-6 representation)
  const firstDayIndex = new Date(year, month, 1).getDay();
  // Days in current month
  const totalDays = new Date(year, month + 1, 0).getDate();
  // Days in previous month (for padding)
  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  const daysGrid = [];

  // Padding days from previous month
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    daysGrid.push({
      day: prevMonthTotalDays - i,
      monthType: 'prev',
      dateObj: new Date(year, month - 1, prevMonthTotalDays - i)
    });
  }

  // Days for current month
  for (let i = 1; i <= totalDays; i++) {
    daysGrid.push({
      day: i,
      monthType: 'current',
      dateObj: new Date(year, month, i)
    });
  }

  // Padding days for next month
  const totalCells = daysGrid.length;
  const remainingCells = 42 - totalCells; // Standard 6-row grid
  for (let i = 1; i <= remainingCells; i++) {
    daysGrid.push({
      day: i,
      monthType: 'next',
      dateObj: new Date(year, month + 1, i)
    });
  }

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleDateClick = (cell) => {
    const dStr = cell.dateObj.toISOString().split('T')[0];
    const data = txsByDate[dStr];
    setSelectedDate(cell.dateObj);
    setSelectedDateTxs(data ? data.list : []);
    setIsModalOpen(true);
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-extrabold text-2xl text-slate-800 dark:text-white">
            Calendar Ledger
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
            Display and audit transaction entries on a monthly calendar grid.
          </p>
        </div>
        
        {/* Calendar Nav */}
        <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-1.5 rounded-xl shadow-sm">
          <button 
            onClick={prevMonth}
            className="p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="font-heading font-bold text-sm text-slate-800 dark:text-white min-w-[120px] text-center">
            {monthNames[month]} {year}
          </span>
          <button 
            onClick={nextMonth}
            className="p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Grid Container */}
      <div className="card-theme overflow-hidden border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg">
        {/* Days of week */}
        <div className="grid grid-cols-7 border-b border-slate-200 dark:border-zinc-850 bg-slate-50/50 dark:bg-zinc-900/50 text-[10px] uppercase font-bold text-slate-400 tracking-wider text-center py-3">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Date cells */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-zinc-850">
          {daysGrid.map((cell, idx) => {
            const dStr = cell.dateObj.toISOString().split('T')[0];
            const data = txsByDate[dStr];
            const isCurrentMonth = cell.monthType === 'current';
            const isToday = new Date().toDateString() === cell.dateObj.toDateString();

            return (
              <div
                key={idx}
                onClick={() => handleDateClick(cell)}
                className={`min-h-[100px] p-2 flex flex-col justify-between hover:bg-slate-50/40 dark:hover:bg-zinc-800/10 cursor-pointer transition-colors ${!isCurrentMonth ? 'opacity-35' : ''} ${isToday ? 'bg-blue-50/20 dark:bg-blue-950/5' : ''}`}
              >
                {/* Day Number */}
                <div className="flex justify-between items-center">
                  <span className={`text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center ${isToday ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 dark:text-zinc-400'}`}>
                    {cell.day}
                  </span>
                </div>

                {/* Indicators */}
                <div className="space-y-1 mt-2">
                  {data && data.incomes > 0 && (
                    <div className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 truncate bg-emerald-50 dark:bg-emerald-950/20 px-1 py-0.5 rounded">
                      <ArrowUpRight size={8} /> +${data.incomes.toFixed(0)}
                    </div>
                  )}
                  {data && data.expenses > 0 && (
                    <div className="text-[9px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-0.5 truncate bg-rose-50 dark:bg-rose-950/20 px-1 py-0.5 rounded">
                      <ArrowDownLeft size={8} /> -${data.expenses.toFixed(0)}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DATE DETAILS MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedDate ? `Logs for ${selectedDate.toLocaleDateString(undefined, { dateStyle: 'full' })}` : ''}
      >
        <div className="space-y-4">
          {selectedDateTxs.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
              <CalendarIcon size={32} className="text-slate-300 dark:text-zinc-700" />
              <span>No transactions recorded on this date.</span>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
              {selectedDateTxs.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800 dark:text-white">
                      {tx.notes || tx.category_details?.name || "Uncategorized"}
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Account: {tx.account_name} {tx.time && `• Time: ${tx.time.substring(0, 5)}`}
                    </p>
                  </div>
                  
                  <span className={`font-bold text-sm ${tx.type === 'income' ? 'text-emerald-500' : 'text-slate-800 dark:text-white'}`}>
                    {tx.type === 'income' ? '+' : '-'}${parseFloat(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default CalendarPage;
