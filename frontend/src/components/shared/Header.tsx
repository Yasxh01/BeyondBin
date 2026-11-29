import React, { useState, useRef, useEffect } from 'react';
import { 
  Menu, 
  Search, 
  Bell, 
  Leaf, 
  UserCheck,
  ChevronDown,
  Globe,
  Sun,
  Moon,
  X,
  LogOut
} from 'lucide-react';
import { UserProfile, UserRole } from '../auth/LoginPage';
import { NAV_ITEMS, ROLE_LABELS } from './Sidebar';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';

interface HeaderProps {
  activeView: string;
  currentUser: UserProfile;
  onOpenESG: () => void;
  onToggleMobileSidebar: () => void;
  onSwitchRole?: (role: UserRole) => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  currentUser,
  onOpenESG,
  onToggleMobileSidebar,
  onSwitchRole,
  onLogout,
}) => {
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);
  const roleMenuRef = useRef<HTMLDivElement>(null);

  // Automatically close notification and role menu whenever user changes view/navigates
  useEffect(() => {
    setShowNotifications(false);
    setShowRoleMenu(false);
  }, [activeView]);

  // Click-outside and Escape key listener to dismiss dropdowns and prevent overlapping
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (notificationRef.current && !notificationRef.current.contains(target)) {
        setShowNotifications(false);
      }
      if (roleMenuRef.current && !roleMenuRef.current.contains(target)) {
        setShowRoleMenu(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowNotifications(false);
        setShowRoleMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Find human-readable title for active view with multilingual support
  const currentItem = NAV_ITEMS.find((item) => item.id === activeView);
  const viewTitle = t(`nav.${activeView}`, currentItem?.label || 'Overview Dashboard');

  // Role-specific alert notifications
  const getRoleAlerts = () => {
    switch (currentUser.role) {
      case 'seller':
        return [
          {
            title: '⚖️ Safe Pay Weighbridge Verified',
            desc: '4,977 kg confirmed for Lot LOT-PTH-402. Escrow release ready.',
            tag: 'Escrow',
          },
          {
            title: '⚡ Auction Bid Received',
            desc: 'Indore EcoAlloys bid ₹19.20/kg on your Aluminum Swarf lot.',
            tag: 'Live Auction',
          },
          {
            title: '📜 Govt EPR Credit Issued',
            desc: 'CPCB 4.5 MT diversion certificate ready for download.',
            tag: 'Compliance',
          },
        ];
      case 'buyer':
        return [
          {
            title: '📦 New Recycled Scrap Listed',
            desc: 'Grade 6061 Aluminum Swarf listed by Malwa Castings (9 km away).',
            tag: 'Procurement',
          },
          {
            title: '⚙️ Machine Slot Reserved',
            desc: '500kg Induction Furnace booked for 2:00 PM at Pithampur Hub.',
            tag: 'Processing',
          },
          {
            title: '💰 Savings Milestone',
            desc: '₹1.45 Lakhs saved this month vs virgin metal spot prices.',
            tag: 'Savings',
          },
        ];
      case 'technician':
        return [
          {
            title: '🔬 Silver Sanctorum Bounty Credited',
            desc: '₹1,850 bounty released for 12 salvaged ESP32 microcontrollers.',
            tag: 'Bounty',
          },
          {
            title: '🚛 E-Waste Dispatch Incoming',
            desc: '25 telecom PCBs arriving from Dewas IT corridor at 4:30 PM.',
            tag: 'Logistics',
          },
          {
            title: '✨ Viability Scan Passed',
            desc: '94.8% ML viability verified on ATMega chip lot.',
            tag: 'ML Vision',
          },
        ];
      case 'admin':
      default:
        return [
          {
            title: '⚡ TiE Corridor Aggregate',
            desc: '38,200 kg scrap recycled; ₹8.96 Lakhs dumping fees saved.',
            tag: 'Corridor',
          },
          {
            title: '📜 CPCB Environmental Audit',
            desc: 'All 10 corridor plants passed tamper-proof SHA-256 verification.',
            tag: 'CPCB Audit',
          },
          {
            title: '⚖️ Weighbridge Node Health',
            desc: 'Both Pithampur Sector 1 & Sector 2 digital scales reporting online.',
            tag: 'IoT System',
          },
        ];
    }
  };

  const roleAlerts = getRoleAlerts();

  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#090d16]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 px-4 sm:px-6 py-2.5 transition-colors">
      <div className="flex items-center justify-between gap-4">
        
        {/* Left: Mobile hamburger & Breadcrumb Context */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition active:scale-95"
            aria-label="Toggle Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <span className="hidden sm:inline hover:text-slate-600 dark:hover:text-slate-300 transition">SymbioMesh</span>
              <span className="hidden sm:inline text-slate-400 dark:text-slate-600">/</span>
              <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold truncate">
                {currentUser.role === 'seller' ? 'Seller Desk' : currentUser.role === 'buyer' ? 'Buyer Procurement' : currentUser.role === 'technician' ? 'Lab Diagnostics' : 'Corridor HQ'}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight truncate">
              {viewTitle}
            </h2>
          </div>
        </div>

        {/* Center: Search Bar with Keyboard Hint (Linear/Vercel Style) */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full group">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('header.search', 'Search byproducts, plants, scrap, or machine slots...')}
              className="w-full bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/90 focus:border-emerald-500 dark:focus:border-emerald-500/80 rounded-xl pl-9 pr-14 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition shadow-inner dark:shadow-none"
            />
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded shadow-xs">
              /
            </kbd>
          </div>
        </div>

        {/* Right: Quick Metrics, Language Switcher, Theme Switcher, Notifications & User Chip */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Quick Green Metric Pill */}
          <button
            onClick={onOpenESG}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold transition shadow-xs active:scale-95"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono">{t('header.saved', '38,200 kg Saved')}</span>
          </button>

          {/* Language Switcher (English <-> Hindi) */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 transition shadow-xs active:scale-95"
            title={language === 'en' ? 'हिन्दी में बदलें (Switch to Hindi)' : 'Switch to English'}
            aria-label="Toggle Language"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="font-bold">{language === 'en' ? 'EN' : 'हिन्दी'}</span>
          </button>

          {/* Dark / Light Mode Switcher */}
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700/80 transition shadow-xs active:scale-95"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400 hover:rotate-45 transition duration-300" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-500 hover:-rotate-12 transition duration-300" />
            )}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => {
                setShowNotifications((prev) => !prev);
                setShowRoleMenu(false);
              }}
              className={`p-2 rounded-xl transition relative border active:scale-95 ${
                showNotifications 
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-750 border-slate-200 dark:border-slate-700/80'
              }`}
              title="Notifications"
              aria-expanded={showNotifications}
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="w-2 h-2 rounded-full bg-emerald-500 absolute top-1.5 right-1.5 ring-2 ring-white dark:ring-slate-900" />
            </button>

            {showNotifications && (
              <div 
                className="absolute right-0 mt-2 w-80 sm:w-88 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-4 text-xs z-50 animate-fadeIn"
                role="dialog"
                aria-label="Live Corridor Alerts"
              >
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-100 dark:border-slate-800 mb-2.5">
                  <div className="flex items-center gap-2">
                    <Bell className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-bold text-slate-900 dark:text-white">Corridor Feed & Alerts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-700 dark:text-slate-200 font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700 font-semibold">
                      {roleAlerts.length} Active
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Close notifications"
                      aria-label="Close notifications"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-slate-600 dark:text-slate-300 max-h-[360px] overflow-y-auto pr-1">
                  {roleAlerts.map((alert, idx) => (
                    <div 
                      key={idx} 
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/80 hover:border-emerald-500/30 transition"
                    >
                      <div className="flex justify-between items-start mb-1 gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white block leading-snug">{alert.title}</span>
                        <span className="text-[9px] bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-emerald-300 px-1.5 py-0.5 rounded font-mono shrink-0">
                          {alert.tag}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block leading-relaxed">{alert.desc}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2.5 mt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Auto-updated via IoT node</span>
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold transition"
                  >
                    Dismiss All
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar Chip with Quick Role Switcher */}
          <div className="relative" ref={roleMenuRef}>
            <button
              onClick={() => {
                setShowRoleMenu(!showRoleMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800 hover:opacity-90 transition active:scale-95"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-slate-950 font-black text-xs flex items-center justify-center shadow-xs">
                {currentUser.avatarText}
              </div>
              <div className="hidden xl:block text-left">
                <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight flex items-center gap-1">
                  <span>{currentUser.name}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate max-w-[120px]">
                  {currentUser.company}
                </div>
              </div>
            </button>

            {/* Role Switcher Dropdown */}
            {showRoleMenu && onSwitchRole && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-3 text-xs z-50 animate-fadeIn">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 mb-2">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                      Active Profile
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white block truncate">{currentUser.name}</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">{currentUser.company}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRoleMenu(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Close"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1.5 flex items-center gap-1">
                  <UserCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> Switch Role:
                </div>

                <div className="space-y-1">
                  {(['seller', 'buyer', 'technician', 'admin'] as UserRole[]).map((r) => {
                    const isCurrent = currentUser.role === r;
                    return (
                      <button
                        key={r}
                        onClick={() => {
                          onSwitchRole(r);
                          setShowRoleMenu(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center justify-between active:scale-98 ${
                          isCurrent
                            ? 'bg-emerald-600 text-white font-bold shadow-xs'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <span>{ROLE_LABELS[r]?.badge || r}</span>
                        {isCurrent && <span className="text-[10px] font-mono">Active</span>}
                      </button>
                    );
                  })}
                </div>

                {onLogout && (
                  <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setShowRoleMenu(false);
                        onLogout();
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition flex items-center gap-2 active:scale-98"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out (लॉग आउट)</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};

export default Header;
