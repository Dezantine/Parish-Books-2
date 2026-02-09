
import React, { useState, useMemo, useRef } from 'react';
import { 
  Plus, 
  LayoutGrid, 
  List, 
  Calendar, 
  Target, 
  CheckSquare, 
  MoreVertical, 
  Wallet, 
  ArrowRight, 
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  History,
  CheckCircle2,
  Circle,
  X,
  Pencil,
  Download,
  FileText,
  Trash2,
  Loader2,
  Save
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { UserRole, ProjectStatus, TransactionType, Currency, Project, Transaction } from '../types';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../constants';

interface ProjectsProps {
  role: UserRole;
  currency: Currency;
  format: (val: number) => string;
  projects: Project[];
  transactions: Transaction[];
  onUpdateProject: (p: Project) => void;
  onAddProject: (p: Project) => void;
  onAddTransaction: (t: Transaction) => void;
}

const Projects: React.FC<ProjectsProps> = ({ role, currency, format, projects, transactions, onUpdateProject, onAddProject, onAddTransaction }) => {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Modals
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState<'fund' | 'ledger' | null>(null);

  const [newProjectData, setNewProjectData] = useState({
    name: '',
    goal: '',
    endDate: '',
    description: ''
  });

  const selectedProject = useMemo(() => 
    projects.find(p => p.id === selectedProjectId), 
  [selectedProjectId, projects]);

  const projectTransactions = useMemo(() => 
    transactions.filter(t => t.projectId === selectedProjectId),
  [selectedProjectId, transactions]);

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    const project: Project = {
      id: `p${Date.now()}`,
      name: newProjectData.name,
      status: ProjectStatus.PLANNING,
      totalRaised: 0,
      budgetGoal: Number(newProjectData.goal) * currency.rateToXAF,
      totalExpended: 0,
      startDate: new Date().toISOString().split('T')[0],
      endDate: newProjectData.endDate,
      milestones: []
    };
    onAddProject(project);
    setShowAddModal(false);
    setNewProjectData({ name: '', goal: '', endDate: '', description: '' });
  };

  if (selectedProject) {
    return (
      <>
        <ProjectManagementDetail 
          project={selectedProject} 
          transactions={projectTransactions}
          onBack={() => setSelectedProjectId(null)} 
          role={role}
          currency={currency}
          format={format}
          onEdit={() => setShowEditModal(true)}
          onRecord={() => setShowRecordModal(true)}
          onManageMilestones={() => setShowMilestoneModal(true)}
          onDownloadReport={() => setShowReportModal('fund')}
          onExportLedger={() => setShowReportModal('ledger')}
        />
        
        {showEditModal && (
          <EditProjectModal 
            project={selectedProject} 
            onClose={() => setShowEditModal(false)} 
            onSave={onUpdateProject}
            currency={currency}
          />
        )}

        {showRecordModal && (
          <RecordTransactionModal 
            projectId={selectedProject.id}
            onClose={() => setShowRecordModal(false)}
            onSave={onAddTransaction}
            currency={currency}
          />
        )}

        {showMilestoneModal && (
          <MilestoneManagementModal
            project={selectedProject}
            onClose={() => setShowMilestoneModal(false)}
            onSave={(p) => onUpdateProject(p)}
          />
        )}

        {showReportModal && (
          <ProjectReportModal
            type={showReportModal}
            project={selectedProject}
            transactions={projectTransactions}
            currency={currency}
            format={format}
            onClose={() => setShowReportModal(null)}
          />
        )}
      </>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Project Tracker</h1>
          <p className="text-slate-500 font-medium">Managing Parish initiatives in {currency.name}.</p>
        </div>
        <div className="flex gap-2">
          <div className="bg-white border border-slate-200 p-1 rounded-xl flex shadow-sm">
            <button onClick={() => setView('grid')} className={`p-2 rounded-lg transition-all ${view === 'grid' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}><LayoutGrid className="w-5 h-5" /></button>
            <button onClick={() => setView('list')} className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}><List className="w-5 h-5" /></button>
          </div>
          {role === UserRole.ADMIN && (
            <button onClick={() => setShowAddModal(true)} className="bg-indigo-900 text-white px-5 py-2 rounded-xl font-bold shadow-lg shadow-indigo-100 flex items-center gap-2 hover:bg-indigo-800 transition-colors active:scale-95">
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">New Project</span>
            </button>
          )}
        </div>
      </div>

      {view === 'grid' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map(project => (
            <ProjectCard 
              key={project.id}
              name={project.name} 
              status={project.status} 
              raised={project.totalRaised} 
              goal={project.budgetGoal} 
              milestones={project.milestones.length} 
              completedMilestones={project.milestones.filter(m => m.isCompleted).length} 
              endDate={project.endDate}
              onManage={() => setSelectedProjectId(project.id)}
              format={format}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-widest border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Project Name</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Progress</th>
                  <th className="px-6 py-4">End Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map(project => (
                  <ProjectListRow key={project.id} project={project} onManage={() => setSelectedProjectId(project.id)} format={format} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Start New Project</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleCreateProject} className="p-6 space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Project Name</label>
                <input required type="text" value={newProjectData.name} onChange={e => setNewProjectData({...newProjectData, name: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-bold" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Goal ({currency.symbol})</label>
                  <input required type="number" value={newProjectData.goal} onChange={e => setNewProjectData({...newProjectData, goal: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-black text-slate-900" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">End Date</label>
                  <input required type="date" value={newProjectData.endDate} onChange={e => setNewProjectData({...newProjectData, endDate: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-bold" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-indigo-900 text-white rounded-xl font-bold hover:bg-indigo-800 transition-colors">Create Project</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Subcomponents logic
const MilestoneManagementModal: React.FC<{ project: Project, onClose: () => void, onSave: (p: Project) => void }> = ({ project, onClose, onSave }) => {
  const [newDesc, setNewDesc] = useState('');

  const handleToggle = (mid: string) => {
    onSave({
      ...project,
      milestones: project.milestones.map(m => m.id === mid ? { ...m, isCompleted: !m.isCompleted } : m)
    });
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim()) return;
    onSave({
      ...project,
      milestones: [...project.milestones, { id: `m${Date.now()}`, description: newDesc, isCompleted: false }]
    });
    setNewDesc('');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 flex flex-col max-h-[80vh]">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">Project Milestones</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full text-slate-400"><X className="w-6 h-6" /></button>
        </div>
        <div className="p-6 flex-1 overflow-y-auto space-y-4 no-scrollbar">
          <form onSubmit={handleAdd} className="flex gap-2">
            <input type="text" value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Add a new phase..." className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-bold" />
            <button type="submit" className="bg-indigo-900 text-white p-3 rounded-xl hover:bg-indigo-800"><Plus className="w-6 h-6" /></button>
          </form>
          <div className="space-y-2">
            {project.milestones.map(m => (
              <div key={m.id} className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <button onClick={() => handleToggle(m.id)}>{m.isCompleted ? <CheckCircle2 className="w-6 h-6 text-emerald-500" /> : <Circle className="w-6 h-6 text-slate-300" />}</button>
                <span className={`flex-1 text-sm font-bold ${m.isCompleted ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{m.description}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="p-6 border-t border-slate-100"><button onClick={onClose} className="w-full py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors">Done</button></div>
      </div>
    </div>
  );
};

const RecordTransactionModal: React.FC<{ projectId: string, onClose: () => void, onSave: (t: Transaction) => void, currency: Currency }> = ({ projectId, onClose, onSave, currency }) => {
  const [type, setType] = useState<TransactionType>(TransactionType.INCOME);
  const [formData, setFormData] = useState({ amount: '', date: new Date().toISOString().split('T')[0], category: INCOME_CATEGORIES[3], label: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: `t${Date.now()}`,
      projectId,
      type,
      amount: Number(formData.amount) * currency.rateToXAF,
      date: formData.date,
      category: formData.category,
      giverName: type === TransactionType.INCOME ? formData.label : undefined,
      description: type === TransactionType.EXPENSE ? formData.label : undefined
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between"><h3 className="text-xl font-bold">Project Entry</h3><button onClick={onClose}><X className="w-6 h-6" /></button></div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex p-1 bg-slate-100 rounded-xl">
            <button type="button" onClick={() => setType(TransactionType.INCOME)} className={`flex-1 py-2 rounded-lg font-bold text-sm ${type === TransactionType.INCOME ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}>Income</button>
            <button type="button" onClick={() => setType(TransactionType.EXPENSE)} className={`flex-1 py-2 rounded-lg font-bold text-sm ${type === TransactionType.EXPENSE ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>Expense</button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1"><label className="text-[10px] font-bold text-slate-400 uppercase">Amount ({currency.symbol})</label><input required type="number" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-black text-slate-900" /></div>
            <div className="space-y-1"><label className="text-[10px] font-bold text-slate-400 uppercase">Date</label><input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900" /></div>
          </div>
          <div className="space-y-1"><label className="text-[10px] font-bold text-slate-400 uppercase">Detail</label><input required type="text" placeholder={type === TransactionType.INCOME ? "Donor Name" : "Vendor / Description"} value={formData.label} onChange={e => setFormData({...formData, label: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900" /></div>
          <div className="flex gap-3 pt-4"><button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600">Cancel</button><button type="submit" className="flex-1 py-3 bg-indigo-900 text-white rounded-xl font-bold">Add Entry</button></div>
        </form>
      </div>
    </div>
  );
};

const ProjectManagementDetail: React.FC<{ 
  project: Project, transactions: Transaction[], onBack: () => void, role: UserRole, currency: Currency, format: (v: number) => string,
  onEdit: () => void, onRecord: () => void, onManageMilestones: () => void, onDownloadReport: () => void, onExportLedger: () => void
}> = ({ project, transactions, onBack, role, currency, format, onEdit, onRecord, onManageMilestones, onDownloadReport, onExportLedger }) => {
  const fundingPercent = Math.min(100, Math.round((project.totalRaised / project.budgetGoal) * 100));
  return (
    <div className="space-y-6 animate-in slide-in-from-right duration-300">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold text-sm transition-colors group"><ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />Back</button>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-slate-900">{project.name}</h1><p className="text-slate-500 font-medium">Goal: {format(project.budgetGoal)}</p></div>
        <div className="flex gap-2">
          {role === UserRole.ADMIN && <button onClick={onEdit} className="bg-white border border-slate-200 px-4 py-2 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2"><Pencil className="w-4 h-4" /> Edit</button>}
          {role !== UserRole.AUDITOR && <button onClick={onRecord} className="bg-indigo-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-800 shadow-md flex items-center gap-2"><Plus className="w-4 h-4" /> Add Record</button>}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryItem label="Goal" value={format(project.budgetGoal)} icon={<Target className="w-5 h-5 text-slate-400" />} />
        <SummaryItem label="Raised" value={format(project.totalRaised)} icon={<TrendingUp className="w-5 h-5 text-emerald-500" />} subtext={`${fundingPercent}% collected`} />
        <SummaryItem label="Expended" value={format(project.totalExpended)} icon={<TrendingDown className="w-5 h-5 text-rose-500" />} />
        <SummaryItem label="Available" value={format(project.totalRaised - project.totalExpended)} icon={<Wallet className="w-5 h-5 text-indigo-500" />} />
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6"><div className="flex justify-between items-center mb-4"><h3 className="font-bold flex items-center gap-2"><CheckSquare className="w-5 h-5" />Milestones</h3><button onClick={onManageMilestones} className="text-xs font-bold text-indigo-600">Edit</button></div>
          <div className="space-y-3">{project.milestones.map(m => (
            <div key={m.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">{m.isCompleted ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Circle className="w-5 h-5 text-slate-300" />}<span className="text-sm font-bold text-slate-900">{m.description}</span></div>
          ))}</div></div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6"><div className="flex justify-between items-center mb-4"><h3 className="font-bold flex items-center gap-2"><History className="w-5 h-5" />Finances</h3><button onClick={onExportLedger} className="text-xs font-bold text-indigo-600">Export Ledger</button></div>
          <div className="overflow-x-auto"><table className="w-full text-left text-xs"><tbody className="divide-y divide-slate-100">{transactions.map(t => (
            <tr key={t.id} className="hover:bg-slate-50 transition-colors"><td className="py-3 px-2 font-bold text-slate-900">{t.date}</td><td className="py-3 px-2 font-bold text-slate-700">{t.giverName || t.description}</td><td className={`py-3 px-2 text-right font-black ${t.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-slate-900'}`}>{t.type === TransactionType.INCOME ? '+' : '-'} {format(t.amount)}</td></tr>
          ))}</tbody></table></div></div>
        </div>
        <div className="bg-indigo-900 text-white p-6 rounded-2xl h-fit">
          <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-4">Report Hub</p>
          <button onClick={onDownloadReport} className="w-full bg-white/10 p-3 rounded-xl border border-white/20 font-bold flex items-center justify-center gap-2 mb-2"><Download className="w-4 h-4" /> Download Fund Report</button>
        </div>
      </div>
    </div>
  );
};

const SummaryItem: React.FC<{ label: string, value: string, icon: React.ReactNode, subtext?: string }> = ({ label, value, icon, subtext }) => (
  <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
    <div className="bg-slate-50 w-10 h-10 rounded-xl flex items-center justify-center mb-3">{icon}</div>
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-lg font-black text-slate-900">{value}</p>
    {subtext && <p className="text-[10px] font-bold text-slate-500 mt-1">{subtext}</p>}
  </div>
);

const ProjectCard: React.FC<{ name: string, status: ProjectStatus, raised: number, goal: number, milestones: number, completedMilestones: number, endDate: string, onManage: () => void, format: (v: number) => string }> = ({ name, status, raised, goal, milestones, completedMilestones, endDate, onManage, format }) => {
  const fundingPercent = Math.min(100, Math.round((raised / goal) * 100));
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow group">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4"><span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${status === ProjectStatus.IN_PROGRESS ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>{status.replace('_', ' ')}</span></div>
        <h3 className="text-xl font-black text-slate-900 mb-6">{name}</h3>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden mb-2"><div className="h-full bg-indigo-600 transition-all duration-700" style={{ width: `${fundingPercent}%` }}></div></div>
        <div className="flex justify-between text-xs font-bold text-slate-400 uppercase"><span>{format(raised)}</span><span>{fundingPercent}%</span></div>
      </div>
      <div className="mt-auto p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between"><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{endDate}</span><button onClick={onManage} className="text-indigo-600 font-bold text-sm">Manage</button></div>
    </div>
  );
};

const ProjectListRow: React.FC<{ project: Project, onManage: () => void, format: (v: number) => string }> = ({ project, onManage, format }) => (
  <tr className="hover:bg-slate-50 transition-colors">
    <td className="px-6 py-4 font-bold text-slate-900">{project.name}</td>
    <td className="px-6 py-4 text-[10px] font-black uppercase text-slate-500">{project.status}</td>
    <td className="px-6 py-4 font-black text-slate-900">{format(project.totalRaised)}</td>
    <td className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">{project.endDate}</td>
    <td className="px-6 py-4 text-right"><button onClick={onManage} className="text-indigo-600 font-bold text-xs uppercase tracking-widest">Manage</button></td>
  </tr>
);

const EditProjectModal: React.FC<{ project: Project, onClose: () => void, onSave: (p: Project) => void, currency: Currency }> = ({ project, onClose, onSave, currency }) => {
  const [formData, setFormData] = useState({ name: project.name, goal: (project.budgetGoal / currency.rateToXAF).toString(), status: project.status });
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between"><h3 className="text-xl font-bold text-slate-900">Edit Project</h3><button onClick={onClose}><X className="w-6 h-6" /></button></div>
        <form onSubmit={e => { e.preventDefault(); onSave({ ...project, name: formData.name, status: formData.status, budgetGoal: Number(formData.goal) * currency.rateToXAF }); onClose(); }} className="p-6 space-y-4">
          <div className="space-y-1"><label className="text-[10px] font-bold text-slate-400 uppercase">Project Name</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900" /></div>
          <div className="space-y-1"><label className="text-[10px] font-bold text-slate-400 uppercase">Goal ({currency.symbol})</label><input type="number" value={formData.goal} onChange={e => setFormData({...formData, goal: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-black text-slate-900" /></div>
          <div className="flex gap-3 pt-4"><button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-600">Cancel</button><button type="submit" className="flex-1 py-3 bg-indigo-900 text-white rounded-xl font-bold">Save Changes</button></div>
        </form>
      </div>
    </div>
  );
};

const ProjectReportModal: React.FC<{ type: 'fund' | 'ledger', project: Project, transactions: Transaction[], currency: Currency, format: (v: number) => string, onClose: () => void }> = ({ type, project, transactions, currency, format, onClose }) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const handleDownloadPdf = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      pdf.addImage(imgData, 'PNG', 0, 0, pdf.internal.pageSize.getWidth(), (canvas.height * pdf.internal.pageSize.getWidth()) / canvas.width);
      pdf.save(`PROJECT_${project.name.replace(/\s+/g, '_')}_REPORT.pdf`);
    } catch (error) { console.error(error); } finally { setIsExporting(false); }
  };
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[80] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">Preview</h3>
          <div className="flex gap-2">
            <button disabled={isExporting} onClick={handleDownloadPdf} className="bg-indigo-900 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2">{isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Save PDF</button>
            <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full text-slate-400"><X className="w-6 h-6" /></button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-8 bg-slate-100 no-scrollbar">
          <div ref={reportRef} className="bg-white w-full min-h-[1056px] p-16 shadow-lg mx-auto" style={{ maxWidth: '816px' }}>
            <div className="text-center border-b-2 border-slate-900 pb-8 mb-8">
              <h1 className="text-3xl font-black text-slate-900 uppercase">ST. PETER'S PARISH</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">{project.name} {type === 'fund' ? 'Funding Summary' : 'General Ledger'}</p>
            </div>
            <div className="space-y-6">
              <p className="text-sm font-bold text-slate-900 uppercase tracking-widest">Financial Detail</p>
              <table className="w-full border-collapse">
                <tbody>
                  <tr className="border-b border-slate-100"><td className="py-4 font-bold text-slate-600">Budget Goal</td><td className="py-4 text-right font-black text-slate-900">{format(project.budgetGoal)}</td></tr>
                  <tr className="border-b border-slate-100"><td className="py-4 font-bold text-slate-600">Total Raised</td><td className="py-4 text-right font-black text-emerald-600">{format(project.totalRaised)}</td></tr>
                  <tr className="border-b border-slate-100"><td className="py-4 font-bold text-slate-600">Total Expended</td><td className="py-4 text-right font-black text-rose-600">({format(project.totalExpended)})</td></tr>
                  <tr className="border-t-4 border-slate-900"><td className="py-4 font-black uppercase text-slate-900">Current Balance</td><td className="py-4 text-right font-black text-slate-900">{format(project.totalRaised - project.totalExpended)}</td></tr>
                </tbody>
              </table>
              {type === 'ledger' && (
                <div className="mt-8">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Transaction History</p>
                  <table className="w-full text-left text-[11px] border-collapse">
                    <thead className="border-b-2 border-slate-900"><tr><th className="py-2">Date</th><th className="py-2">Label</th><th className="py-2 text-right">Debit</th><th className="py-2 text-right">Credit</th></tr></thead>
                    <tbody>{transactions.map(t => (
                      <tr key={t.id} className="border-b border-slate-50"><td className="py-3 font-bold text-slate-900">{t.date}</td><td className="py-3 font-bold text-slate-700">{t.giverName || t.description}</td><td className="py-3 text-right font-bold text-rose-600">{t.type === TransactionType.EXPENSE ? format(t.amount) : '-'}</td><td className="py-3 text-right font-bold text-emerald-600">{t.type === TransactionType.INCOME ? format(t.amount) : '-'}</td></tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Projects;
