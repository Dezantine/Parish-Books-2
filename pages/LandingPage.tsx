
import React from 'react';
import { Church, CheckCircle, Shield, Smartphone, BarChart, Users, Menu, X, ArrowRight } from 'lucide-react';
import { UserRole } from '../types';

interface LandingPageProps {
  onLogin: (role: UserRole) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-slate-100 sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-2">
          <Church className="w-8 h-8 text-indigo-900" />
          <span className="font-bold text-xl text-indigo-900">ParishBooks</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#problem" className="hover:text-indigo-900 transition-colors">Why us?</a>
          <a href="#features" className="hover:text-indigo-900 transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-indigo-900 transition-colors">How it works</a>
        </div>
        <button 
          onClick={() => onLogin(UserRole.ADMIN)}
          className="bg-indigo-900 text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-indigo-800 transition-all shadow-lg shadow-indigo-200"
        >
          Sign In
        </button>
      </header>

      {/* Hero Section */}
      <section className="px-6 pt-16 pb-24 md:pt-32 md:pb-40 text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-xs font-bold mb-8 tracking-wide uppercase">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
          </span>
          Built specifically for churches in Africa
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight">
          Simple, Transparent Financial <br className="hidden md:block" /> Management for Churches
        </h1>
        <p className="text-lg md:text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
          Track offerings, expenses, and reports — without stress or accounting complexity. 
          Build trust with your congregation through transparency.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={() => onLogin(UserRole.ADMIN)}
            className="w-full sm:w-auto bg-indigo-900 text-white px-8 py-4 rounded-xl text-lg font-bold hover:bg-indigo-800 transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-100"
          >
            Get Started Free
            <ArrowRight className="w-5 h-5" />
          </button>
          <button className="w-full sm:w-auto bg-white text-indigo-900 border-2 border-indigo-100 px-8 py-4 rounded-xl text-lg font-bold hover:bg-indigo-50 transition-all">
            Request a Demo
          </button>
        </div>
        
        {/* Dashboard Mockup Placeholder */}
        <div className="mt-16 relative">
          <div className="absolute inset-0 bg-indigo-500/10 blur-[100px] -z-10 rounded-full"></div>
          <div className="bg-slate-900 rounded-2xl p-2 md:p-4 shadow-2xl overflow-hidden border border-slate-800">
            <div className="aspect-[16/9] md:aspect-[21/9] bg-slate-800 rounded-lg animate-pulse flex items-center justify-center text-slate-600">
              [ Interactive Dashboard Preview ]
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section id="problem" className="bg-slate-50 py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Are you struggling with scattered records?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Many churches face the same hurdles when managing their finances.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <ProblemCard 
              icon={<Smartphone className="w-8 h-8 text-amber-600" />}
              title="Manual Bookkeeping"
              desc="Notebooks get lost. Excel is hard to use on mobile. ParishBooks puts everything in your pocket."
            />
            <ProblemCard 
              icon={<Users className="w-8 h-8 text-amber-600" />}
              title="Low Transparency"
              desc="Congregations give more when they see exactly how funds are being used for God's work."
            />
            <ProblemCard 
              icon={<Shield className="w-8 h-8 text-amber-600" />}
              title="Missing Receipts"
              desc="Expenses go undocumented, leading to confusion. Capture receipts instantly with your camera."
            />
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-16">
          <div className="flex-1">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-8">Built with a respect for the Church context</h2>
            <div className="space-y-6">
              <BenefitItem title="Mobile-First Design" desc="Optimized for thumb-usage on low-to-mid range smartphones." />
              <BenefitItem title="No Jargon" desc="We use simple language like 'Tithes' and 'Offerings', not 'Credits' and 'Debits'." />
              <BenefitItem title="Audit Ready" desc="Role-based access ensures only authorized users can edit data while auditors view everything." />
              <BenefitItem title="Project Focused" desc="Track specific goals like 'Building Fund' or 'Community Outreach' with visual progress bars." />
            </div>
          </div>
          <div className="flex-1 relative">
            <div className="bg-indigo-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-indigo-300 text-xs uppercase font-bold tracking-widest mb-1">Total Tithes This Month</p>
                  <h3 className="text-3xl font-bold">₦2,450,000</h3>
                </div>
                <div className="bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-xs font-bold">
                  +12% from last week
                </div>
              </div>
              <div className="h-2 bg-indigo-800 rounded-full mb-8">
                <div className="h-full bg-emerald-400 rounded-full w-2/3"></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-indigo-800/50 p-4 rounded-xl">
                  <p className="text-xs text-indigo-300">Projects Funded</p>
                  <p className="text-xl font-bold">4 Active</p>
                </div>
                <div className="bg-indigo-800/50 p-4 rounded-xl">
                  <p className="text-xs text-indigo-300">New Members</p>
                  <p className="text-xl font-bold">+24 Givers</p>
                </div>
              </div>
            </div>
            {/* Gold Accents */}
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-amber-500/20 rounded-full blur-3xl"></div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-12 border-b border-slate-800 pb-12">
            <div className="max-w-xs">
              <div className="flex items-center gap-2 mb-4">
                <Church className="w-8 h-8 text-indigo-400" />
                <span className="font-bold text-xl">ParishBooks</span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                Bring Transparency to Your Church Finances Today. Built for Africa, designed for trust.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-12">
              <div>
                <h4 className="font-bold mb-4 text-sm uppercase tracking-widest">Product</h4>
                <ul className="space-y-2 text-slate-400 text-sm">
                  <li><a href="#" className="hover:text-white">Features</a></li>
                  <li><a href="#" className="hover:text-white">Pricing</a></li>
                  <li><a href="#" className="hover:text-white">Demo</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-4 text-sm uppercase tracking-widest">Company</h4>
                <ul className="space-y-2 text-slate-400 text-sm">
                  <li><a href="#" className="hover:text-white">About Us</a></li>
                  <li><a href="#" className="hover:text-white">Contact</a></li>
                  <li><a href="#" className="hover:text-white">Privacy</a></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-xs">
            <p>© 2024 ParishBooks. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">Twitter</a>
              <a href="#" className="hover:text-white transition-colors">WhatsApp</a>
              <a href="#" className="hover:text-white transition-colors">Email</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const ProblemCard: React.FC<{ icon: React.ReactNode, title: string, desc: string }> = ({ icon, title, desc }) => (
  <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
    <div className="bg-amber-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
    <p className="text-slate-600 text-sm leading-relaxed">{desc}</p>
  </div>
);

const BenefitItem: React.FC<{ title: string, desc: string }> = ({ title, desc }) => (
  <div className="flex gap-4">
    <div className="mt-1">
      <CheckCircle className="w-5 h-5 text-emerald-600" />
    </div>
    <div>
      <h4 className="font-bold text-slate-900">{title}</h4>
      <p className="text-slate-600 text-sm">{desc}</p>
    </div>
  </div>
);

export default LandingPage;
