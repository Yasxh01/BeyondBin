import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ArrowRight, 
  Factory, 
  ShoppingBag, 
  Cpu, 
  Leaf, 
  Sparkles, 
  Lock, 
  Mail, 
  ShieldAlert, 
  Globe, 
  Sun, 
  Moon,
  Eye,
  EyeOff,
  User,
  Building2,
  MapPin,
  Phone,
  AlertCircle,
  CheckCircle2,
  Loader2,
  HelpCircle,
  X
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { SymbioMeshAPI } from '../../services/api';

export type UserRole = 'seller' | 'buyer' | 'technician' | 'admin';

export interface UserProfile {
  id?: string;
  name: string;
  role: UserRole;
  company: string;
  location: string;
  avatarText: string;
  email?: string;
  phone?: string;
}

interface LoginPageProps {
  onLogin: (user: UserProfile) => void;
}

export const DEMO_USERS: Record<UserRole, UserProfile> = {
  seller: {
    id: 'usr-seller-demo',
    name: 'Rajesh Sharma',
    role: 'seller',
    company: 'Malwa Auto Castings Ltd',
    location: 'Pithampur Sector 1, Indore',
    avatarText: 'RS',
    email: 'seller@beyondbin.in',
    phone: '+91 98260 11223'
  },
  buyer: {
    id: 'usr-buyer-demo',
    name: 'Ananya Verma',
    role: 'buyer',
    company: 'Indore EcoAlloys Re-Melting',
    location: 'Sanwer Road Industrial Area',
    avatarText: 'AV',
    email: 'buyer@beyondbin.in',
    phone: '+91 98261 44556'
  },
  technician: {
    id: 'usr-tech-demo',
    name: 'Vikram Joshi',
    role: 'technician',
    company: 'Silver Sanctorum Repair Hub',
    location: 'Indore Electronics Market',
    avatarText: 'VJ',
    email: 'tech@beyondbin.in',
    phone: '+91 98262 77889'
  },
  admin: {
    id: 'usr-admin-demo',
    name: 'Auditor Tiwari',
    role: 'admin',
    company: 'CPCB & TiE Regulatory Desk',
    location: 'Indore-Pithampur HQ',
    avatarText: 'AT',
    email: 'admin@beyondbin.in',
    phone: '+91 98263 99001'
  },
};

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  // Mode: Sign In vs Register
  const [isSignUp, setIsSignUp] = useState<boolean>(false);

  // Form Fields
  const [email, setEmail] = useState<string>('buyer@beyondbin.in');
  const [password, setPassword] = useState<string>('password123');
  const [name, setName] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('buyer');
  const [company, setCompany] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [termsAccepted, setTermsAccepted] = useState<boolean>(true);

  // UI state
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState<boolean>(false);

  // Interactive Left Pillar State ("make it interactive")
  const [activeImpactTab, setActiveImpactTab] = useState<'arbitrage' | 'escrow' | 'cpcb'>('arbitrage');
  const [interactiveBoards, setInteractiveBoards] = useState<number>(20);
  const [escrowSimStep, setEscrowSimStep] = useState<number>(2);
  const [cpcbVerified, setCpcbVerified] = useState<boolean>(true);

  // Handle Quick Pre-fill
  const handleQuickFill = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    setErrorMessage(null);
  };

  // Helper to derive avatar text
  const getAvatar = (fullName: string): string => {
    if (!fullName) return 'SM';
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Switch between tabs
  const handleTabSwitch = (signUpMode: boolean) => {
    setIsSignUp(signUpMode);
    setErrorMessage(null);
    setSuccessMessage(null);
    if (signUpMode) {
      if (!name) setName('');
      if (!company) setCompany('');
      if (!location) setLocation('Pithampur Sector 1, Indore');
      setPassword('');
      setConfirmPassword('');
    } else {
      if (!email) setEmail('buyer@beyondbin.in');
      setPassword('password123');
    }
  };

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // SIGN IN FLOW
    if (!isSignUp) {
      if (!email.trim()) {
        setErrorMessage(language === 'hi' ? 'कृपया अपना ईमेल पता दर्ज करें।' : 'Please enter your email address.');
        return;
      }
      if (!password) {
        setErrorMessage(language === 'hi' ? 'कृपया अपना पासवर्ड दर्ज करें।' : 'Please enter your password.');
        return;
      }

      setLoading(true);
      try {
        const response = await SymbioMeshAPI.login({
          email: email.trim(),
          password
        });

        setSuccessMessage(language === 'hi' ? 'सत्यापन सफल! वर्कस्पेस लोड हो रहा है...' : 'Signed in successfully! Loading workspace...');
        
        const authenticatedUser: UserProfile = {
          id: response.user.id,
          name: response.user.name,
          role: response.user.role as UserRole,
          company: response.user.company,
          location: response.user.location,
          email: response.user.email,
          phone: response.user.phone,
          avatarText: getAvatar(response.user.name)
        };

        setTimeout(() => {
          onLogin(authenticatedUser);
        }, 400);
      } catch (err: any) {
        setErrorMessage(err.message || (language === 'hi' ? 'लॉगिन विफल रहा।' : 'Authentication failed. Please check credentials.'));
      } finally {
        setLoading(false);
      }
      return;
    }

    // REGISTRATION FLOW
    if (!name.trim()) {
      setErrorMessage(language === 'hi' ? 'कृपया अपना पूरा नाम दर्ज करें।' : 'Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage(language === 'hi' ? 'कृपया एक वैध ईमेल पता दर्ज करें।' : 'Please enter a valid email address.');
      return;
    }
    if (!company.trim()) {
      setErrorMessage(language === 'hi' ? 'कृपया अपनी कंपनी या फैक्ट्री का नाम दर्ज करें।' : 'Please enter your factory or company name.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage(language === 'hi' ? 'पासवर्ड में कम से कम 6 अक्षर होने चाहिए।' : 'Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage(language === 'hi' ? 'पासवर्ड मेल नहीं खा रहे हैं। पुनः जांचें।' : 'Passwords do not match. Please re-enter.');
      return;
    }
    if (!termsAccepted) {
      setErrorMessage(language === 'hi' ? 'कृपया नियमों और सीपीसीबी पर्यावरण दिशानिर्देशों को स्वीकार करें।' : 'Please accept the platform terms and environmental guidelines.');
      return;
    }

    setLoading(true);
    try {
      const response = await SymbioMeshAPI.register({
        name: name.trim(),
        email: email.trim(),
        password,
        role: selectedRole,
        company: company.trim(),
        location: location.trim() || 'Indore-Pithampur Industrial Corridor',
        phone: phone.trim() || undefined
      });

      setSuccessMessage(
        language === 'hi' 
          ? `खाता सफलतापूर्वक बनाया गया! ${response.user.name} के रूप में स्वागत है।` 
          : `Account registered successfully! Welcome ${response.user.name}.`
      );

      const registeredProfile: UserProfile = {
        id: response.user.id,
        name: response.user.name,
        role: response.user.role as UserRole,
        company: response.user.company,
        location: response.user.location,
        email: response.user.email,
        phone: response.user.phone,
        avatarText: getAvatar(response.user.name)
      };

      setTimeout(() => {
        onLogin(registeredProfile);
      }, 700);
    } catch (err: any) {
      setErrorMessage(err.message || (language === 'hi' ? 'पंजीकरण विफल रहा।' : 'Registration failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-slate-100 flex items-center justify-center p-3 sm:p-6 lg:p-8 font-sans selection:bg-emerald-500 selection:text-white relative overflow-x-hidden">
      
      {/* Top right language & theme quick switcher */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-30 flex items-center gap-2">
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 transition shadow-xs active:scale-95"
          title="Switch Language"
        >
          <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span className="font-bold">{language === 'en' ? 'EN' : 'हिन्दी'}</span>
          <span className="text-[10px] text-slate-400 font-normal hidden sm:inline">
            {language === 'en' ? 'हिन्दी' : 'English'}
          </span>
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition shadow-xs active:scale-95"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-500" />
          )}
        </button>
      </div>

      {/* Background ambient eco glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/10 dark:bg-emerald-600/15 rounded-full blur-[128px]" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-teal-500/10 dark:bg-teal-600/15 rounded-full blur-[128px]" />
      </div>

      {/* Main Glassmorphic Card */}
      <div className="w-full max-w-6xl bg-white dark:bg-[#070b14] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10 my-4 card-elevated">
        
        {/* Left Side: Brand Story, Stats & Industrial Mission */}
        <div className="lg:col-span-5 bg-slate-100/70 dark:bg-[#090e1b] p-6 sm:p-8 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
          <div>
            {/* Logo & Headline */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center font-black text-slate-950 text-xl shadow-md">
                <Leaf className="w-6 h-6 fill-slate-950 text-slate-950" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">BeyondBin</h1>
                </div>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                  Industrial Circular Economy • Indore-Pithampur
                </p>
              </div>
            </div>

            {/* Headline */}
            <div className="mt-8 space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-full text-xs font-semibold shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {language === 'hi' ? 'रोल-आधारित औद्योगिक नेटवर्क' : 'Role-Based Industrial Workspace'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {language === 'hi' 
                  ? 'फैक्ट्री कबाड़ को बनाएं मुनाफा। सस्ता कच्चा माल खरीदें।' 
                  : 'Turn factory scrap into profit. Buy verified recycled raw materials.'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                {language === 'hi'
                  ? 'पीथमपुर और सांवेर रोड की 50+ फैक्ट्रियों से सीधे जुड़ें। कबाड़ की ऑनलाइन नीलामी, सुरक्षित वेईब्रिज भुगतान और सरकारी सीपीसीबी रीसाइक्लिंग सर्टिफिकेट।'
                  : 'Connect directly across 50+ manufacturing plants in Pithampur & Sanwer Road. Live byproduct auctions, weighbridge-verified escrow payments, and instant CPCB certificates.'}
              </p>
            </div>

            {/* 3 Impact Highlights - Clickable & Fully Interactive Showcase */}
            <div className="mt-7 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-medium px-1">
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  {language === 'hi' ? 'इंटरैक्टिव तकनीकी मॉड्यूल:' : 'Interactive Impact Showcase:'}
                </span>
                <span className="text-[10px] text-slate-400">{language === 'hi' ? 'क्लिक करके टेस्ट करें' : 'Click card to preview'}</span>
              </div>

              {/* Card 1: 12x Arbitrage */}
              <div 
                onClick={() => setActiveImpactTab('arbitrage')}
                className={`p-3 rounded-2xl text-xs transition cursor-pointer border flex items-center justify-between ${
                  activeImpactTab === 'arbitrage'
                    ? 'bg-white dark:bg-slate-900 border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                    : 'bg-white/80 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold text-sm flex-shrink-0">
                    ₹
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>{language === 'hi' ? '12x अतिरिक्त मुनाफा' : '12x Economic Arbitrage'}</span>
                      {activeImpactTab === 'arbitrage' && (
                        <span className="text-[9px] px-1.5 py-0.2 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded-md font-mono font-bold">ACTIVE</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {language === 'hi' ? 'कबाड़ जलाने या फेंकने से 12 गुना अधिक कमाई' : 'Earn up to 12x higher value than burning or scrap dumping'}
                    </div>
                  </div>
                </div>
                <ArrowRight className={`w-4 h-4 transition ${activeImpactTab === 'arbitrage' ? 'text-emerald-500 translate-x-0.5' : 'text-slate-400'}`} />
              </div>

              {/* Card 2: Escrow */}
              <div 
                onClick={() => setActiveImpactTab('escrow')}
                className={`p-3 rounded-2xl text-xs transition cursor-pointer border flex items-center justify-between ${
                  activeImpactTab === 'escrow'
                    ? 'bg-white dark:bg-slate-900 border-blue-500 ring-2 ring-blue-500/20 shadow-md'
                    : 'bg-white/80 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-700 dark:text-blue-400 font-bold text-sm flex-shrink-0">
                    🛡️
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>{language === 'hi' ? 'सेफ-पे वेईब्रिज एस्क्रो' : 'Weighbridge Escrow Protection'}</span>
                      {activeImpactTab === 'escrow' && (
                        <span className="text-[9px] px-1.5 py-0.2 bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400 rounded-md font-mono font-bold">ACTIVE</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {language === 'hi' ? 'कांटे पर सही वजन आने पर ही भुगतान जारी होता है' : 'Payment released only after electronic weighbridge verification'}
                    </div>
                  </div>
                </div>
                <ArrowRight className={`w-4 h-4 transition ${activeImpactTab === 'escrow' ? 'text-blue-500 translate-x-0.5' : 'text-slate-400'}`} />
              </div>

              {/* Card 3: CPCB */}
              <div 
                onClick={() => setActiveImpactTab('cpcb')}
                className={`p-3 rounded-2xl text-xs transition cursor-pointer border flex items-center justify-between ${
                  activeImpactTab === 'cpcb'
                    ? 'bg-white dark:bg-slate-900 border-purple-500 ring-2 ring-purple-500/20 shadow-md'
                    : 'bg-white/80 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 flex items-center justify-center text-purple-700 dark:text-purple-400 font-bold text-sm flex-shrink-0">
                    📜
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>{language === 'hi' ? 'सरकारी सीपीसीबी सर्टिफिकेट' : 'Automated CPCB EPR Certificates'}</span>
                      {activeImpactTab === 'cpcb' && (
                        <span className="text-[9px] px-1.5 py-0.2 bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-400 rounded-md font-mono font-bold">ACTIVE</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {language === 'hi' ? 'रीसाइक्लिंग के आधिकारिक पॉइंट्स और क्रेडिट स्वतः जारी' : 'Auditable environmental credits generated for every tonne saved'}
                    </div>
                  </div>
                </div>
                <ArrowRight className={`w-4 h-4 transition ${activeImpactTab === 'cpcb' ? 'text-purple-500 translate-x-0.5' : 'text-slate-400'}`} />
              </div>

              {/* LIVE INTERACTIVE SIMULATION VIEWER */}
              <div className="mt-3 p-3.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs animate-fadeIn">
                {activeImpactTab === 'arbitrage' && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Interactive Salvage Arbitrage Calculator</span>
                      </span>
                      <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/80 px-2 py-0.5 rounded-md">
                        {interactiveBoards} Inverter Boards
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                        <span>Lot Size: 5 boards</span>
                        <span>100 boards</span>
                      </div>
                      <input 
                        type="range"
                        min="5"
                        max="100"
                        step="5"
                        value={interactiveBoards}
                        onChange={(e) => setInteractiveBoards(Number(e.target.value))}
                        className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                      <div className="p-2 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 rounded-xl">
                        <div className="text-[10px] text-rose-600 dark:text-rose-400 font-medium">Acid / Scrap Burning:</div>
                        <div className="text-sm font-black text-rose-700 dark:text-rose-300">₹{(interactiveBoards * 30).toLocaleString()}</div>
                        <div className="text-[9px] text-rose-500 mt-0.5">Raw copper melt loss</div>
                      </div>
                      <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-xl">
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold">BeyondBin Salvage Profit:</div>
                        <div className="text-sm font-black text-emerald-700 dark:text-emerald-300">₹{(interactiveBoards * 360).toLocaleString()}</div>
                        <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">+₹{(interactiveBoards * 330).toLocaleString()} (12x value!)</div>
                      </div>
                    </div>
                  </div>
                )}

                {activeImpactTab === 'escrow' && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                        <span>Trust-Weigh Escrow Live Sequence</span>
                      </span>
                      <span className="font-mono text-[10px] text-blue-600 dark:text-blue-400 font-bold bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded-md">
                        Step {escrowSimStep} of 3
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                      <button
                        type="button"
                        onClick={() => setEscrowSimStep(1)}
                        className={`p-1.5 rounded-lg border transition ${
                          escrowSimStep === 1 ? 'bg-blue-50 dark:bg-blue-950 border-blue-500 text-blue-700 dark:text-blue-300 font-bold' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                        }`}
                      >
                        1. Gross (14.2T)
                      </button>
                      <button
                        type="button"
                        onClick={() => setEscrowSimStep(2)}
                        className={`p-1.5 rounded-lg border transition ${
                          escrowSimStep === 2 ? 'bg-blue-50 dark:bg-blue-950 border-blue-500 text-blue-700 dark:text-blue-300 font-bold' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                        }`}
                      >
                        2. Tare (5.2T)
                      </button>
                      <button
                        type="button"
                        onClick={() => setEscrowSimStep(3)}
                        className={`p-1.5 rounded-lg border transition ${
                          escrowSimStep === 3 ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                        }`}
                      >
                        3. Released ✓
                      </button>
                    </div>

                    <div className="p-2 bg-slate-50 dark:bg-slate-800/80 rounded-xl text-[11px] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <div>
                        <span className="font-semibold">{escrowSimStep === 1 ? 'Truck entering Pithampur weighbridge' : escrowSimStep === 2 ? 'Net Weight Confirmed: 9,000 kg Grade 6061' : '₹34,200 Disbursed via Escrow to Seller Bank'}</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => setEscrowSimStep(s => s < 3 ? s + 1 : 1)}
                        className="px-2 py-0.5 bg-blue-600 hover:bg-blue-500 text-white rounded-md text-[10px] font-bold transition shrink-0"
                      >
                        {escrowSimStep === 3 ? 'Restart Flow' : 'Next Step →'}
                      </button>
                    </div>
                  </div>
                )}

                {activeImpactTab === 'cpcb' && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-purple-500" />
                        <span>Cryptographic CPCB EPR Ledger</span>
                      </span>
                      <span className="font-mono text-[10px] text-purple-600 dark:text-purple-400 font-bold bg-purple-50 dark:bg-purple-950/80 px-2 py-0.5 rounded-md">
                        SHA-256 Valid
                      </span>
                    </div>

                    <div className="p-2 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 dark:text-slate-400">Certificate ID:</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">EPR-MP-2026-9042</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500 dark:text-slate-400">Audit Hash:</span>
                        <span className="font-mono text-purple-600 dark:text-purple-400 truncate max-w-[170px]">0x97fa0251fc49d28...</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Official CPCB Portal Compliant
                      </span>
                      <button
                        type="button"
                        onClick={() => setCpcbVerified(v => !v)}
                        className="px-2.5 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-[10px] font-bold transition shadow-xs active:scale-95"
                      >
                        {cpcbVerified ? 'Verified Valid ✓' : 'Click to Verify'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Hackathon Footer Badge */}
          <div className="pt-6 mt-6 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              BUILD 2036 Hackathon Finalist
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-mono font-semibold">Indore, MP</span>
          </div>
        </div>

        {/* Right Side: Tabbed Sign In / Register Form */}
        <div className="lg:col-span-7 bg-white dark:bg-[#070b14] p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
          <div>
            
            {/* Form Mode Header & Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {isSignUp ? t('auth.registerTitle') : t('auth.signInTitle')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {isSignUp ? t('auth.registerSubtitle') : t('auth.signInSubtitle')}
                </p>
              </div>

              {/* Mode Toggle Pills */}
              <div className="flex bg-slate-100 dark:bg-slate-950 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold flex-shrink-0 self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => handleTabSwitch(false)}
                  className={`px-4 py-2 rounded-lg transition flex items-center gap-1.5 ${
                    !isSignUp 
                      ? 'bg-emerald-600 text-white font-bold shadow-xs' 
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{t('auth.signInTab')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTabSwitch(true)}
                  className={`px-4 py-2 rounded-lg transition flex items-center gap-1.5 ${
                    isSignUp 
                      ? 'bg-emerald-600 text-white font-bold shadow-xs' 
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{t('auth.registerTab')}</span>
                </button>
              </div>
            </div>

            {/* Error & Success Feedback Banners */}
            {errorMessage && (
              <div className="mt-4 p-3.5 bg-rose-950/60 border border-rose-500/50 rounded-2xl flex items-start gap-3 text-xs text-rose-200 animate-fadeIn">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1 font-medium">{errorMessage}</div>
                <button 
                  type="button" 
                  onClick={() => setErrorMessage(null)} 
                  className="text-rose-400 hover:text-white p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {successMessage && (
              <div className="mt-4 p-3.5 bg-emerald-950/60 border border-emerald-500/50 rounded-2xl flex items-center gap-3 text-xs text-emerald-200 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <div className="flex-1 font-medium">{successMessage}</div>
              </div>
            )}

            {/* FORM CONTAINER */}
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              
              {/* REGISTER ONLY FIELDS: Full Name & Role Selection */}
              {isSignUp && (
                <>
                  {/* Full Name */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5 block flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-emerald-600 dark:text-teal-400" />
                      <span>{t('auth.fullName')}</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('auth.fullNamePlaceholder')}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-950 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition focus:ring-2 focus:ring-emerald-500/20 shadow-2xs"
                    />
                  </div>

                  {/* Role Selector Cards */}
                  <div>
                    <label className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 mb-2 block flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        {t('auth.role')}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">
                        {language === 'hi' ? 'अपनी कार्यप्रणाली चुनें' : 'Select your workspace type'}
                      </span>
                    </label>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {/* 1. Seller */}
                      <button
                        type="button"
                        onClick={() => setSelectedRole('seller')}
                        className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between shadow-2xs ${
                          selectedRole === 'seller'
                            ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-950 dark:text-amber-100 ring-2 ring-amber-500/20 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <Factory className={`w-4 h-4 ${selectedRole === 'seller' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`} />
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold">
                            SELLER
                          </span>
                        </div>
                        <div className="text-[11px] font-bold leading-tight text-slate-900 dark:text-white">
                          {t('role.seller')}
                        </div>
                        <div className="text-[9px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                          {language === 'hi' ? 'कबाड़ विक्रेता' : 'List factory scrap'}
                        </div>
                      </button>

                      {/* 2. Buyer */}
                      <button
                        type="button"
                        onClick={() => setSelectedRole('buyer')}
                        className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between shadow-2xs ${
                          selectedRole === 'buyer'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-950 dark:text-emerald-100 ring-2 ring-emerald-500/20 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <ShoppingBag className={`w-4 h-4 ${selectedRole === 'buyer' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold">
                            BUYER
                          </span>
                        </div>
                        <div className="text-[11px] font-bold leading-tight text-slate-900 dark:text-white">
                          {t('role.buyer')}
                        </div>
                        <div className="text-[9px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                          {language === 'hi' ? 'सस्ता कच्चा माल' : 'Buy raw materials'}
                        </div>
                      </button>

                      {/* 3. Technician */}
                      <button
                        type="button"
                        onClick={() => setSelectedRole('technician')}
                        className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between shadow-2xs ${
                          selectedRole === 'technician'
                            ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-950 dark:text-indigo-100 ring-2 ring-indigo-500/20 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <Cpu className={`w-4 h-4 ${selectedRole === 'technician' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold">
                            REPAIR
                          </span>
                        </div>
                        <div className="text-[11px] font-bold leading-tight text-slate-900 dark:text-white">
                          {t('role.technician')}
                        </div>
                        <div className="text-[9px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                          {language === 'hi' ? 'चिप व बोर्ड' : 'Scan circuit chips'}
                        </div>
                      </button>

                      {/* 4. Admin */}
                      <button
                        type="button"
                        onClick={() => setSelectedRole('admin')}
                        className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between shadow-2xs ${
                          selectedRole === 'admin'
                            ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-500 text-purple-950 dark:text-purple-100 ring-2 ring-purple-500/20 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <ShieldAlert className={`w-4 h-4 ${selectedRole === 'admin' ? 'text-purple-600 dark:text-purple-400' : 'text-slate-400'}`} />
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold">
                            AUDIT
                          </span>
                        </div>
                        <div className="text-[11px] font-bold leading-tight text-slate-900 dark:text-white">
                          {t('role.admin')}
                        </div>
                        <div className="text-[9px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                          {language === 'hi' ? 'कॉरिडोर प्रबंधक' : 'CPCB compliance'}
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Company & Location (2 columns) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5 block flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-teal-400" />
                        <span>{t('auth.companyName')}</span>
                        <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder={t('auth.companyPlaceholder')}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-950 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition focus:ring-2 focus:ring-emerald-500/20 shadow-2xs"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5 block flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-teal-400" />
                        <span>{t('auth.location')}</span>
                      </label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder={t('auth.locationPlaceholder')}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-950 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition focus:ring-2 focus:ring-emerald-500/20 shadow-2xs"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* COMMON FIELDS: Email & Phone (if register) */}
              <div className={isSignUp ? "grid grid-cols-1 sm:grid-cols-2 gap-3" : "space-y-3"}>
                {/* Email Address */}
                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5 block flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-emerald-600 dark:text-teal-400" />
                    <span>{isSignUp ? t('auth.emailOrPhone') : t('auth.emailOrPhone')}</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('auth.emailPlaceholder')}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-950 rounded-xl pl-3.5 pr-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition focus:ring-2 focus:ring-emerald-500/20 shadow-2xs"
                    />
                  </div>
                </div>

                {/* Optional Phone if Registering */}
                {isSignUp && (
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5 block flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-teal-400" />
                      <span>{t('auth.phone')}</span>
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t('auth.phonePlaceholder')}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-950 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition focus:ring-2 focus:ring-emerald-500/20 shadow-2xs"
                    />
                  </div>
                )}
              </div>

              {/* Password Fields */}
              <div className={isSignUp ? "grid grid-cols-1 sm:grid-cols-2 gap-3" : "space-y-3"}>
                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-teal-400" />
                      <span>{t('auth.password')}</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    {!isSignUp && (
                      <button
                        type="button"
                        onClick={() => setShowForgotModal(true)}
                        className="text-[10px] text-emerald-600 dark:text-teal-400 hover:text-emerald-500 dark:hover:text-teal-300 transition font-semibold"
                      >
                        {t('auth.forgotPassword')}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('auth.passwordPlaceholder')}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-950 rounded-xl pl-3.5 pr-10 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition focus:ring-2 focus:ring-emerald-500/20 shadow-2xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white transition p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password (Register Only) */}
                {isSignUp && (
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5 block flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-teal-400" />
                      <span>{t('auth.confirmPassword')}</span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={t('auth.confirmPasswordPlaceholder')}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-950 rounded-xl pl-3.5 pr-10 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition focus:ring-2 focus:ring-emerald-500/20 shadow-2xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Remember Me / Terms Checkbox */}
              <div className="flex items-start justify-between text-xs pt-1">
                {!isSignUp ? (
                  <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-[11px] font-medium">{t('auth.rememberMe')}</span>
                  </label>
                ) : (
                  <label className="flex items-start gap-2 text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-emerald-600 focus:ring-emerald-500 mt-0.5"
                    />
                    <span className="text-[11px] text-slate-700 dark:text-slate-300 leading-tight font-medium">
                      {t('auth.termsAgree')}
                    </span>
                  </label>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold rounded-xl text-xs sm:text-sm shadow-xl shadow-emerald-950/20 transition-all transform active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{language === 'hi' ? 'सत्यापन हो रहा है...' : 'Verifying Credentials...'}</span>
                  </>
                ) : (
                  <>
                    <span>{isSignUp ? t('auth.createAccountBtn') : t('auth.signInBtn')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Quick Fill / Hint Pills for Sign In */}
              {!isSignUp && (
                <div className="bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 text-[11px]">
                  <div className="text-slate-600 dark:text-slate-400 font-medium mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-emerald-600 dark:text-teal-400 font-semibold">
                      <Sparkles className="w-3.5 h-3.5" />
                      {language === 'hi' ? 'त्वरित ऑटो-फ़िल डेमो खाते:' : 'Click to autofill demo credentials:'}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">pwd: password123</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleQuickFill('buyer@beyondbin.in')}
                      className="px-2.5 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] text-slate-700 dark:text-slate-200 font-medium transition shadow-2xs active:scale-95"
                    >
                      🛒 buyer@beyondbin.in
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickFill('seller@beyondbin.in')}
                      className="px-2.5 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] text-slate-700 dark:text-slate-200 font-medium transition shadow-2xs active:scale-95"
                    >
                      🏭 seller@beyondbin.in
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickFill('tech@beyondbin.in')}
                      className="px-2.5 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg text-[10px] text-slate-700 dark:text-slate-200 font-medium transition shadow-2xs active:scale-95"
                    >
                      🔬 tech@beyondbin.in
                    </button>
                  </div>
                </div>
              )}

              {/* Bottom Switch Link */}
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => handleTabSwitch(!isSignUp)}
                  className="text-xs text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 transition font-medium"
                >
                  {isSignUp ? t('auth.alreadyHaveAccount') : t('auth.dontHaveAccount')}
                </button>
              </div>
            </form>

            {/* DIVIDER */}
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              </div>
              <span className="relative bg-white dark:bg-[#070b14] px-3.5 py-1 border border-slate-200 dark:border-slate-800 rounded-full text-[10px] uppercase tracking-wider text-slate-700 dark:text-emerald-400 font-bold flex items-center justify-center gap-1.5 shadow-2xs w-fit mx-auto">
                <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>{t('auth.evaluatorDemoTitle')}</span>
              </span>
            </div>

            {/* 4 INSTANT 1-CLICK DEMO PROFILES (EVALUATORS / JUDGES) */}
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center mb-3">
                {t('auth.evaluatorDemoSub')}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {/* 1. Factory Seller */}
                <button
                  type="button"
                  onClick={() => onLogin(DEMO_USERS.seller)}
                  className="group p-3 bg-slate-50 dark:bg-slate-950 hover:bg-white dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 rounded-2xl text-left transition transform active:scale-95 flex flex-col justify-between shadow-2xs"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs">
                      <Factory className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[8px] bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-mono px-1.5 py-0.5 rounded font-bold">
                      SELLER
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-tight">
                      Rajesh Sharma
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      Malwa Auto Castings
                    </div>
                  </div>
                  <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 pt-1.5">
                    1-Click Enter <ArrowRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition" />
                  </div>
                </button>

                {/* 2. Recycled Material Buyer */}
                <button
                  type="button"
                  onClick={() => onLogin(DEMO_USERS.buyer)}
                  className="group p-3 bg-slate-50 dark:bg-slate-950 hover:bg-white dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 rounded-2xl text-left transition transform active:scale-95 flex flex-col justify-between shadow-2xs"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs">
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[8px] bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-mono px-1.5 py-0.5 rounded font-bold">
                      BUYER
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-tight">
                      Ananya Verma
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      Indore EcoAlloys
                    </div>
                  </div>
                  <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 pt-1.5">
                    1-Click Enter <ArrowRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition" />
                  </div>
                </button>

                {/* 3. Electronics Repairer / PCB Salvage */}
                <button
                  type="button"
                  onClick={() => onLogin(DEMO_USERS.technician)}
                  className="group p-3 bg-slate-50 dark:bg-slate-950 hover:bg-white dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 rounded-2xl text-left transition transform active:scale-95 flex flex-col justify-between shadow-2xs"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs">
                      <Cpu className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[8px] bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-mono px-1.5 py-0.5 rounded font-bold">
                      REPAIR
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-tight">
                      Vikram Joshi
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      Silver Sanctorum Lab
                    </div>
                  </div>
                  <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 pt-1.5">
                    1-Click Enter <ArrowRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition" />
                  </div>
                </button>

                {/* 4. Admin / Regulatory Auditor */}
                <button
                  type="button"
                  onClick={() => onLogin(DEMO_USERS.admin)}
                  className="group p-3 bg-slate-50 dark:bg-slate-950 hover:bg-white dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 rounded-2xl text-left transition transform active:scale-95 flex flex-col justify-between shadow-2xs"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs">
                      <ShieldAlert className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[8px] bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-mono px-1.5 py-0.5 rounded font-bold">
                      ADMIN
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-tight">
                      Auditor Tiwari
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      CPCB & Corridor HQ
                    </div>
                  </div>
                  <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 pt-1.5">
                    1-Click Enter <ArrowRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition" />
                  </div>
                </button>
              </div>
            </div>

          </div>

          {/* Footer Security Badges */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>SHA-256 Protected & CPCB Regulatory Compliant</span>
            </div>
            <div className="text-slate-500 dark:text-slate-400">
              v2.4.0 • TiE Indore
            </div>
          </div>
        </div>

      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-emerald-600 dark:text-teal-400" />
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {language === 'hi' ? 'पासवर्ड सहायता' : 'Account Recovery & Demo Credentials'}
                </h4>
              </div>
              <button
                onClick={() => setShowForgotModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {language === 'hi'
                ? 'BeyondBin हैकाथॉन डेमो में, सभी डिफ़ॉल्ट खातों का पासवर्ड "password123" पर रीसेट किया जा सकता है। आप तुरंत लॉगिन करने के लिए निम्नलिखित डेमो खातों का उपयोग कर सकते हैं:'
                : 'In the BeyondBin Hackathon sandbox, all pre-seeded factory accounts use the standard password "password123". You can immediately log in with any of these:'}
            </p>

            <div className="space-y-2 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-xs">
              <div className="flex justify-between items-center text-slate-800 dark:text-slate-300">
                <span>buyer@beyondbin.in</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">password123</span>
              </div>
              <div className="flex justify-between items-center text-slate-800 dark:text-slate-300">
                <span>seller@beyondbin.in</span>
                <span className="text-amber-600 dark:text-amber-400 font-bold">password123</span>
              </div>
              <div className="flex justify-between items-center text-slate-800 dark:text-slate-300">
                <span>tech@beyondbin.in</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">password123</span>
              </div>
            </div>

            <button
              onClick={() => {
                setShowForgotModal(false);
                setEmail('buyer@beyondbin.in');
                setPassword('password123');
              }}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition"
            >
              {language === 'hi' ? 'डेमो क्रेडेंशियल भरें और बंद करें' : 'Autofill Demo Account & Close'}
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default LoginPage;
