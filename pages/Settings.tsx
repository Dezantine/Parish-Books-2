
import React from 'react';
import { Shield, Users, Building, Bell, HelpCircle, Lock } from 'lucide-react';
import { UserRole } from '../types';

interface SettingsProps {
  user: any;
  org: any;
}

const SettingsPage: React.FC<SettingsProps> = ({ user, org }) => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500">Manage your parish details and team members.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <SectionCard 
            icon={<Building className="w-5 h-5 text-indigo-600" />} 
            title="Parish Information"
          >
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Parish Name</label>
                <input type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium" defaultValue={org.name} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Location</label>
                <input type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium" defaultValue={org.location} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Denomination</label>
                <input type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium" defaultValue={org.denomination} />
              </div>
            </div>
            <div className="pt-4">
              <button className="bg-indigo-900 text-white px-6 py-2 rounded-lg text-sm font-bold">Save Changes</button>
            </div>
          </SectionCard>

          <SectionCard 
            icon={<Shield className="w-5 h-5 text-emerald-600" />} 
            title="Team & Access Control"
          >
            <div className="space-y-4">
              <TeamMember name="Pastor John" role="Admin" email="pastor@church.org" />
              <TeamMember name="Sister Mary" role="Finance Staff" email="mary@church.org" />
              <TeamMember name="Mr. Emeka" role="Auditor" email="auditor@church.org" />
            </div>
            <button className="mt-6 flex items-center gap-2 text-indigo-600 font-bold text-sm">
              <Users className="w-4 h-4" /> Add New Team Member
            </button>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard icon={<Bell className="w-5 h-5 text-amber-600" />} title="Notifications">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Daily Summaries</span>
                <input type="checkbox" className="toggle" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Project Milestone Updates</span>
                <input type="checkbox" className="toggle" defaultChecked />
              </div>
            </div>
          </SectionCard>

          <SectionCard icon={<Lock className="w-5 h-5 text-slate-600" />} title="Account Security">
            <button className="w-full py-3 border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 mb-2 text-slate-900">Change Password</button>
            <button className="w-full py-3 border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 text-slate-900">Enable Two-Factor Auth</button>
          </SectionCard>

          <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 flex items-start gap-4">
            <HelpCircle className="w-6 h-6 text-indigo-600 shrink-0" />
            <div>
              <h4 className="font-bold text-indigo-900 text-sm mb-1">Need help?</h4>
              <p className="text-indigo-700 text-xs leading-relaxed">
                Check our documentation or chat with our African-based support team.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SectionCard: React.FC<{ icon: React.ReactNode, title: string, children: React.ReactNode }> = ({ icon, title, children }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
    <div className="flex items-center gap-3 mb-6">
      <div className="bg-slate-50 p-2 rounded-lg">
        {icon}
      </div>
      <h3 className="font-bold text-slate-900">{title}</h3>
    </div>
    {children}
  </div>
);

const TeamMember: React.FC<{ name: string, role: string, email: string }> = ({ name, role, email }) => (
  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
    <div>
      <p className="font-bold text-slate-900 text-sm">{name}</p>
      <p className="text-xs text-slate-500">{email}</p>
    </div>
    <span className="bg-white px-3 py-1 rounded-full text-[10px] font-bold text-indigo-600 border border-indigo-100 uppercase tracking-widest">
      {role}
    </span>
  </div>
);

export default SettingsPage;
