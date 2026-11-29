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
    badge: '5 TYPES',
    allowedRoles: ['buyer', 'admin']
  },
  { 
    id: 'seller', 
    label: 'Sell Factory Waste', 
    icon: Factory,
    badge: 'NEW',
    allowedRoles: ['seller', 'admin']
  },
  { 
    id: 'auction', 
    label: 'Live Scrap Auctions', 
    icon: Flame, 
    badge: 'LIVE',
    allowedRoles: ['seller', 'buyer', 'technician', 'admin']
  },
  { 
    id: 'factorymesh', 
    label: 'Rent Machines by Hour', 
    icon: Wrench,
    allowedRoles: ['seller', 'buyer', 'admin']
  },
  { 
    id: 'escrow', 
    label: 'Safe Pay Weight Scale', 
    icon: Scale,
    allowedRoles: ['seller', 'buyer', 'admin']
  },
  { 
    id: 'pcb', 
    label: 'Circuit Board Scanner', 
    icon: Cpu,
    badge: 'AI',
    allowedRoles: ['technician', 'admin']
  },
  { 
    id: 'gis', 
    label: 'Truck Route Calculator', 
    icon: MapPin,
    allowedRoles: ['seller', 'buyer', 'technician', 'admin']
  },
  { 
    id: 'voice', 
    label: 'Kabaad AI Voice Assistant', 
    icon: Mic, 
    hindiLabel: 'बोलकर पूछें',
    allowedRoles: ['seller', 'buyer', 'technician', 'admin']
  },
];

export const ROLE_LABELS: Record<UserRole, { title: string; color: string; badge: string }> = {
  seller: { title: 'Factory Scrap Seller', color: 'text-amber-500', badge: '🏭 Scrap Seller' },
  buyer: { title: 'Recycled Material Buyer', color: 'text-emerald-600', badge: '🛒 Material Buyer' },
  technician: { title: 'Electronics Chip Repairer', color: 'text-indigo-500', badge: '🔬 Chip Repairer' },
  admin: { title: 'Corridor Manager', color: 'text-purple-500', badge: '⚡ System Admin' },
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

  const getSectionTitle = () => {
    switch (currentUser.role) {
      case 'buyer':
        return 'BUYER OPERATIONS';
      case 'seller':
        return 'SELLER OPERATIONS';
      case 'technician':
        return 'REPAIR OPERATIONS';
      default:
        return 'SYSTEM OPERATIONS';
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          onClick={() => setIsOpenMobile(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden animate-fadeIn"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white dark:bg-[#070b14] border-r border-slate-200/90 dark:border-slate-800 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex-1 flex flex-col min-h-0">
          {/* Top Brand Header */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-slate-950 shadow-xs flex-shrink-0">
                <Leaf className="w-5 h-5 fill-slate-950 text-slate-950" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                  SYMBIOMESH
                </h1>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold tracking-tight">
                  सिम्बियो-मेश • Circular Indore
                </p>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              onClick={() => setIsOpenMobile(false)}
              className="lg:hidden text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Current Active Role Pill */}
          <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Current Role:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              {ROLE_LABELS[currentUser.role]?.badge || currentUser.role}
            </span>
          </div>

          {/* Scrollable Navigation Area */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2 no-scrollbar">
            {/* Section Heading */}
            <div className="flex justify-between items-center px-1 pt-1 pb-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                {getSectionTitle()}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                {allowedNavItems.length} modules
              </span>
            </div>

            {/* Nav Items List */}
            <div className="space-y-1.5">
              {allowedNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                const isVoice = item.id === 'voice';

                // Special high-visibility styling for Voice Assistant
                if (isVoice) {
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveView(item.id);
                        setIsOpenMobile(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition active:scale-98"
                    >
                      <Mic className="w-4.5 h-4.5 text-white flex-shrink-0" />
                      <span className="truncate">{t(`nav.${item.id}`, item.label)}</span>
                    </button>
                  );
                }

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveView(item.id);
                      setIsOpenMobile(false);
                    }}
                    className={`w-full relative flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-150 active:scale-98 border ${
                      isActive
                        ? 'bg-emerald-600 text-white font-bold border-transparent shadow-xs'
                        : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon className={`w-4.5 h-4.5 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                      <span className="truncate">{t(`nav.${item.id}`, item.label)}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider font-mono border ${
                          isActive
                            ? 'bg-white/20 text-white border-transparent'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Special Clean Environment Report Button in Nav List */}
              <button
                onClick={onOpenESG}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-200/90 dark:border-emerald-800/80 font-bold text-xs hover:bg-emerald-100/80 dark:hover:bg-emerald-900/40 transition active:scale-98 shadow-xs"
              >
                <div className="flex items-center gap-2 truncate">
                  <span className="text-sm">🌱</span>
                  <span className="truncate">{t('nav.esgReport', 'Clean Environment Report')}</span>
                </div>
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Role Switcher & User Profile */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-950/80 space-y-2.5">
          {/* Quick 1-Click Role Switcher */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 px-1">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Switch Role:
            </span>
            <div className="grid grid-cols-2 gap-1.5 font-medium">
              {(['seller', 'buyer', 'technician', 'admin'] as UserRole[]).map((r) => {
                const isSelected = currentUser.role === r;
                const labels: Record<UserRole, string> = {
                  seller: '🏭 Seller',
                  buyer: '🛒 Buyer',
                  technician: '🔬 Repairer',
                  admin: '⚡ Admin'
                };
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onSwitchRole(r)}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 border ${
                      isSelected 
                        ? 'bg-emerald-600 text-white font-bold border-emerald-600 shadow-xs' 
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 shadow-2xs'
                    }`}
                  >
                    {labels[r]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* User Profile Card with Logout Confirmation Trigger */}
          <div className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center flex-shrink-0 border border-slate-200 dark:border-slate-700">
                {currentUser.avatarText}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {currentUser.company}
                </div>
              </div>
            </div>

            <button
              onClick={onLogout}
              title={t('nav.logout', 'Sign Out')}
              className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition active:scale-95 flex-shrink-0"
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
