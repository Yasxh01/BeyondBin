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
  User,
  ChevronDown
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
  onHoverChange?: (hovered: boolean) => void;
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

export const ROLE_LABELS: Record<UserRole, { title: string; color: string; badge: string; iconBg: string }> = {
  seller: { title: 'Factory Scrap Seller', color: 'text-amber-500', badge: '🏭 Scrap Seller', iconBg: 'bg-amber-500' },
  buyer: { title: 'Recycled Material Buyer', color: 'text-emerald-600', badge: '🛒 Material Buyer', iconBg: 'bg-emerald-600' },
  technician: { title: 'Circuit Board Repairer', color: 'text-indigo-500', badge: '🔬 Chip Repairer', iconBg: 'bg-indigo-600' },
  admin: { title: 'Corridor Admin', color: 'text-purple-500', badge: '⚡ System Admin', iconBg: 'bg-purple-600' },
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
  onHoverChange,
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

  const currentRoleMeta = ROLE_LABELS[currentUser.role] || ROLE_LABELS.buyer;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          onClick={() => setIsOpenMobile(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden animate-fadeIn"
        />
      )}

      {/* Butter-Smooth Pop-Out Hoverable Sidebar (ArogyaGrid Native CSS: w-16 collapsed -> w-64 on hover) */}
      <aside
        onMouseEnter={() => onHoverChange?.(true)}
        onMouseLeave={() => onHoverChange?.(false)}
        className={`fixed top-0 bottom-0 left-0 z-50 bg-white dark:bg-[#070b14] border-r border-slate-200/90 dark:border-slate-800 flex flex-col justify-between transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] select-none will-change-[width,box-shadow] group/sidebar ${
          isOpenMobile 
            ? 'w-64 translate-x-0 shadow-2xl' 
            : 'w-16 -translate-x-full lg:translate-x-0 lg:hover:w-64 lg:hover:shadow-2xl'
        }`}
      >
        <div className="flex-1 flex flex-col min-h-0">
          
          {/* Top Brand Header */}
          <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between min-h-[56px]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 shadow-xs shrink-0 mx-auto">
                <Leaf className="w-4 h-4 fill-slate-950 text-slate-950" />
              </div>
              
              {/* Brand Text - Smooth CSS expansion without React re-render */}
              <div className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap overflow-hidden ${
                isOpenMobile
                  ? 'opacity-100 max-w-[170px]'
                  : 'opacity-0 max-w-0 group-hover/sidebar:opacity-100 group-hover/sidebar:max-w-[170px]'
              }`}>
                <h1 className="text-sm font-black text-slate-900 dark:text-white tracking-tight leading-tight truncate">
                  BeyondBin
                </h1>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold tracking-tight truncate">
                  बियॉन्ड-बिन • Circular Indore
                </p>
              </div>
            </div>

            {/* Mobile close button */}
            {isOpenMobile && (
              <button
                onClick={() => setIsOpenMobile(false)}
                className="lg:hidden text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg"
                aria-label="Close sidebar"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Role Switcher Card - ArogyaGrid "YOU'RE VIEWING AS" with Smooth Dropdown Expansion */}
          <div className="p-2 border-b border-slate-100 dark:border-slate-800/80">
            <div className={`rounded-xl border transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden bg-gradient-to-b from-blue-50/90 to-indigo-50/60 dark:from-slate-800/90 dark:to-slate-900/90 border-blue-200/70 dark:border-slate-700 shadow-2xs ${
              isOpenMobile ? 'p-2' : 'p-1.5 group-hover/sidebar:p-2'
            }`}>
              {/* Card Title line */}
              <div className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${
                isOpenMobile
                  ? 'max-h-6 opacity-100 mb-1.5'
                  : 'max-h-0 opacity-0 group-hover/sidebar:max-h-6 group-hover/sidebar:opacity-100 group-hover/sidebar:mb-1.5'
              }`}>
                <p className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between whitespace-nowrap px-0.5">
                  <span>YOU'RE VIEWING AS</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </p>
              </div>

              {/* Avatar + Select Dropdown */}
              <div className="flex items-center gap-1.5">
                <div 
                  title={`Viewing as: ${currentRoleMeta.title}`}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-xs text-white ${currentRoleMeta.iconBg}`}
                >
                  <User className="w-3.5 h-3.5" />
                </div>

                <div className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden relative flex-1 min-w-0 ${
                  isOpenMobile
                    ? 'opacity-100 max-w-[165px] pointer-events-auto'
                    : 'opacity-0 max-w-0 pointer-events-none group-hover/sidebar:opacity-100 group-hover/sidebar:max-w-[165px] group-hover/sidebar:pointer-events-auto'
                }`}>
                  <select
                    value={currentUser.role}
                    onChange={(e) => onSwitchRole(e.target.value as UserRole)}
                    className="w-full appearance-none rounded-lg border border-blue-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 pl-2 pr-6 py-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100 shadow-2xs cursor-pointer focus:outline-none focus:ring-1 focus:ring-emerald-500 transition truncate"
                  >
                    <option value="buyer">Recycled Material Buyer</option>
                    <option value="seller">Factory Scrap Seller</option>
                    <option value="technician">Circuit Board Repairer</option>
                    <option value="admin">Corridor Admin</option>
                  </select>
                  <ChevronDown className="w-3 h-3 text-slate-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Navigation Area */}
          <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1 no-scrollbar">
            
            {/* Section Heading - Smooth CSS fade in */}
            <div className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden px-2 pt-1 pb-1 ${
              isOpenMobile
                ? 'max-h-6 opacity-100'
                : 'max-h-0 opacity-0 group-hover/sidebar:max-h-6 group-hover/sidebar:opacity-100'
            }`}>
              <div className="flex justify-between items-center whitespace-nowrap">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  {getSectionTitle()}
                </span>
                <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">
                  {allowedNavItems.length} modules
                </span>
              </div>
            </div>

            {/* Nav Items List: Sleek icons (w-8 h-8), refined size, smooth text slide-out */}
            <div className="space-y-1">
              {allowedNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                const isVoice = item.id === 'voice';

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveView(item.id);
                      setIsOpenMobile(false);
                    }}
                    title={t(`nav.${item.id}`, item.label)}
                    className={`w-full flex items-center h-10 px-2 rounded-xl transition-all duration-200 cursor-pointer text-left ${
                      isActive
                        ? 'bg-emerald-600 text-white font-bold shadow-xs'
                        : isVoice
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/40'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    {/* Icon Box: exactly 32px (w-8 h-8), delicate w-4 h-4 icon */}
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                      <Icon className={`w-4 h-4 stroke-[1.8] ${
                        isActive 
                          ? 'text-white' 
                          : isVoice 
                            ? 'text-emerald-600 dark:text-emerald-400' 
                            : 'text-slate-500 dark:text-slate-400'
                      }`} />
                    </div>

                    {/* Label and Badge container: smoothly slides out on hover */}
                    <div className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap overflow-hidden flex items-center justify-between ml-2 flex-1 min-w-0 ${
                      isOpenMobile
                        ? 'opacity-100 max-w-[170px]'
                        : 'opacity-0 max-w-0 group-hover/sidebar:opacity-100 group-hover/sidebar:max-w-[170px]'
                    }`}>
                      <span className="text-xs truncate font-medium">
                        {t(`nav.${item.id}`, item.label)}
                      </span>

                      {item.badge && (
                        <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider font-mono shrink-0 ml-1.5 ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}

              {/* Special Clean Environment Report Button */}
              <button
                onClick={onOpenESG}
                title={t('nav.esgReport', 'Clean Environment Report')}
                className="w-full flex items-center h-10 px-2 rounded-xl transition-all duration-200 cursor-pointer text-left bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/40"
              >
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-sm">
                  🌱
                </div>
                <div className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap overflow-hidden flex items-center justify-between ml-2 flex-1 min-w-0 ${
                  isOpenMobile
                    ? 'opacity-100 max-w-[170px]'
                    : 'opacity-0 max-w-0 group-hover/sidebar:opacity-100 group-hover/sidebar:max-w-[170px]'
                }`}>
                  <span className="text-xs font-bold truncate">
                    {t('nav.esgReport', 'Clean Environment Report')}
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 ml-1" />
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom User Profile Card & Sign Out Confirmation Trigger */}
        <div className="p-2 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-950/80">
          <div className="p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2 min-w-0">
              <div 
                title={`${currentUser.name} (${currentUser.company})`}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700"
              >
                {currentUser.avatarText}
              </div>

              <div className={`transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap overflow-hidden min-w-0 ${
                isOpenMobile
                  ? 'opacity-100 max-w-[130px]'
                  : 'opacity-0 max-w-0 group-hover/sidebar:opacity-100 group-hover/sidebar:max-w-[130px]'
              }`}>
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {currentUser.company}
                </div>
              </div>
            </div>

            <button
              onClick={onLogout}
              title={t('nav.logout', 'Sign Out')}
              className={`text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition active:scale-95 shrink-0 ${
                isOpenMobile ? 'block' : 'hidden group-hover/sidebar:block'
              }`}
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </aside>
    </>
  );
};

export default Sidebar;
