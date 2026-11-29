import React, { useState, useEffect } from 'react';
import LoginPage, { UserProfile, UserRole, DEMO_USERS } from './components/auth/LoginPage';
import Sidebar, { NAV_ITEMS, ROLE_LABELS } from './components/shared/Sidebar';
import Header from './components/shared/Header';
import OverviewDashboard from './components/dashboard/OverviewDashboard';
import BuyerDashboard from './components/buyer/BuyerDashboard';
import SellerDashboard from './components/seller/SellerDashboard';
import AuctionRoom from './components/buyer/AuctionRoom';
import TrustWeighStepper from './components/buyer/TrustWeighStepper';
import VoiceAssistant from './components/buyer/VoiceAssistant';
import FactoryMeshSlots from './components/buyer/FactoryMeshSlots';
import ESGLedgerModal from './components/shared/ESGLedgerModal';
import PCBScanner from './components/shared/PCBScanner';
import CorridorMap from './components/shared/CorridorMap';
import KabaadAIFloatingWidget from './components/shared/KabaadAIFloatingWidget';
import { ShieldAlert, ArrowRight, Lock } from 'lucide-react';

const ROLE_DEFAULT_VIEWS: Record<UserRole, string> = {
  seller: 'seller',
  buyer: 'catalog',
  technician: 'pcb',
  admin: 'dashboard',
};

export const App: React.FC = () => {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('symbiomesh_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  // Navigation & Modal State
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [isESGOpen, setIsESGOpen] = useState<boolean>(false);

  // When logging in, route user to their role-specific landing page
  const handleLogin = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('symbiomesh_user', JSON.stringify(user));
    setActiveView(ROLE_DEFAULT_VIEWS[user.role] || 'dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('symbiomesh_user');
    setActiveView('dashboard');
  };

  // Quick 1-click Role Switcher (for hackathon evaluators & demo testing)
  const handleSwitchRole = (newRole: UserRole) => {
    const newUser = DEMO_USERS[newRole];
    setCurrentUser(newUser);
    localStorage.setItem('symbiomesh_user', JSON.stringify(newUser));

    // Check if the current view is permitted for the new role; if not, redirect
    const currentNavItem = NAV_ITEMS.find((item) => item.id === activeView);
    if (!currentNavItem || !currentNavItem.allowedRoles.includes(newRole)) {
      setActiveView(ROLE_DEFAULT_VIEWS[newRole] || 'dashboard');
    }
  };

  // Automatic Route Guarding: ensure activeView is always allowed for current role
  useEffect(() => {
    if (currentUser) {
      const currentNavItem = NAV_ITEMS.find((item) => item.id === activeView);
      if (currentNavItem && !currentNavItem.allowedRoles.includes(currentUser.role)) {
        setActiveView(ROLE_DEFAULT_VIEWS[currentUser.role] || 'dashboard');
      }
    }
  }, [currentUser?.role, activeView]);

  // If user is not logged in, show the clean LoginPage
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // Determine if active view is authorized
  const currentNavItem = NAV_ITEMS.find((item) => item.id === activeView);
  const isAuthorized = !currentNavItem || currentNavItem.allowedRoles.includes(currentUser.role);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Left Sidebar (Reneonix-inspired layout with strict Role Filtering) */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenESG={() => setIsESGOpen(true)}
        isOpenMobile={mobileSidebarOpen}
        setIsOpenMobile={setMobileSidebarOpen}
        onSwitchRole={handleSwitchRole}
      />

      {/* Main Right Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        
        {/* Top Header */}
        <Header
          activeView={activeView}
          currentUser={currentUser}
          onOpenESG={() => setIsESGOpen(true)}
          onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          onSwitchRole={handleSwitchRole}
        />

        {/* Dynamic Main View */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
          
          {/* RBAC Route Guard Screen (If user navigates to an unauthorized view) */}
          {!isAuthorized && (
            <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-8 max-w-2xl mx-auto text-center space-y-4 my-12 shadow-2xl animate-fadeIn">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mx-auto flex items-center justify-center">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white">Access Restricted: Role Authorization Required</h3>
              <p className="text-sm text-slate-300">
                The <strong className="text-white">{currentNavItem?.label}</strong> feature is restricted to:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {currentNavItem?.allowedRoles.map((r) => (
                  <span
                    key={r}
                    className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs font-semibold text-amber-300"
                  >
                    {ROLE_LABELS[r]?.badge || r}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-400">
                You are currently signed in as <strong className="text-white">{currentUser.name}</strong> with role{' '}
                <span className={`font-bold ${ROLE_LABELS[currentUser.role]?.color || 'text-white'}`}>
                  {ROLE_LABELS[currentUser.role]?.title || currentUser.role}
                </span>.
              </p>
              <div className="pt-4 flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => setActiveView(ROLE_DEFAULT_VIEWS[currentUser.role] || 'dashboard')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-md flex items-center gap-1.5"
                >
                  <span>Go to My Role Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {currentNavItem?.allowedRoles[0] && (
                  <button
                    onClick={() => handleSwitchRole(currentNavItem.allowedRoles[0])}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Switch to {ROLE_LABELS[currentNavItem.allowedRoles[0]]?.title}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Authorized Views */}
          {isAuthorized && (
            <>
              {activeView === 'dashboard' && (
                <OverviewDashboard
                  onNavigate={(view) => setActiveView(view)}
                  onOpenESG={() => setIsESGOpen(true)}
                  currentUser={currentUser}
                />
              )}

              {activeView === 'catalog' && (
                <BuyerDashboard onSelectForAuction={() => setActiveView('auction')} />
              )}

              {activeView === 'seller' && (
                <SellerDashboard
                  onOpenPCBScanner={currentUser.role === 'admin' ? () => setActiveView('pcb') : undefined}
                />
              )}

              {activeView === 'auction' && (
                <AuctionRoom />
              )}

              {activeView === 'factorymesh' && (
                <FactoryMeshSlots />
              )}

              {activeView === 'escrow' && (
                <TrustWeighStepper />
              )}

              {activeView === 'pcb' && (
                <PCBScanner onClose={() => setActiveView(ROLE_DEFAULT_VIEWS[currentUser.role] || 'dashboard')} />
              )}

              {activeView === 'gis' && (
                <CorridorMap />
              )}

              {activeView === 'voice' && (
                <div className="max-w-3xl mx-auto">
                  <VoiceAssistant />
                </div>
              )}
            </>
          )}

        </main>

        {/* Bottom Corridor Footer */}
        <footer className="border-t border-slate-900 bg-slate-950/80 py-5 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
            <div>
              <strong>SYMBIOMESH (सिम्बियो-मेश)</strong> • Indore-Pithampur Industrial Circular Economy
            </div>
            <div className="flex items-center gap-4 text-slate-400">
              <span>Current Role: <strong className={ROLE_LABELS[currentUser.role]?.color}>{ROLE_LABELS[currentUser.role]?.title}</strong></span>
              <span>•</span>
              <span>Yash & Tanisha • TiE Global Summit</span>
            </div>
          </div>
        </footer>

      </div>

      {/* Corridor Circularity ESG Ledger Modal */}
      {isESGOpen && (
        <ESGLedgerModal isOpen={isESGOpen} onClose={() => setIsESGOpen(false)} />
      )}

      {/* Floating Kabaad-AI Vernacular Voice & Chat Assistant Button */}
      <KabaadAIFloatingWidget onOpenFullVoice={() => setActiveView('voice')} />

    </div>
  );
};

export default App;
