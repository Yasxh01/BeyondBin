import React, { useState } from 'react';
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
}) => {
  const { t } = useLanguage();
  const [isHovered, setIsHovered] = useState<boolean>(false);

  // Expanded whenever hovered on desktop OR opened on mobile
  const isExpanded = isOpenMobile || isHovered;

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

      {/* Pop-Out Hoverable Sidebar (ArogyaGrid Style: w-20 collapsed rail -> w-64 pop out on hover) */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed top-0 bottom-0 left-0 z-50 bg-white dark:bg-[#070b14] border-r border-slate-200/90 dark:border-slate-800 flex flex-col justify-between transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] select-none will-change-[width,box-shadow] ${
          isOpenMobile 
            ? 'w-64 translate-x-0 shadow-2xl' 
            : isHovered 
              ? 'w-64 shadow-2xl translate-x-0' 
              : 'w-20 -translate-x-full lg:translate-x-0 shadow-xs'
        }`}
      >
        <div className="flex-1 flex flex-col min-h-0">
          
          {/* Top Brand Header */}
          <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between min-h-[64px]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-slate-950 shadow-xs shrink-0 mx-auto">
                <Leaf className="w-5 h-5 fill-slate-950 text-slate-950" />
              </div>
              
              {/* Brand Text - revealed when hovered / expanded */}
              {isExpanded && (
                <div className="min-w-0 transition-all duration-300 animate-fadeIn">
                  <h1 className="text-base font-black text-slate-900 dark:text-white tracking-tight leading-tight truncate">
                    SYMBIOMESH
                  </h1>
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold tracking-tight truncate">
                    सिम्बियो-मेश • Circular Indore
                  </p>
                </div>
              )}
            </div>

            {/* Mobile close button */}
            {isOpenMobile && (
              <button
                onClick={() => setIsOpenMobile(false)}
                className="lg:hidden text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Role Switcher Card - EXACT ArogyaGrid "YOU'RE VIEWING AS" with Dropdown Menu */}
          <div className="p-2 border-b border-slate-100 dark:border-slate-800/80">
            <div className={`rounded-2xl border transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden bg-gradient-to-b from-blue-50/90 to-indigo-50/60 dark:from-slate-800/90 dark:to-slate-900/90 border-blue-200/70 dark:border-slate-700 shadow-2xs ${
              isExpanded ? 'p-2.5' : 'p-1.5'
            }`}>
              {isExpanded ? (
                <div className="space-y-2 animate-fadeIn">
                  {/* Card Title & Online Status Dot */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      YOU'RE VIEWING AS
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  </div>

                  {/* Avatar Icon + Dropdown Select Menu */}
                  <div className="flex items-center gap-2">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs text-white ${currentRoleMeta.iconBg}`}>
                      <User className="w-4 h-4" />
                    </div>

                    <div className="relative flex-1 min-w-0">
                      <select
                        value={currentUser.role}
                        onChange={(e) => onSwitchRole(e.target.value as UserRole)}
                        className="w-full appearance-none rounded-xl border border-blue-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 pl-2.5 pr-6 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 transition truncate"
                      >
                        <option value="buyer">Recycled Material Buyer</option>
                        <option value="seller">Factory Scrap Seller</option>
                        <option value="technician">Circuit Board Repairer</option>
                        <option value="admin">Corridor Admin</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>
              ) : (
                /* Collapsed Icon-Rail Role Indicator */
                <div 
                  title={`Viewing as: ${currentRoleMeta.title} (Hover to switch role)`}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center mx-auto shadow-xs text-white cursor-pointer transition-transform hover:scale-105 ${currentRoleMeta.iconBg}`}
                >
                  <User className="w-4.5 h-4.5" />
                </div>
              )}
            </div>
          </div>

          {/* Scrollable Navigation Area */}
          <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1.5 no-scrollbar">
            
            {/* Section Heading - shown when expanded */}
            {isExpanded && (
              <div className="flex justify-between items-center px-2 pt-1 pb-1 animate-fadeIn">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {getSectionTitle()}
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                  {allowedNavItems.length} modules
                </span>
              </div>
            )}

            {/* Nav Items List */}
            <div className="space-y-1">
              {allowedNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                const isVoice = item.id === 'voice';

                // High-visibility styling for Voice Assistant
                if (isVoice) {
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveView(item.id);
                        setIsOpenMobile(false);
                      }}
                      title={t(`nav.${item.id}`, item.label)}
                      className={`w-full flex items-center rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition active:scale-95 ${
                        isExpanded ? 'px-3 py-2.5 gap-2.5 justify-start' : 'p-2.5 justify-center'
                      }`}
                    >
                      <Mic className="w-4.5 h-4.5 text-white shrink-0" />
                      {isExpanded && (
                        <span className="truncate animate-fadeIn">{t(`nav.${item.id}`, item.label)}</span>
                      )}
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
                    title={t(`nav.${item.id}`, item.label)}
                    className={`w-full flex items-center rounded-2xl text-xs font-semibold transition-all duration-150 active:scale-95 border ${
                      isExpanded ? 'px-3 py-2.5 justify-between gap-2.5' : 'p-2.5 justify-center'
                    } ${
                      isActive
                        ? 'bg-emerald-600 text-white font-bold border-transparent shadow-xs'
                        : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                      {isExpanded && (
                        <span className="truncate animate-fadeIn">{t(`nav.${item.id}`, item.label)}</span>
                      )}
                    </div>

                    {isExpanded && item.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider font-mono border shrink-0 animate-fadeIn ${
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

              {/* Special Clean Environment Report Button */}
              <button
                onClick={onOpenESG}
                title={t('nav.esgReport', 'Clean Environment Report')}
                className={`w-full flex items-center rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-200/90 dark:border-emerald-800/80 font-bold text-xs hover:bg-emerald-100/80 dark:hover:bg-emerald-900/40 transition active:scale-95 shadow-xs ${
                  isExpanded ? 'px-3 py-2.5 justify-between gap-2' : 'p-2.5 justify-center'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm shrink-0">🌱</span>
                  {isExpanded && (
                    <span className="truncate animate-fadeIn">{t('nav.esgReport', 'Clean Environment Report')}</span>
                  )}
                </div>
                {isExpanded && (
                  <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom User Profile Card & Sign Out Confirmation Trigger */}
        <div className="p-2.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-950/80">
          {isExpanded ? (
            <div className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between shadow-xs animate-fadeIn">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                  {currentUser.avatarText}
                </div>
                <div className="min-w-0">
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
                className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition active:scale-95 shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* Collapsed Sign Out Button */
            <div className="flex flex-col items-center gap-2">
              <div 
                title={`${currentUser.name} (${currentUser.company})`}
                className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-2xs"
              >
                {currentUser.avatarText}
              </div>
              <button
                onClick={onLogout}
                title={t('nav.logout', 'Sign Out')}
                className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition active:scale-95"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

      </aside>
    </>
  );
};

export default Sidebar;
