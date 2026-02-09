
import React, { useState, useRef, useMemo } from 'react';
import { 
  BarChart, 
  FileText, 
  Download, 
  Share2, 
  Printer, 
  ChevronRight, 
  Activity, 
  X, 
  Loader2,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { UserRole, Currency, Transaction, Project, TransactionType } from '../types';

interface ReportsProps {
  role: UserRole;
  currency: Currency;
  format: (val: number) => string;
  transactions: Transaction[];
  projects: Project[];
}

const Reports: React.FC<ReportsProps> = ({ role, currency, format, transactions, projects }) => {
  const [showPreview, setShowPreview] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const now = new Date();
  const currentMonthYear = now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  const monthlyStats = useMemo(() => {
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    return transactions.filter(tx => {
      const d = new Date(tx.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }).reduce((acc, tx) => {
      if (tx.type === TransactionType.INCOME) acc.income += tx.amount;
      else acc.expense += tx.amount;
      return acc;
    }, { income: 0, expense: 0 });
  }, [transactions]);

  const totalBalance = useMemo(() => {
    return transactions.reduce((acc, tx) => {
      return tx.type === TransactionType.INCOME ? acc + tx.amount : acc - tx.amount;
    }, 0);
  }, [transactions]);

  const handleDownloadPdf = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const pdf = new jsPDF('p', 'mm', 'a4');
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, (canvas.height * 210) / canvas.width);
      pdf.save(`PARISH_MONTHLY_REPORT_${currentMonthYear.replace(/\s+/g, '_')}.pdf`);
    } catch (e) { console.error(e); } finally { setIsExporting(false); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Financial Reports</h1>
        <p className="text-slate-500 font-medium">Accurate summaries for {currentMonthYear}.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <ReportActionCard onClick={() => setShowPreview(true)} title="Monthly Summary" desc={`Full breakdown for ${currentMonthYear}.`} icon={<FileText className="w-6 h-6 text-indigo-600" />} />
        <ReportActionCard title="Year-to-Date" desc="Annual comparisons vs last year." icon={<BarChart className="w-6 h-6 text-emerald-600" />} />
        <ReportActionCard title="Project Financials" desc="Audit of all active fund usage." icon={<Activity className="w-6 h-6 text-amber-600" />} />
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">Preview: {currentMonthYear}</h3>
          <div className="flex gap-2">
            <button onClick={() => setShowPreview(true)} className="bg-indigo-900 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 active:scale-95"><Download className="w-4 h-4" /> Export PDF</button>
          </div>
        </div>
        <div className="p-8 space-y-8">
          <div className="text-center border-b border-slate-100 pb-8"><h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">ST. PETER'S PARISH</h2><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Monthly Statement — {currentMonthYear}</p></div>
          <div className="grid md:grid-cols-2 gap-12">
            <div><h4 className="font-bold text-slate-900 border-l-4 border-emerald-500 pl-3">Total Income: {format(monthlyStats.income)}</h4></div>
            <div><h4 className="font-bold text-slate-900 border-l-4 border-rose-500 pl-3">Total Expenses: {format(monthlyStats.expense)}</h4></div>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl flex justify-between items-center"><div className="font-bold text-slate-900">Net Surplus: <span className="text-emerald-600">{format(monthlyStats.income - monthlyStats.expense)}</span></div><div className="font-bold text-slate-900">Closing Balance: {format(totalBalance)}</div></div>
        </div>
      </div>

      {showPreview && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-300 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Monthly Export</h3>
              <div className="flex gap-2">
                <button disabled={isExporting} onClick={handleDownloadPdf} className="bg-indigo-900 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2">{isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Save PDF</button>
                <button onClick={() => setShowPreview(false)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400"><X className="w-6 h-6" /></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-8 bg-slate-100 no-scrollbar">
              <div ref={reportRef} className="bg-white w-full shadow-lg mx-auto p-16" style={{ width: '210mm', minHeight: '297mm' }}>
                <div className="text-center border-b-2 border-slate-900 pb-8 mb-12"><h1 className="text-4xl font-black text-slate-900 uppercase">ST. PETER'S PARISH</h1><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Monthly Financial Statement — {currentMonthYear}</p></div>
                <div className="border-[6px] border-slate-900 p-12 rounded-lg flex justify-between items-center mb-16 shadow-xl">
                  <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Net Surplus</p><h3 className="text-5xl font-black text-slate-900">{format(monthlyStats.income - monthlyStats.expense)}</h3></div>
                  <div className="text-right"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Balance</p><h3 className="text-2xl font-black text-slate-900">{format(totalBalance)}</h3></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ReportActionCard: React.FC<{ title: string, desc: string, icon: React.ReactNode, onClick?: () => void }> = ({ title, desc, icon, onClick }) => (
  <button onClick={onClick} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-left hover:border-indigo-200 hover:shadow-md transition-all group">
    <div className="bg-slate-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-all">{icon}</div>
    <h4 className="font-bold text-slate-900 mb-2">{title}</h4>
    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">{desc}</p>
    <div className="flex items-center gap-1 text-indigo-600 text-xs font-bold uppercase tracking-wider">Generate <ChevronRight className="w-4 h-4" /></div>
  </button>
);

export default Reports;
