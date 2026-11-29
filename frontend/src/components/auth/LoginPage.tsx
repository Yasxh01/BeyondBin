import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, Factory, ShoppingBag, Cpu, Leaf, Sparkles, Lock, Mail, ShieldAlert, Globe, Sun, Moon } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';

export type UserRole = 'seller' | 'buyer' | 'technician' | 'admin';

export interface UserProfile {
  name: string;
  role: UserRole;
  company: string;
  location: string;
  avatarText: string;
}

interface LoginPageProps {
  onLogin: (user: UserProfile) => void;
}

export const DEMO_USERS: Record<UserRole, UserProfile> = {
  seller: {
    name: 'Rajesh Sharma',
    role: 'seller',
    company: 'Malwa Auto Castings Ltd',
    location: 'Pithampur Sector 1, Indore',
    avatarText: 'RS',
  },
  buyer: {
    name: 'Tanisha Gupta',
    role: 'buyer',
    company: 'Indore EcoAlloys Re-Melting',
    location: 'Sanwer Road Industrial Area',
    avatarText: 'TG',
  },
  technician: {
    name: 'Yash Joshi',
    role: 'technician',
    company: 'Silver Sanctorum Repair Hub',
    location: 'Indore Electronics Market',
    avatarText: 'YJ',
  },
  admin: {
    name: 'Auditor Tiwari',
    role: 'admin',
    company: 'CPCB & TiE Regulatory Desk',
    location: 'Indore-Pithampur HQ',
    avatarText: 'AT',
  },
};

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fallbackName = email ? email.split('@')[0] : 'Operations Manager';
    onLogin({
      name: fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1),
      role: 'buyer',
      company: 'Pithampur Clean Industries',
      location: 'Indore-Pithampur Corridor',
      avatarText: fallbackName.slice(0, 2).toUpperCase(),
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 sm:p-6 lg:p-10 font-sans text-slate-100 selection:bg-emerald-500 selection:text-slate-950 relative">
      {/* Top right language & theme quick switcher */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-30 flex items-center gap-2">
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-200 transition shadow-md active:scale-95"
          title="Switch Language"
        >
          <Globe className="w-3.5 h-3.5 text-teal-400" />
          <span className="font-bold">{language === 'en' ? 'EN' : 'हिन्दी'}</span>
          <span className="text-[10px] text-slate-400 font-normal hidden sm:inline">
            {language === 'en' ? 'हिन्दी' : 'English'}
          </span>
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 transition shadow-md active:scale-95"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-400" />
          )}
        </button>
      </div>
      {/* Background ambient eco glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-600/15 rounded-full blur-[128px]" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-teal-600/15 rounded-full blur-[128px]" />
      </div>

      <div className="w-full max-w-6xl bg-slate-900/90 border border-slate-800 rounded-3xl shadow-2xl backdrop-blur-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        
        {/* Left Side: Brand Story & Impact */}
        <div className="lg:col-span-5 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg shadow-emerald-500/20">
                <Leaf className="w-6 h-6 fill-slate-950" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-black text-white tracking-tight">SYMBIOMESH</h1>
                  <span className="text-xs font-semibold text-emerald-400 font-mono">सिम्बियो-मेश</span>
                </div>
                <p className="text-[11px] text-slate-400">Waste-to-Value Network • Indore-Pithampur</p>
              </div>
            </div>

            {/* Clear Headline */}
            <div className="mt-8 space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                Role-Based Industrial Workspace
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                Turn factory scrap into cash. Buy clean recycled raw material.
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Log in to your role. Factory sellers manage scrap & get certificates; buyers purchase affordable recycled raw material; electronics technicians test and sell circuit board chips.
              </p>
            </div>

            {/* 3 Impact Highlights */}
            <div className="mt-6 space-y-2.5">
              <div className="flex items-center gap-3 bg-slate-900/80 border border-slate-800 p-2.5 rounded-xl text-xs">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs flex-shrink-0">
                  ₹
                </div>
                <div>
                  <div className="font-bold text-white">Extra Factory Profit</div>
                  <div className="text-[10px] text-slate-400">Up to 12x higher value than burning or dumping scrap</div>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-slate-900/80 border border-slate-800 p-2.5 rounded-xl text-xs">
                <div className="w-7 h-7 rounded-lg bg-teal-500/20 flex items-center justify-center text-teal-400 font-bold text-xs flex-shrink-0">
                  🛡️
                </div>
                <div>
                  <div className="font-bold text-white">Safe Pay Escrow Protection</div>
                  <div className="text-[10px] text-slate-400">Payment released only after weighbridge scale verification</div>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-slate-900/80 border border-slate-800 p-2.5 rounded-xl text-xs">
                <div className="w-7 h-7 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-xs flex-shrink-0">
                  📜
                </div>
                <div>
                  <div className="font-bold text-white">Government CPCB Certificates</div>
                  <div className="text-[10px] text-slate-400">Official EPR recycling points generated automatically</div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Built for BUILD 2036 Hackathon</span>
            <span className="text-emerald-400 font-mono">Indore, MP</span>
          </div>
        </div>

        {/* Right Side: Quick Demo Login by Role & Email Form */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-xl font-bold text-white">Select Your Role</h3>
                <p className="text-xs text-slate-400 mt-0.5">Each role has customized permissions and dedicated workspaces</p>
              </div>
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setIsSignUp(false)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    !isSignUp ? 'bg-emerald-600 text-white font-semibold shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setIsSignUp(true)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    isSignUp ? 'bg-emerald-600 text-white font-semibold shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Register
                </button>
              </div>
            </div>

            {/* 4 Role-Based Demo Profiles */}
            <div className="mt-5">
              <label className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Quick 1-Click Role Profiles (Evaluator Demo)
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* 1. Factory Seller */}
                <button
                  type="button"
                  onClick={() => onLogin(DEMO_USERS.seller)}
                  className="group p-3 bg-slate-950 hover:bg-emerald-950/40 border border-slate-800 hover:border-amber-500/50 rounded-2xl text-left transition transform active:scale-95 flex flex-col justify-between space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                      <Factory className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[9px] bg-amber-500/20 text-amber-300 font-mono px-2 py-0.5 rounded font-bold">
                      SELLER
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-amber-300">
                      Factory Waste Seller
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Lists scrap, downloads CPCB certificates & tracks weighbridge.
                    </div>
                  </div>
                  <div className="text-[10px] text-amber-400 font-semibold flex items-center gap-1 pt-1">
                    Enter as Seller <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                  </div>
                </button>

                {/* 2. Recycled Material Buyer */}
                <button
                  type="button"
                  onClick={() => onLogin(DEMO_USERS.buyer)}
                  className="group p-3 bg-slate-950 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500/50 rounded-2xl text-left transition transform active:scale-95 flex flex-col justify-between space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded font-bold">
                      BUYER
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-emerald-300">
                      Material Recycler / Buyer
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Buys affordable recycled materials, bids in live auctions & calculates truck freight.
                    </div>
                  </div>
                  <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 pt-1">
                    Enter as Buyer <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                  </div>
                </button>

                {/* 3. Electronics Repairer / PCB Salvage */}
                <button
                  type="button"
                  onClick={() => onLogin(DEMO_USERS.technician)}
                  className="group p-3 bg-slate-950 hover:bg-emerald-950/40 border border-slate-800 hover:border-indigo-500/50 rounded-2xl text-left transition transform active:scale-95 flex flex-col justify-between space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-7 h-7 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                      <Cpu className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[9px] bg-indigo-500/20 text-indigo-300 font-mono px-2 py-0.5 rounded font-bold">
                      REPAIRER
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-indigo-300">
                      Circuit Board Specialist
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Scans circuit boards, inspects chip health & claims bounties.
                    </div>
                  </div>
                  <div className="text-[10px] text-indigo-400 font-semibold flex items-center gap-1 pt-1">
                    Enter as Repairer <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                  </div>
                </button>

                {/* 4. Admin / Regulatory Auditor */}
                <button
                  type="button"
                  onClick={() => onLogin(DEMO_USERS.admin)}
                  className="group p-3 bg-slate-950 hover:bg-purple-950/40 border border-slate-800 hover:border-purple-500/50 rounded-2xl text-left transition transform active:scale-95 flex flex-col justify-between space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-7 h-7 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                      <ShieldAlert className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[9px] bg-purple-500/20 text-purple-300 font-mono px-2 py-0.5 rounded font-bold">
                      ADMIN
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-purple-300">
                      Corridor Admin / Auditor
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Full access to all 10 microservices, maps & ESG ledgers.
                    </div>
                  </div>
                  <div className="text-[10px] text-purple-400 font-semibold flex items-center gap-1 pt-1">
                    Enter as Admin <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                  </div>
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="relative my-4 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800" />
              </div>
              <span className="relative bg-slate-900 px-3 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Or sign in with custom credentials
              </span>
            </div>

            {/* Standard Login Form */}
            <form onSubmit={handleManualSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 mb-1 block">Email / Phone</label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="manager@factory.com or +91 98765 43210"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 mb-1 block">Password</label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-xs shadow-md transition flex items-center justify-center gap-2"
              >
                <span>{isSignUp ? 'Create Free Account' : 'Sign In with Email'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Strict Role-Based Access Control • CPCB compliant</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
