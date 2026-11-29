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
  X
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
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  currentUser,
  onOpenESG,
  onToggleMobileSidebar,
  onSwitchRole,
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
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 py-3.5">
      <div className="flex items-center justify-between gap-4">
        
        {/* Left: Mobile hamburger & Active View Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              {viewTitle}
            </h2>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              {currentUser.company} • {currentUser.location}
            </p>
          </div>
        </div>

        {/* Center: Search Bar (Inspired by Reneonix) */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('header.search', 'Search materials, factories, scrap, or machine slots...')}
              className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none transition"
            />
          </div>
        </div>

        {/* Right: Quick Metrics, Language Switcher, Theme Switcher, Notifications & User Chip */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Language Switcher (English <-> Hindi) */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-200 transition shadow-sm active:scale-95"
            title={language === 'en' ? 'हिन्दी में बदलें (Switch to Hindi)' : 'Switch to English'}
            aria-label="Toggle Language"
          >
            <Globe className="w-3.5 h-3.5 text-teal-400" />
            <span className="font-bold">{language === 'en' ? 'EN' : 'हिन्दी'}</span>
            <span className="text-[10px] text-slate-400 font-normal hidden sm:inline">
              {language === 'en' ? 'हिन्दी' : 'EN'}
            </span>
          </button>

          {/* Dark / Light Mode Switcher */}
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700/80 transition shadow-sm active:scale-95"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition duration-300" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-400 hover:-rotate-12 transition duration-300" />
            )}
          </button>

          {/* Quick Green Metric Pill */}
          <button
            onClick={onOpenESG}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-600/40 text-emerald-300 rounded-xl text-xs font-semibold transition"
          >
            <Leaf className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('header.saved', '38,200 kg Saved')}</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => {
                setShowNotifications((prev) => !prev);
                setShowRoleMenu(false);
              }}
              className={`p-2 rounded-xl transition relative ${
                showNotifications 
                  ? 'bg-slate-800 text-white' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Notifications"
              aria-expanded={showNotifications}
            >
              <Bell className="w-4 h-4" />
              <span className="w-2 h-2 rounded-full bg-emerald-400 absolute top-1.5 right-1.5 animate-pulse" />
            </button>

            {showNotifications && (
              <div 
                className="absolute right-0 mt-2 w-80 sm:w-88 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 text-xs z-50 animate-fadeIn"
                role="dialog"
                aria-label="Live Corridor Alerts"
              >
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-800 mb-2.5">
                  <div className="flex items-center gap-2">
                    <Bell className="w-3.5 h-3.5 text-teal-400" />
                    <span className="font-bold text-white">Live Corridor Alerts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 font-semibold">
                      {roleAlerts.length} New
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                      title="Close notifications"
                      aria-label="Close notifications"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-slate-300 max-h-[360px] overflow-y-auto pr-1">
                  {roleAlerts.map((alert, idx) => (
                    <div 
                      key={idx} 
                      className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 hover:border-emerald-500/30 hover:bg-slate-900/60 transition"
                    >
                      <div className="flex justify-between items-start mb-1 gap-2">
                        <span className="font-semibold text-white block leading-snug">{alert.title}</span>
                        <span className="text-[9px] bg-slate-800 text-emerald-300 px-1.5 py-0.5 rounded font-mono shrink-0">
                          {alert.tag}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 block leading-relaxed">{alert.desc}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2.5 mt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Auto-updated via IoT node</span>
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    className="text-teal-400 hover:text-teal-300 font-semibold transition"
                  >
                    Dismiss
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
              className="flex items-center gap-2 pl-2 border-l border-slate-800 hover:opacity-90 transition"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-slate-950 font-black text-xs flex items-center justify-center shadow-md">
                {currentUser.avatarText}
              </div>
              <div className="hidden xl:block text-left">
                <div className="text-xs font-bold text-white leading-tight flex items-center gap-1">
                  <span>{currentUser.name}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </div>
                <div className={`text-[10px] font-semibold ${ROLE_LABELS[currentUser.role]?.color || 'text-emerald-400'}`}>
                  {ROLE_LABELS[currentUser.role]?.badge || currentUser.role}
                </div>
              </div>
            </button>

            {/* Role Switcher Dropdown */}
            {showRoleMenu && onSwitchRole && (
              <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-3 text-xs z-50 animate-fadeIn">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                      Active Profile
                    </span>
                    <span className="font-bold text-white block truncate">{currentUser.name}</span>
                    <span className="text-[11px] text-slate-400 block truncate">{currentUser.company}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRoleMenu(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                    title="Close"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1.5 flex items-center gap-1">
                  <UserCheck className="w-3 h-3 text-emerald-400" /> Switch Role:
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
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center justify-between ${
                          isCurrent
                            ? 'bg-emerald-600 text-white font-bold'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <span>{ROLE_LABELS[r]?.badge || r}</span>
                        {isCurrent && <span className="text-[10px]">Active</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};

export default Header;
