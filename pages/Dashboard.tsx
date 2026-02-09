
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Briefcase, 
  Calendar, 
  ArrowUpCircle,
  ArrowDownCircle,
} from 'lucide-react';
import { UserRole, Currency, Transaction, Project, TransactionType, ProjectStatus } from '../types';

interface DashboardProps {
  role: UserRole;
  currency: Currency;
  format: (val: number) => string;
  transactions: Transaction[];
  projects: Project[];
}

const Dashboard: React.FC<DashboardProps> = ({ role, currency, format, transactions, projects }) => {
  const navigate = useNavigate();
  
  const now = new Date();
  const currentDateFormatted = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const stats = useMemo(() => {
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let monthlyIncome = 0;
    let monthlyExpense = 0;
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(tx => {
      const txDate = new Date(tx.date);
      if (tx.type === TransactionType.INCOME) {
        totalIncome += tx.amount;
        if (txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear) {
          monthlyIncome += tx.amount;
        }
      } else {
        totalExpense += tx.amount;
        if (txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear) {
          monthlyExpense += tx.amount;
        }
      }
    });

    const activeProjectsCount = projects.filter(p => p.status !== ProjectStatus.COMPLETED).length;

    return {
      monthlyIncome,
      monthlyExpense,
      balance: totalIncome - totalExpense,
      activeProjectsCount
    };
  }, [transactions, projects]);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactions]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome Back, Abbé</h1>
          <p className="text-slate-500 font-medium">{currentDateFormatted}</p>
        </div>
        <div className="flex gap-2">
          <button className="flex-1 md:flex-none bg-white border border-slate-200 px-4 py-2 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            {now.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
          </button>
          {role !== UserRole.AUDITOR && (
            <button 
              onClick={() => navigate('/transactions?action=new')}
              className="flex-1 md:flex-none bg-indigo-900 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-indigo-800 transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-2 active:scale-95"
            >
              Record Entry
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard 
          title="Monthly Income" 
          amount={format(stats.monthlyIncome)} 
          change="This Month" 
          isPositive={true} 
          icon={<TrendingUp className="w-5 h-5" />}
          color="emerald"
        />
        <StatCard 
          title="Monthly Expenses" 
          amount={format(stats.monthlyExpense)} 
          change="This Month" 
          isPositive={false} 
          icon={<TrendingDown className="w-5 h-5" />}
          color="rose"
        />
        <StatCard 
          title="Parish Balance" 
          amount={format(stats.balance)} 
          change="Total Funds" 
          isPositive={true} 
          icon={<Wallet className="w-5 h-5" />}
          color="indigo"
        />
        <StatCard 
          title="Active Projects" 
          amount={stats.activeProjectsCount.toString()} 
          change="In progress" 
          isPositive={true} 
          icon={<Briefcase className="w-5 h-5" />}
          color="amber"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Recent Transactions</h2>
            <button onClick={() => navigate('/transactions')} className="text-indigo-600 text-sm font-bold hover:underline">View All</button>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Detail</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentTransactions.map((tx) => (
                    <TransactionRow 
                      key={tx.id}
                      date={tx.date} 
                      type={tx.type} 
                      category={tx.category} 
                      desc={tx.giverName || tx.description || '-'} 
                      amount={format(tx.amount)} 
                      isIncome={tx.type === TransactionType.INCOME} 
                    />
                  ))}
                  {recentTransactions.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-medium">No transactions found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Project Progress</h2>
            <button onClick={() => navigate('/projects')} className="text-indigo-600 text-sm font-bold hover:underline">See Projects</button>
          </div>
          <div className="space-y-4">
            {projects.slice(0, 3).map(project => (
              <ProjectProgressCard 
                key={project.id}
                name={project.name} 
                goal={project.budgetGoal} 
                raised={project.totalRaised} 
                color={project.status === ProjectStatus.IN_PROGRESS ? "indigo" : "emerald"} 
                format={format}
              />
            ))}
            {projects.length === 0 && (
              <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-200 text-center text-slate-400 text-sm font-medium">
                No active projects.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string, amount: string, change: string, isPositive: boolean, icon: React.ReactNode, color: string }> = ({ title, amount, change, isPositive, icon, color }) => {
  const colorMap: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    rose: 'bg-rose-50 text-rose-700',
    amber: 'bg-amber-50 text-amber-700'
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl ${colorMap[color]}`}>
          {icon}
        </div>
        <div className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
          {change}
        </div>
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{amount}</h3>
      </div>
    </div>
  );
};

const TransactionRow: React.FC<{ date: string, type: string, category: string, desc: string, amount: string, isIncome: boolean }> = ({ date, type, category, desc, amount, isIncome }) => (
  <tr className="hover:bg-slate-50 transition-colors">
    <td className="px-6 py-4 text-xs font-medium text-slate-500 whitespace-nowrap">{date}</td>
    <td className="px-6 py-4">
      <p className="text-sm font-bold text-slate-900">{category}</p>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{type}</p>
    </td>
    <td className="px-6 py-4 text-sm font-medium text-slate-600 truncate max-w-[150px]">{desc}</td>
    <td className={`px-6 py-4 text-sm font-bold text-right ${isIncome ? 'text-emerald-600' : 'text-slate-900'}`}>
      {isIncome ? `+ ${amount}` : `- ${amount}`}
    </td>
  </tr>
);

const ProjectProgressCard: React.FC<{ name: string, goal: number, raised: number, color: 'indigo' | 'emerald' | 'amber', format: (v: number) => string }> = ({ name, goal, raised, color, format }) => {
  const percentage = Math.round((raised / goal) * 100);
  const colorClasses = {
    indigo: 'bg-indigo-600',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500'
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <h4 className="font-bold text-slate-900 text-sm max-w-[150px]">{name}</h4>
        <div className="text-right">
          <p className="text-xs font-bold text-slate-900">{percentage}%</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase">Progress</p>
        </div>
      </div>
      <div className="w-full h-2 bg-slate-100 rounded-full mb-3 overflow-hidden">
        <div 
          className={`h-full ${colorClasses[color]} rounded-full transition-all duration-1000`} 
          style={{ width: `${Math.min(100, percentage)}%` }}
        ></div>
      </div>
      <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">
        <span>{format(raised)}</span>
        <span>Goal: {format(goal)}</span>
      </div>
    </div>
  );
};

export default Dashboard;
