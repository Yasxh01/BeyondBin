import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Factory, 
  Flame, 
  Cpu, 
  Scale, 
  MapPin, 
  Mic, 
  Leaf, 
  LogOut, 
  Wrench,
  Sparkles,
  X,
  UserCheck
} from 'lucide-react';
import { UserProfile, UserRole } from '../auth/LoginPage';
import { useLanguage } from '../../context/LanguageContext';

export interface NavItem {
  id: string;
  label: string;
  hindiLabel?: string;
  icon: React.ElementType;
  badge?: string;
  allowedRoles: UserRole[];
}

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  currentUser: UserProfile;
  onLogout: () => void;
  onOpenESG: () => void;
  isOpenMobile: boolean;
  setIsOpenMobile: (open: boolean) => void;
  onSwitchRole: (role: UserRole) => void;
}

export const NAV_ITEMS: NavItem[] = [
  { 
    id: 'dashboard', 
    label: 'Overview Dashboard', 
    icon: LayoutDashboard,
    allowedRoles: ['seller', 'buyer', 'technician', 'admin']
  },
  { 
    id: 'catalog', 
    label: 'Buy Recycled Materials', 
    icon: ShoppingBag, 
    badge: '5 Types',
    allowedRoles: ['buyer', 'admin'] // Only Buyers and Admin see procurement catalog
  },
  { 
    id: 'seller', 
    label: 'Sell Factory Waste', 
    icon: Factory,
    allowedRoles: ['seller', 'admin'] // Only Sellers and Admin see waste listing desk
  },
  { 
    id: 'auction', 
    label: 'Live Scrap Bidding', 
    icon: Flame, 
    badge: 'Live',
    allowedRoles: ['seller', 'buyer', 'technician', 'admin']
  },
  { 
    id: 'factorymesh', 
    label: 'Rent Idle Machines', 
    icon: Wrench,
    allowedRoles: ['seller', 'buyer', 'admin'] // Foundry/industrial machinery
  },
  { 
    id: 'escrow', 
    label: 'Safe Pay (Weighbridge)', 
    icon: Scale,
    allowedRoles: ['seller', 'buyer', 'admin'] // Factory scrap payments
  },
  { 
    id: 'pcb', 
    label: 'Circuit Board Scanner', 
    icon: Cpu,
    allowedRoles: ['technician', 'admin'] // Dedicated to electronics repairers & Admin
  },
  { 
    id: 'gis', 
    label: 'Factory Map & Routes', 
    icon: MapPin,
    allowedRoles: ['seller', 'buyer', 'technician', 'admin']
  },
  { 
    id: 'voice', 
    label: 'Voice & WhatsApp Help', 
    icon: Mic, 
    hindiLabel: 'बोलकर पूछें',
    allowedRoles: ['seller', 'buyer', 'technician', 'admin']
  },
];

export const ROLE_LABELS: Record<UserRole, { title: string; color: string; badge: string }> = {
  seller: { title: 'Factory Scrap Seller', color: 'text-amber-400', badge: '🏭 Scrap Seller' },
  buyer: { title: 'Recycled Material Buyer', color: 'text-emerald-400', badge: '🛒 Material Buyer' },
  technician: { title: 'Electronics Chip Repairer', color: 'text-indigo-400', badge: '🔬 Chip Repairer' },
  admin: { title: 'Corridor Manager', color: 'text-purple-400', badge: '⚡ System Admin' },
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  currentUser,
  onLogout,
  onOpenESG,
  isOpenMobile,
  setIsOpenMobile,
  onSwitchRole,
}) => {
  const { t } = useLanguage();

  // Role-Based Access Control Filter
  const allowedNavItems = NAV_ITEMS.filter((item) =>
    item.allowedRoles.includes(currentUser.role)
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          onClick={() => setIsOpenMobile(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div>
          <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg shadow-emerald-500/20">
                <Leaf className="w-5 h-5 fill-slate-950" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="text-lg font-black text-white tracking-tight">SYMBIOMESH</h1>
                </div>
                <p className="text-[10px] text-emerald-400 font-medium">सिम्बियो-मेश • Circular Indore</p>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              onClick={() => setIsOpenMobile(false)}
              className="lg:hidden text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Current Active Role Pill */}
          <div className="px-4 py-2.5 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Current Role:</span>
            <span className={`font-bold font-mono ${ROLE_LABELS[currentUser.role]?.color || 'text-white'}`}>
              {ROLE_LABELS[currentUser.role]?.badge || currentUser.role}
            </span>
          </div>

          {/* Navigation Links (Filtered strictly by Role) */}
          <nav className="p-3 space-y-1">
            <div className="flex justify-between items-center px-3 py-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                {currentUser.role === 'seller' ? 'Seller Workspace' : currentUser.role === 'buyer' ? 'Buyer Operations' : currentUser.role === 'technician' ? 'Repair Workspace' : 'System Operations'}
              </span>
              <span className="text-[9px] text-slate-400 font-mono">
                {allowedNavItems.length} modules
              </span>
            </div>

            {allowedNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView(item.id);
                    setIsOpenMobile(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950/50'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span className="truncate">{t(`nav.${item.id}`, item.label)}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : item.badge === 'Live'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Special ESG Ledger Quick Button in Sidebar */}
          <div className="px-3 pt-1">
            <button
              onClick={onOpenESG}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-950 to-teal-950 border border-emerald-600/40 text-emerald-300 hover:border-emerald-400 transition"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">🌱</span>
                <span>{t('nav.esgReport', 'Clean Environment Report')}</span>
              </div>
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          </div>
        </div>

        {/* Bottom Role Switcher & User Profile */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/80 space-y-2">
          
          {/* Quick 1-Click Role Switcher for Hackathon Testing */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-2 text-[10px]">
            <span className="text-slate-400 font-semibold block mb-1.5 flex items-center gap-1">
              <UserCheck className="w-3 h-3 text-emerald-400" /> Switch Role:
            </span>
            <div className="grid grid-cols-2 gap-1 font-medium">
              <button
                type="button"
                onClick={() => onSwitchRole('seller')}
                className={`py-1 px-1.5 rounded transition truncate ${
                  currentUser.role === 'seller' ? 'bg-amber-600 text-white font-bold' : 'bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                🏭 Seller
              </button>
              <button
                type="button"
                onClick={() => onSwitchRole('buyer')}
                className={`py-1 px-1.5 rounded transition truncate ${
                  currentUser.role === 'buyer' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                🛒 Buyer
              </button>
              <button
                type="button"
                onClick={() => onSwitchRole('technician')}
                className={`py-1 px-1.5 rounded transition truncate ${
                  currentUser.role === 'technician' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                🔬 Repairer
              </button>
              <button
                type="button"
                onClick={() => onSwitchRole('admin')}
                className={`py-1 px-1.5 rounded transition truncate ${
                  currentUser.role === 'admin' ? 'bg-purple-600 text-white font-bold' : 'bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                ⚡ Admin
              </button>
            </div>
          </div>

          {/* User Profile Card */}
          <div className="p-2 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center flex-shrink-0 border border-emerald-500/30">
                {currentUser.avatarText}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{currentUser.name}</div>
                <div className="text-[10px] text-slate-400 truncate">{currentUser.company}</div>
              </div>
            </div>

            <button
              onClick={onLogout}
              title={t('nav.logout', 'Sign Out')}
              className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-800 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

      </aside>
    </>
  );
};

export default Sidebar;
