
import React, { useState, useMemo, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PlusCircle, 
  FolderKanban, 
  BarChart3, 
  Settings, 
  LogOut,
  Church,
  ChevronRight,
  Globe,
  Info,
  Loader2,
  X as CloseIcon
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Projects from './pages/Projects';
import Reports from './pages/Reports';
import SettingsPage from './pages/Settings';
import { AuthState, UserRole, Currency, Transaction, Project, TransactionType, ProjectStatus } from './types';
import { CURRENCIES } from './constants';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    org: {
      name: "St. Peter's Parish",
      location: "Douala, Cameroon",
      denomination: "Catholic"
    },
    activeCurrency: CURRENCIES[0]
  });

  // Centralized State
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: 't1', type: TransactionType.INCOME, date: '2024-10-20', category: 'Tithes', giverName: 'M. Nkodo', amount: 45000 },
    { id: 't2', type: TransactionType.EXPENSE, date: '2024-10-19', category: 'Maintenance', description: 'Gen. Repairs', amount: 12500 },
    { id: 't3', type: TransactionType.INCOME, date: '2024-10-19', category: 'Building Fund', giverName: 'Mme. Ngassam', amount: 150000 },
    { id: 't4', type: TransactionType.INCOME, date: '2024-10-18', category: 'Offerings', giverName: 'Sunday Mass', amount: 215600 },
  ]);

  const [projects, setProjects] = useState<Project[]>([
    {
      id: 'p1',
      name: "Parish Hall Roof",
      status: ProjectStatus.IN_PROGRESS,
      totalRaised: 3850000,
      budgetGoal: 5000000,
      totalExpended: 1200000,
      startDate: "2024-01-15",
      endDate: "2024-12-15",
      milestones: [
        { id: 'm1', description: 'Procurement of roofing sheets', isCompleted: true },
        { id: 'm2', description: 'Dismantling old roof', isCompleted: true },
        { id: 'm3', description: 'Truss reinforcement', isCompleted: true },
        { id: 'm4', description: 'Installation of new sheets', isCompleted: false },
        { id: 'm5', description: 'Final painting and finishing', isCompleted: false },
      ]
    },
    {
      id: 'p2',
      name: "Borehole Project",
      status: ProjectStatus.PLANNING,
      totalRaised: 150000,
      budgetGoal: 2500000,
      totalExpended: 0,
      startDate: "2024-06-01",
      endDate: "2025-01-30",
      milestones: [
        { id: 'm6', description: 'Geophysical survey', isCompleted: false },
        { id: 'm7', description: 'Drilling', isCompleted: false },
      ]
    }
  ]);

  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [showAiModal, setShowAiModal] = useState(false);
  const [groundingSources, setGroundingSources] = useState<any[]>([]);

  const fetchAiRateInsight = async () => {
    setIsAiLoading(true);
    setShowAiModal(true);
    setGroundingSources([]);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `What is the current exact exchange rate for ${auth.activeCurrency.name} (${auth.activeCurrency.code}) to Central African Franc (XAF) right now? Also provide a brief 2-sentence market context for this currency pair.`,
        config: { tools: [{ googleSearch: {} }] },
      });
      setAiInsight(response.text || "Unable to fetch live data.");
      setGroundingSources(response.candidates?.[0]?.groundingMetadata?.groundingChunks || []);
    } catch (error) {
      setAiInsight("Error connecting to live market data. Please try again later.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const login = (role: UserRole) => {
    setAuth({
      ...auth,
      user: { name: "Abbé Jean", role }
    });
  };

  const logout = () => {
    setAuth({ ...auth, user: null });
  };

  const setCurrency = (currency: Currency) => {
    setAuth(prev => ({ ...prev, activeCurrency: currency }));
  };

  const handleAddTransaction = (newTx: Transaction) => {
    setTransactions(prev => [newTx, ...prev]);
    // If associated with a project, update project raised/expended
    if (newTx.projectId) {
      setProjects(prev => prev.map(p => {
        if (p.id === newTx.projectId) {
          if (newTx.type === TransactionType.INCOME) {
            return { ...p, totalRaised: p.totalRaised + newTx.amount };
          } else {
            return { ...p, totalExpended: p.totalExpended + newTx.amount };
          }
        }
        return p;
      }));
    }
  };

  const handleUpdateProject = (updated: Project) => {
    setProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  const handleAddProject = (newP: Project) => {
    setProjects(prev => [newP, ...prev]);
  };

  if (!auth.user) {
    return <LandingPage onLogin={login} />;
  }

  const formatValue = (val: number) => {
    const converted = val / auth.activeCurrency.rateToXAF;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: auth.activeCurrency.code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(converted).replace(auth.activeCurrency.code, auth.activeCurrency.symbol);
  };

  return (
    <HashRouter>
      <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
        <Sidebar 
          user={auth.user} 
          org={auth.org!} 
          onLogout={logout} 
          activeCurrency={auth.activeCurrency} 
          onSetCurrency={setCurrency}
          onCheckRate={fetchAiRateInsight}
        />
        
        <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
          <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between md:hidden sticky top-0 z-30">
            <div className="flex items-center gap-2">
              <Church className="w-6 h-6 text-indigo-900" />
              <span className="font-bold text-lg text-indigo-900">ParishBooks</span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={fetchAiRateInsight}
                className="p-2 bg-slate-100 rounded-lg text-slate-500"
              >
                <Globe className="w-4 h-4" />
              </button>
              <div className="bg-indigo-50 text-indigo-700 text-[10px] px-2 py-1 rounded font-bold">
                {auth.activeCurrency.code}
              </div>
            </div>
          </header>
          
          <div className="p-4 md:p-8 max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard role={auth.user.role} currency={auth.activeCurrency} format={formatValue} transactions={transactions} projects={projects} />} />
              <Route path="/transactions" element={<Transactions role={auth.user.role} currency={auth.activeCurrency} format={formatValue} transactions={transactions} onAddTransaction={handleAddTransaction} />} />
              <Route path="/projects" element={<Projects role={auth.user.role} currency={auth.activeCurrency} format={formatValue} projects={projects} transactions={transactions} onUpdateProject={handleUpdateProject} onAddProject={handleAddProject} onAddTransaction={handleAddTransaction} />} />
              <Route path="/reports" element={<Reports role={auth.user.role} currency={auth.activeCurrency} format={formatValue} transactions={transactions} projects={projects} />} />
              <Route path="/settings" element={<SettingsPage user={auth.user} org={auth.org!} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>

        {/* AI Rate Modal */}
        {showAiModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
              <div className="p-6 bg-indigo-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-indigo-300" />
                  <h3 className="font-bold">Live FX Insight</h3>
                </div>
                <button onClick={() => setShowAiModal(false)} className="p-1 hover:bg-white/10 rounded-lg">
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                {isAiLoading ? (
                  <div className="py-12 flex flex-col items-center justify-center gap-4 text-center">
                    <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                    <p className="text-sm font-medium text-slate-500 italic">Querying global markets for {auth.activeCurrency.name}...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{aiInsight}</p>
                    </div>
                    {groundingSources.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Sources</p>
                        <div className="flex flex-wrap gap-2">
                          {groundingSources.map((chunk, idx) => chunk.web && (
                            <a 
                              key={idx} 
                              href={chunk.web.uri} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-1 rounded hover:bg-indigo-100 transition-colors truncate max-w-[200px]"
                              title={chunk.web.title}
                            >
                              {chunk.web.title || chunk.web.uri}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      <Info className="w-3 h-3" />
                      Powered by Gemini Flash 3
                    </div>
                  </div>
                )}
                <button 
                  onClick={() => setShowAiModal(false)}
                  className="w-full mt-6 py-3 bg-indigo-900 text-white rounded-xl font-bold text-sm"
                >
                  Close Market View
                </button>
              </div>
            </div>
          </div>
        )}

        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around items-center h-16 px-2 z-40">
          <NavLink to="/" icon={<LayoutDashboard className="w-6 h-6" />} label="Home" />
          <NavLink to="/transactions" icon={<PlusCircle className="w-6 h-6" />} label="Finance" />
          <NavLink to="/projects" icon={<FolderKanban className="w-6 h-6" />} label="Projects" />
          <NavLink to="/reports" icon={<BarChart3 className="w-6 h-6" />} label="Reports" />
        </nav>
      </div>
    </HashRouter>
  );
};

const Sidebar: React.FC<{ 
  user: any, 
  org: any, 
  onLogout: () => void, 
  activeCurrency: Currency, 
  onSetCurrency: (c: Currency) => void,
  onCheckRate: () => void
}> = ({ user, org, onLogout, activeCurrency, onSetCurrency, onCheckRate }) => {
  return (
    <aside className="hidden md:flex flex-col w-72 bg-indigo-900 text-white border-r border-indigo-800">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-indigo-700 rounded-lg flex items-center justify-center">
            <Church className="w-6 h-6 text-indigo-200" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">ParishBooks</h1>
            <p className="text-xs text-indigo-300 opacity-80 truncate w-32">{org.name}</p>
          </div>
        </div>

        <nav className="space-y-1">
          <SideItem to="/" icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" />
          <SideItem to="/transactions" icon={<PlusCircle className="w-5 h-5" />} label="Income & Expenses" />
          <SideItem to="/projects" icon={<FolderKanban className="w-5 h-5" />} label="Projects" />
          <SideItem to="/reports" icon={<BarChart3 className="w-5 h-5" />} label="Financial Reports" />
          <SideItem to="/settings" icon={<Settings className="w-5 h-5" />} label="Settings" />
        </nav>

        <div className="mt-8 pt-8 border-t border-indigo-800/50">
          <div className="flex items-center justify-between mb-3 px-2">
            <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">Active Currency</span>
            <button 
              onClick={onCheckRate}
              className="p-1.5 bg-indigo-800 rounded-md text-indigo-300 hover:text-white transition-colors"
              title="View Live Market Rates"
            >
              <Globe className="w-3.5 h-3.5" />
            </button>
          </div>
          <select 
            value={activeCurrency.code}
            onChange={(e) => onSetCurrency(CURRENCIES.find(c => c.code === e.target.value)!)}
            className="w-full bg-indigo-800 border-none text-white text-sm font-bold rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer appearance-none"
          >
            {CURRENCIES.map(c => (
              <option key={c.code} value={c.code}>
                {c.flag} {c.code} — {c.name}
              </option>
            ))}
          </select>
          <div className="mt-2 px-2 flex items-center gap-2 text-[10px] text-indigo-400 italic">
            <Info className="w-3 h-3" />
            Base: 1.00 XAF
          </div>
        </div>
      </div>

      <div className="mt-auto p-6 border-t border-indigo-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-indigo-700 flex items-center justify-center text-sm font-bold">
            {user.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-indigo-300">{user.role.replace('_', ' ')}</p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="flex items-center gap-2 text-indigo-300 hover:text-white text-sm transition-colors w-full"
        >
          <LogOut className="w-4 h-4" />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
};

const SideItem: React.FC<{ to: string, icon: React.ReactNode, label: string }> = ({ to, icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link 
      to={to} 
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
        isActive ? 'bg-indigo-800 text-white shadow-sm' : 'text-indigo-200 hover:bg-indigo-800/50 hover:text-white'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
      {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
    </Link>
  );
};

const NavLink: React.FC<{ to: string, icon: React.ReactNode, label: string }> = ({ to, icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link 
      to={to} 
      className={`flex flex-col items-center gap-1 transition-colors ${
        isActive ? 'text-indigo-900' : 'text-slate-400'
      }`}
    >
      {icon}
      <span className="text-[10px] font-medium">{label}</span>
    </Link>
  );
};

export default App;
