
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Calendar as CalendarIcon,
  Upload,
  ChevronDown,
  X as CloseIcon,
  Download,
  FileText,
  Loader2
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, WEEKDAYS } from '../constants';
import { TransactionType, DayType, UserRole, Currency, Transaction } from '../types';

interface TransactionsProps {
  role: UserRole;
  currency: Currency;
  format: (val: number) => string;
  transactions: Transaction[];
  onAddTransaction: (tx: Transaction) => void;
}

const Transactions: React.FC<TransactionsProps> = ({ role, currency, format, transactions, onAddTransaction }) => {
  const location = useLocation();
  const [showForm, setShowForm] = useState(false);
  const [showExportPreview, setShowExportPreview] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  // Filter States
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('All');
  const [filterDate, setFilterDate] = useState<string>('');

  // Transaction Form State
  const [type, setType] = useState<TransactionType>(TransactionType.INCOME);
  const [dayType, setDayType] = useState<DayType>(DayType.SUNDAY);
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    date: new Date().toISOString().split('T')[0],
    giverName: '',
    description: '',
    weekday: 'Monday'
  });

  // Trigger from Dashboard
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'new') {
      setShowForm(true);
    }
  }, [location]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(formData.amount) * currency.rateToXAF;
    
    const newTx: Transaction = {
      id: `t${Date.now()}`,
      type,
      amount,
      date: formData.date,
      category: formData.category || (type === TransactionType.INCOME ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]),
      giverName: type === TransactionType.INCOME ? formData.giverName : undefined,
      description: type === TransactionType.EXPENSE ? formData.description : undefined,
      dayType: type === TransactionType.INCOME ? dayType : undefined,
      weekday: (type === TransactionType.INCOME && dayType === DayType.WEEKDAY) ? formData.weekday : undefined
    };

    onAddTransaction(newTx);
    setShowForm(false);
    setFormData({ amount: '', category: '', date: new Date().toISOString().split('T')[0], giverName: '', description: '', weekday: 'Monday' });
  };

  // Robust Filtering Logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const matchSearch = (tx.giverName || tx.description || tx.category || '').toLowerCase().includes(search.toLowerCase()) ||
                          tx.amount.toString().includes(search);
      const matchType = filterType === 'All' || tx.type === filterType;
      const matchDate = !filterDate || tx.date === filterDate;
      return matchSearch && matchType && matchDate;
    });
  }, [transactions, search, filterType, filterDate]);

  const summary = useMemo(() => {
    return filteredTransactions.reduce((acc, tx) => {
      if (tx.type === TransactionType.INCOME) acc.income += tx.amount;
      else acc.expense += tx.amount;
      return acc;
    }, { income: 0, expense: 0 });
  }, [filteredTransactions]);

  const handleExportPdf = async () => {
    if (!exportRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(exportRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`FILTERED_REPORT_${new Date().toISOString().split('T')[0]}.pdf`);
      setShowExportPreview(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Financial Ledger</h1>
          <p className="text-slate-500 font-medium italic">Accurate records in {currency.name}.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowExportPreview(true)}
            disabled={filteredTransactions.length === 0}
            className="bg-white border border-slate-200 px-5 py-3 rounded-xl font-bold text-slate-700 flex items-center gap-2 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-5 h-5" />
            Export Results
          </button>
          {role !== UserRole.AUDITOR && (
            <button 
              onClick={() => setShowForm(true)}
              className="bg-indigo-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-100 active:scale-95 transition-transform"
            >
              <Plus className="w-5 h-5" />
              New Entry
            </button>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search name, category, or exact amount..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-bold"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer text-sm text-slate-900 font-bold"
          >
            <option value="All">All Types</option>
            <option value={TransactionType.INCOME}>Income Only</option>
            <option value={TransactionType.EXPENSE}>Expenses Only</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
        <div className="relative">
          <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="date" 
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-900 font-bold"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="font-bold text-slate-900">Current View Results</h3>
          <div className="flex gap-4 text-xs font-black uppercase tracking-widest">
            <span className="flex items-center gap-1 text-emerald-600"><ArrowUpCircle className="w-4 h-4" /> {format(summary.income)}</span>
            <span className="flex items-center gap-1 text-rose-600"><ArrowDownCircle className="w-4 h-4" /> {format(summary.expense)}</span>
            <span className="flex items-center gap-1 text-indigo-900">Net: {format(summary.income - summary.expense)}</span>
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {filteredTransactions.map((tx) => (
            <div key={tx.id} className="p-4 md:p-6 flex items-center gap-4 hover:bg-slate-50 transition-colors">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${tx.type === TransactionType.EXPENSE ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                {tx.type === TransactionType.EXPENSE ? <ArrowDownCircle className="w-6 h-6" /> : <ArrowUpCircle className="w-6 h-6" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-bold text-slate-900 truncate">
                    {tx.giverName || tx.description}
                  </p>
                  <p className={`font-black shrink-0 ${tx.type === TransactionType.EXPENSE ? 'text-slate-900' : 'text-emerald-600'}`}>
                    {tx.type === TransactionType.EXPENSE ? `- ${format(tx.amount)}` : `+ ${format(tx.amount)}`}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                  <span>{new Date(tx.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <span className="w-1.5 h-1.5 bg-slate-200 rounded-full"></span>
                  <span>{tx.category}</span>
                  {tx.weekday && <><span className="w-1.5 h-1.5 bg-slate-200 rounded-full"></span><span>{tx.weekday}</span></>}
                </div>
              </div>
            </div>
          ))}
          {filteredTransactions.length === 0 && (
            <div className="p-16 text-center text-slate-400 font-black italic uppercase tracking-tighter opacity-50">
              No matching records found.
            </div>
          )}
        </div>
      </div>

      {/* Recording Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="bg-white w-full max-w-xl md:rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-indigo-900 text-white">
              <h3 className="text-xl font-bold">New Financial Record</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <CloseIcon className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="flex p-1 bg-slate-100 rounded-xl">
                <button 
                  type="button"
                  onClick={() => setType(TransactionType.INCOME)}
                  className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${type === TransactionType.INCOME ? 'bg-white text-indigo-900 shadow-sm' : 'text-slate-500'}`}
                >
                  Income
                </button>
                <button 
                  type="button"
                  onClick={() => setType(TransactionType.EXPENSE)}
                  className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${type === TransactionType.EXPENSE ? 'bg-white text-rose-700 shadow-sm' : 'text-slate-500'}`}
                >
                  Expense
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Entry Date</label>
                  <input required type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Amount ({currency.symbol})</label>
                  <input required type="number" placeholder="0" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-black text-slate-900" />
                </div>
              </div>

              {type === TransactionType.INCOME ? (
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <label className="flex-1 flex items-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-all has-[:checked]:border-indigo-600 has-[:checked]:bg-indigo-50 border-slate-100 bg-white">
                      <input type="radio" name="dayType" className="sr-only" checked={dayType === DayType.SUNDAY} onChange={() => setDayType(DayType.SUNDAY)} />
                      <span className="font-bold text-sm text-slate-900">Sunday Service</span>
                    </label>
                    <label className="flex-1 flex items-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-all has-[:checked]:border-indigo-600 has-[:checked]:bg-indigo-50 border-slate-100 bg-white">
                      <input type="radio" name="dayType" className="sr-only" checked={dayType === DayType.WEEKDAY} onChange={() => setDayType(DayType.WEEKDAY)} />
                      <span className="font-bold text-sm text-slate-900">Weekday</span>
                    </label>
                  </div>
                  {dayType === DayType.WEEKDAY && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Day of Week</label>
                      <select value={formData.weekday} onChange={(e) => setFormData({...formData, weekday: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-bold">
                        {WEEKDAYS.map(day => <option key={day} value={day} className="text-slate-900 font-bold">{day}</option>)}
                      </select>
                    </div>
                  )}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Category</label>
                    <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-bold">
                      {INCOME_CATEGORIES.map(cat => <option key={cat} value={cat} className="text-slate-900 font-bold">{cat}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Giver / Family Name</label>
                    <input type="text" placeholder="e.g. M. Jean-Pierre" value={formData.giverName} onChange={(e) => setFormData({...formData, giverName: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-bold" />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Category</label>
                    <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-bold">
                      {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat} className="text-slate-900 font-bold">{cat}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Vendor / Purpose</label>
                    <textarea rows={2} placeholder="Briefly describe the expenditure..." value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-slate-900 font-bold" />
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-4 border-2 border-slate-100 rounded-xl font-bold text-slate-600">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-indigo-900 text-white rounded-xl font-bold shadow-lg shadow-indigo-100">Save Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Export Preview Modal */}
      {showExportPreview && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[80] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between no-print">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                <h3 className="text-xl font-bold text-slate-900 uppercase tracking-tighter">Export Current View</h3>
              </div>
              <div className="flex gap-2">
                <button 
                  disabled={isExporting}
                  onClick={handleExportPdf} 
                  className="bg-indigo-900 text-white px-5 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-indigo-800 disabled:opacity-50"
                >
                  {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  Download PDF
                </button>
                <button onClick={() => setShowExportPreview(false)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400">
                  <CloseIcon className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 bg-slate-100 no-scrollbar">
              <div ref={exportRef} className="bg-white w-full shadow-lg mx-auto p-16" style={{ width: '210mm', minHeight: '297mm' }}>
                <div className="text-center border-b-2 border-slate-900 pb-8 mb-12">
                  <h1 className="text-3xl font-black text-slate-900 mb-1 uppercase">ST. PETER'S PARISH</h1>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] mb-4">Transaction Ledger Report</p>
                  <div className="border-2 border-slate-900 text-slate-900 inline-block px-4 py-1 rounded-sm text-[10px] font-black uppercase tracking-widest">
                    Generated on {new Date().toLocaleDateString('en-GB')}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 mb-10 border-b-2 border-slate-100 pb-10">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Applied Filters</p>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-900">Type: <span className="text-slate-600">{filterType}</span></p>
                      <p className="text-xs font-bold text-slate-900">Date: <span className="text-slate-600">{filterDate || 'All Time'}</span></p>
                      <p className="text-xs font-bold text-slate-900">Search: <span className="text-slate-600">{search || 'None'}</span></p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Summary of Results</p>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-emerald-600">Total Income: {format(summary.income)}</p>
                      <p className="text-xs font-bold text-rose-600">Total Expenses: ({format(summary.expense)})</p>
                      <p className="text-sm font-black text-slate-900 border-t border-slate-900 mt-1 pt-1">Net: {format(summary.income - summary.expense)}</p>
                    </div>
                  </div>
                </div>

                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-900 bg-slate-50">
                      <th className="py-3 px-2 text-[10px] font-black uppercase text-slate-900">Date</th>
                      <th className="py-3 px-2 text-[10px] font-black uppercase text-slate-900">Details</th>
                      <th className="py-3 px-2 text-[10px] font-black uppercase text-slate-900">Category</th>
                      <th className="py-3 px-2 text-[10px] font-black uppercase text-right text-slate-900">Amount ({currency.symbol})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTransactions.map(tx => (
                      <tr key={tx.id} className="text-[11px]">
                        <td className="py-4 px-2 text-slate-900">{tx.date}</td>
                        <td className="py-4 px-2 font-bold text-slate-900">{tx.giverName || tx.description}</td>
                        <td className="py-4 px-2 text-slate-500">{tx.category}</td>
                        <td className={`py-4 px-2 text-right font-black ${tx.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-slate-900'}`}>
                          {tx.type === TransactionType.INCOME ? '+' : '-'} {format(tx.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-20 pt-16 border-t border-slate-200">
                  <div className="grid grid-cols-2 gap-24 text-center">
                    <div>
                      <div className="h-0.5 bg-slate-200 w-full mb-2"></div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Finance Officer Signature</p>
                    </div>
                    <div>
                      <div className="h-0.5 bg-slate-200 w-full mb-2"></div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Parish Priest Confirmation</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
