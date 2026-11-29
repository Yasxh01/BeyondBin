import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  Truck, 
  Scale, 
  Factory, 
  Cpu, 
  Calendar, 
  ShieldCheck, 
  Eye, 
  Sparkles,
  ExternalLink,
  Sliders
} from 'lucide-react';
import { UserProfile } from '../auth/LoginPage';
import { ROLE_LABELS } from '../shared/Sidebar';
import { useLanguage } from '../../context/LanguageContext';

interface OverviewDashboardProps {
  onNavigate: (view: string) => void;
  onOpenESG: () => void;
  currentUser?: UserProfile;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({ onNavigate, onOpenESG, currentUser }) => {
  const { t } = useLanguage();
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [simulatedVolumeKg, setSimulatedVolumeKg] = useState<number>(25000);

  // Dynamic KPI calculations based on selected timeframe
  const kpiData = useMemo(() => {
    switch (timeframe) {
      case '7d':
        return {
          diverted: '9,450',
          profit: '2.21',
          co2: '29.5',
          compliance: '99.1%',
          trendD: '+8.4%',
          trendP: '+11.2%'
        };
      case '90d':
        return {
          diverted: '114,600',
          profit: '26.88',
          co2: '358.5',
          compliance: '98.8%',
          trendD: '+19.8%',
          trendP: '+22.4%'
        };
      case '1y':
        return {
          diverted: '458,400',
          profit: '107.52',
          co2: '1,434.0',
          compliance: '98.5%',
          trendD: '+24.6%',
          trendP: '+28.1%'
        };
      case '30d':
      default:
        return {
          diverted: '38,200',
          profit: '8.96',
          co2: '119.5',
          compliance: '98.5%',
          trendD: '+14.2%',
          trendP: '+18.5%'
        };
    }
  }, [timeframe]);

  // Real-time calculation for the Volume Arbitrage Scrubber
  const simMetrics = useMemo(() => {
    const surplusLakhs = ((simulatedVolumeKg * 23.5) / 100000).toFixed(2);
    const co2AvoidedMT = ((simulatedVolumeKg * 3.13) / 1000).toFixed(1);
    const eprCredits = Math.round(simulatedVolumeKg / 100);
    return { surplusLakhs, co2AvoidedMT, eprCredits };
  }, [simulatedVolumeKg]);

  return (
    <div className="space-y-6 animate-fadeIn text-slate-900 dark:text-slate-100">
      
      {/* Top Banner / Welcome with Clean Minimal Palette & Interactive Time Pills */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-mono">
              Live Factory Network Active
            </span>
            {currentUser && (
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 ${ROLE_LABELS[currentUser.role]?.color || 'text-slate-800 dark:text-white'}`}>
                {ROLE_LABELS[currentUser.role]?.badge || currentUser.role}
              </span>
            )}
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {currentUser?.role === 'seller'
              ? t('dash.sellerTitle', 'Factory Scrap Selling Hub')
              : currentUser?.role === 'buyer'
              ? t('dash.buyerTitle', 'Recycled Raw Material Buying Hub')
              : currentUser?.role === 'technician'
              ? t('dash.techTitle', 'Circuit Board & Chip Repair Lab')
              : t('dash.adminTitle', 'Indore-Pithampur Industrial Recycling Hub')}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            {currentUser?.role === 'seller'
              ? 'List factory scrap metal, sand & fabrics, see live buyer bids, and get govt environmental certificates.'
              : currentUser?.role === 'buyer'
              ? 'Buy clean recycled aluminum, sand & fabric at 40-60% lower cost with safe weight-scale payment protection.'
              : currentUser?.role === 'technician'
              ? 'Scan circuit boards with camera, spot reusable chips, and sell them directly to repair shops in Indore.'
              : 'Connecting 10 manufacturing factories across Indore-Pithampur to turn scrap into cash and stop pollution.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center flex-wrap">
          {/* Segmented Timeframe Switcher */}
          <div className="inline-flex rounded-xl p-1 bg-slate-950 border border-slate-800 text-xs font-semibold">
            {(['7d', '30d', '90d', '1y'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 rounded-lg transition-all ${
                  timeframe === tf
                    ? 'bg-emerald-600 text-white font-bold shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                {tf.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            onClick={onOpenESG}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-sm transition transform active:scale-95"
          >
            <span>🌱</span> {t('dash.greenImpact', 'Green Impact')}
          </button>
        </div>
      </div>

      {/* 4 Clean Minimal KPI Cards (Dynamic Values on Time Click) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Waste Diverted */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition card-elevated">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('dash.kpi.diverted', 'Scrap Diverted from Dumps')}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold font-mono">
              <TrendingUp className="w-3 h-3" /> {kpiData.trendD}
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono tracking-tight text-slate-900 dark:text-white">{kpiData.diverted}</span>
            <span className="text-xs font-semibold text-slate-400 font-mono">kg</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            Diverted across 10 corridor plants ({timeframe.toUpperCase()})
          </p>
        </div>

        {/* Card 2: Money Saved / Profit */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition card-elevated">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('dash.kpi.profit', 'Extra Factory Profit Earned')}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold font-mono">
              <TrendingUp className="w-3 h-3" /> {kpiData.trendP}
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono tracking-tight text-emerald-600 dark:text-emerald-400">₹{kpiData.profit}</span>
            <span className="text-xs font-semibold text-slate-400 font-mono">Lakhs</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            Avoided dumping fees + byproduct sales revenue
          </p>
        </div>

        {/* Card 3: Carbon Offset */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition card-elevated">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t('dash.kpi.air', 'Clean Air Saved')}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold font-mono">
              <Sparkles className="w-3 h-3" /> CPCB Target
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono tracking-tight text-slate-900 dark:text-white">{kpiData.co2}</span>
            <span className="text-xs font-semibold text-slate-400 font-mono">Metric Tons</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            Zero burning & virgin smelting emissions
          </p>
        </div>

        {/* Card 4: Safe Deals Completed */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition card-elevated">
          <div className="flex justify-between items-start">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Govt & Quality Compliant
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold font-mono">
              <CheckCircle2 className="w-3 h-3" /> Verified
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono tracking-tight text-slate-900 dark:text-white">{kpiData.compliance}</span>
            <span className="text-xs font-semibold text-slate-400 font-mono">Rate</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            10/10 certified plants with audit trail
          </p>
        </div>
      </div>

      {/* Row 2: Charts Inspired by Reneonix (Material Flow + Carbon Offset Card) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Material Flow Overview Chart (Reneonix reference) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Material Flow Overview</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Weekly breakdown of recycled materials diverted from landfills</p>
            </div>
            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Aluminum Swarf
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-400" /> Fabric Offcuts
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Foundry Sand & Sawdust
              </span>
            </div>
          </div>

          {/* Clean SVG Line Graph with smooth curves and data points (Reneonix style) */}
          <div className="py-6 w-full">
            <svg viewBox="0 0 600 220" className="w-full h-48 overflow-visible">
              {/* Background grid lines */}
              <line x1="40" y1="20" x2="580" y2="20" stroke="#1e293b" strokeDasharray="3 3" />
              <line x1="40" y1="70" x2="580" y2="70" stroke="#1e293b" strokeDasharray="3 3" />
              <line x1="40" y1="120" x2="580" y2="120" stroke="#1e293b" strokeDasharray="3 3" />
              <line x1="40" y1="170" x2="580" y2="170" stroke="#1e293b" strokeDasharray="3 3" />

              {/* Y-Axis Labels */}
              <text x="30" y="24" fill="#64748b" fontSize="10" textAnchor="end">12k kg</text>
              <text x="30" y="74" fill="#64748b" fontSize="10" textAnchor="end">8k kg</text>
              <text x="30" y="124" fill="#64748b" fontSize="10" textAnchor="end">4k kg</text>
              <text x="30" y="174" fill="#64748b" fontSize="10" textAnchor="end">0 kg</text>

              {/* Stream 1: Aluminum Swarf (Green) - Smooth curve */}
              <path
                d="M 60 130 C 180 150, 240 60, 360 40 C 440 25, 520 60, 560 50"
                fill="none"
                stroke="#10b981"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Data points */}
              <circle cx="60" cy="130" r="5" fill="#10b981" className="cursor-pointer" />
              <circle cx="210" cy="110" r="5" fill="#10b981" className="cursor-pointer" />
              <circle cx="360" cy="40" r="6" fill="#10b981" stroke="#047857" strokeWidth="2" className="cursor-pointer" />
              <circle cx="560" cy="50" r="5" fill="#10b981" className="cursor-pointer" />

              {/* Stream 2: Fabric Offcuts (Teal) */}
              <path
                d="M 60 90 C 180 80, 260 115, 360 100 C 440 90, 500 50, 560 40"
                fill="none"
                stroke="#2dd4bf"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="60" cy="90" r="4.5" fill="#2dd4bf" />
              <circle cx="210" cy="95" r="4.5" fill="#2dd4bf" />
              <circle cx="360" cy="100" r="4.5" fill="#2dd4bf" />
              <circle cx="560" cy="40" r="5.5" fill="#2dd4bf" />

              {/* Stream 3: Foundry Sand & Wood (Amber) */}
              <path
                d="M 60 160 C 160 140, 240 145, 360 120 C 450 100, 500 110, 560 95"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.5"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
              <circle cx="60" cy="160" r="4" fill="#f59e0b" />
              <circle cx="210" cy="142" r="4" fill="#f59e0b" />
              <circle cx="360" cy="120" r="4" fill="#f59e0b" />
              <circle cx="560" cy="95" r="4" fill="#f59e0b" />

              {/* X-Axis Labels */}
              <text x="60" y="195" fill="#94a3b8" fontSize="11" textAnchor="middle">Week 1</text>
              <text x="210" y="195" fill="#94a3b8" fontSize="11" textAnchor="middle">Week 2</text>
              <text x="360" y="195" fill="#94a3b8" fontSize="11" textAnchor="middle">Week 3</text>
              <text x="560" y="195" fill="#94a3b8" fontSize="11" textAnchor="middle">Week 4</text>
            </svg>
          </div>

          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>High activity in Pithampur Sector 1 & 2</span>
            <button
              onClick={() => onNavigate('catalog')}
              className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
            >
              Browse Available Materials <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Clean Minimal Carbon Offset & Interactive Volume Scrubber */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Top: Carbon Offset Overview Card (Clean Minimal Bento) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-xs uppercase font-bold text-emerald-600 dark:text-emerald-400 tracking-wider">
                Carbon Offset Overview
              </span>
              <button 
                onClick={onOpenESG}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
              >
                View Details
              </button>
            </div>

            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block">Total Clean Air Savings ({timeframe.toUpperCase()})</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-bold">tCO₂e</span>
                <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{kpiData.co2}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span className="text-[11px] text-slate-500 dark:text-slate-400">10 certified corridor plants diverted waste locally this cycle.</span>
            </div>
          </div>

          {/* Bottom: Interactive Byproduct Arbitrage Scrubber */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Live Arbitrage Simulator
              </span>
              <span className="font-mono text-slate-800 dark:text-slate-200 font-bold text-xs bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 shadow-xs">
                {simulatedVolumeKg.toLocaleString()} kg
              </span>
            </div>

            <input 
              type="range" 
              min="2000" 
              max="100000" 
              step="1000" 
              value={simulatedVolumeKg} 
              onChange={(e) => setSimulatedVolumeKg(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg cursor-pointer accent-emerald-500"
            />

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-center text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block">Net Surplus</span>
                <strong className="text-emerald-500 font-mono text-xs font-bold">₹{simMetrics.surplusLakhs}L</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Smoke Avoided</span>
                <strong className="text-white font-mono text-xs font-bold">{simMetrics.co2AvoidedMT} MT</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">EPR Points</span>
                <strong className="text-white font-mono text-xs font-bold">{simMetrics.eprCredits}</strong>
              </div>
            </div>

            <button
              onClick={() => onNavigate('gis')}
              className="w-full mt-2 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
            >
              <span>Explore Plants on Route Map</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

        </div>

      </div>

      {/* Row 3: 5-Step Traceability (Matching Reneonix "Material Traceability") */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <h3 className="text-base font-bold text-white">How Material Moves Safely (Step-by-Step)</h3>
            <p className="text-xs text-slate-400">Every kilogram is weighed, quality-checked, and paid through verified digital escrow</p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 border border-slate-700 text-slate-200 rounded-md text-xs font-mono font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            100% Traceable
          </span>
        </div>

        {/* 5-Step Visual Path */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
          {/* Step 1 */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-slate-800 text-emerald-400 border border-slate-700 flex items-center justify-center mb-2">
              <Factory className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white">1. Factory Source</span>
            <span className="text-[11px] text-slate-400 mt-0.5">10 Partner Plants</span>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-slate-800 text-slate-300 border border-slate-700 flex items-center justify-center mb-2">
              <Scale className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white">2. Weighbridge</span>
            <span className="text-[11px] text-slate-400 mt-0.5">Digital Weight Scan</span>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-slate-800 text-slate-300 border border-slate-700 flex items-center justify-center mb-2">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white">3. Shared Machines</span>
            <span className="text-[11px] text-slate-400 mt-0.5">Furnace & Shredder</span>
          </div>

          {/* Step 4 */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-slate-800 text-emerald-400 border border-slate-700 flex items-center justify-center mb-2">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white">4. Quality Passed</span>
            <span className="text-[11px] text-slate-400 mt-0.5">92% Average Purity</span>
          </div>

          {/* Step 5 */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center flex flex-col items-center col-span-2 sm:col-span-1">
            <div className="w-10 h-10 rounded-full bg-slate-800 text-emerald-400 border border-slate-700 flex items-center justify-center mb-2">
              <Truck className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white">5. Safe Payment</span>
            <span className="text-[11px] text-slate-400 mt-0.5">Instant Bank Transfer</span>
          </div>
        </div>
      </div>

      {/* Row 4: Recent Batches Table + Quality Score Donut (Matching Reneonix) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Recent Batches & Deals Table */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs card-elevated">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Material Batches & Deals</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Live feed of verified waste trades happening right now</p>
            </div>
            <button
              onClick={() => onNavigate('auction')}
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-semibold flex items-center gap-1"
            >
              <span>View All Live</span>
              <span className="font-mono">&rarr;</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Batch ID</th>
                  <th className="py-2.5 px-3">Material</th>
                  <th className="py-2.5 px-3">From Plant</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Purity</th>
                  <th className="py-2.5 px-3 text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-mono font-medium text-emerald-600 dark:text-emerald-400">LOT-PTH-402</td>
                  <td className="py-3 px-3 font-medium text-slate-900 dark:text-white">Aluminum Swarf (Grade 6061)</td>
                  <td className="py-3 px-3 text-slate-500 dark:text-slate-400">Malwa Auto Castings</td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-md text-[11px] font-semibold tracking-tight shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Weighbridge Checked
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-emerald-600 dark:text-emerald-400">96.5%</td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900 dark:text-white font-mono">₹3,01,500</td>
                </tr>

                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-mono font-medium text-emerald-600 dark:text-emerald-400">LOT-PTH-215</td>
                  <td className="py-3 px-3 font-medium text-slate-900 dark:text-white">Cotton Fabric Offcuts</td>
                  <td className="py-3 px-3 text-slate-500 dark:text-slate-400">Pratibha Syntex Ltd</td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-md text-[11px] font-semibold tracking-tight shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500" />
                      Dispatched
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-emerald-600 dark:text-emerald-400">92.0%</td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900 dark:text-white font-mono">₹87,400</td>
                </tr>

                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-mono font-medium text-emerald-600 dark:text-emerald-400">LOT-PCB-881</td>
                  <td className="py-3 px-3 font-medium text-slate-900 dark:text-white">Telecom Circuit Microchips</td>
                  <td className="py-3 px-3 text-slate-500 dark:text-slate-400">OptiComm Systems</td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-md text-[11px] font-semibold tracking-tight shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Salvaged (Not Burned)
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-emerald-600 dark:text-emerald-400">94.8%</td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400 font-mono">₹3,600</td>
                </tr>

                <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-mono font-medium text-emerald-600 dark:text-emerald-400">LOT-PTH-109</td>
                  <td className="py-3 px-3 font-medium text-slate-900 dark:text-white">Foundry Silica Sand</td>
                  <td className="py-3 px-3 text-slate-500 dark:text-slate-400">Force Motors Foundry</td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-md text-[11px] font-semibold tracking-tight shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Bidding Live
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-emerald-600 dark:text-emerald-400">89.2%</td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900 dark:text-white font-mono">₹35,000</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Quality Score Donut (Matching Reneonix "Quality Score") */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between card-elevated">
          <div>
            <div className="flex justify-between items-start">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Average Material Purity</h3>
              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded font-mono">Last 7 Days</span>
            </div>

            {/* Circular Gauge */}
            <div className="py-6 flex flex-col items-center justify-center">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  {/* Background track */}
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeWidth="3.5"
                  />
                  {/* 92% Arc */}
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3.5"
                    strokeDasharray="92, 100"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-black text-slate-900 dark:text-white font-mono">92%</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">High Grade</span>
                </div>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 mt-2">↑ 6.0% cleaner than industry average</span>
            </div>

            {/* Breakdown bars */}
            <div className="space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-500 dark:text-slate-400">Low Contamination</span>
                  <span className="font-bold text-slate-900 dark:text-slate-200 font-mono">92%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '92%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-500 dark:text-slate-400">Sorting Accuracy</span>
                  <span className="font-bold text-slate-900 dark:text-slate-200 font-mono">93%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-600 rounded-full" style={{ width: '93%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-500 dark:text-slate-400">Low Moisture Level</span>
                  <span className="font-bold text-slate-900 dark:text-slate-200 font-mono">91%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '91%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-500 dark:text-slate-400">Pure Usable Metal/Fiber</span>
                  <span className="font-bold text-slate-900 dark:text-slate-200 font-mono">90%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: '90%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 text-center">
            {(!currentUser || currentUser.role === 'technician' || currentUser.role === 'admin') ? (
              <button
                onClick={() => onNavigate('pcb')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center justify-center gap-1 mx-auto"
              >
                <span>🔬 Scan Discarded Circuit Board</span>
                <span className="font-mono">&rarr;</span>
              </button>
            ) : currentUser.role === 'seller' ? (
              <button
                onClick={() => onNavigate('seller')}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center justify-center gap-1 mx-auto"
              >
                <span>🏭 List New Scrap Batch for Sale</span>
                <span className="font-mono">&rarr;</span>
              </button>
            ) : (
              <button
                onClick={() => onNavigate('catalog')}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center justify-center gap-1 mx-auto"
              >
                <span>🛒 View High-Purity Raw Materials</span>
                <span className="font-mono">&rarr;</span>
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Row 5: Quick Action Shortcuts (Strictly Filtered by Role) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        {(!currentUser || currentUser.role === 'buyer' || currentUser.role === 'admin') && (
          <button
            onClick={() => onNavigate('catalog')}
            className="p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl text-left transition duration-200 shadow-xs group active:scale-98"
          >
            <span className="text-xl">📦</span>
            <div className="text-xs font-bold text-slate-900 dark:text-white mt-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">Buy Materials</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Aluminum, plastic & fabric</div>
          </button>
        )}

        {(!currentUser || currentUser.role === 'seller' || currentUser.role === 'admin') && (
          <button
            onClick={() => onNavigate('seller')}
            className="p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl text-left transition duration-200 shadow-xs group active:scale-98"
          >
            <span className="text-xl">🏭</span>
            <div className="text-xs font-bold text-slate-900 dark:text-white mt-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">Sell Factory Scrap</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">List scrap & get certificates</div>
          </button>
        )}

        {(!currentUser || currentUser.role === 'seller' || currentUser.role === 'buyer' || currentUser.role === 'admin') && (
          <button
            onClick={() => onNavigate('auction')}
            className="p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl text-left transition duration-200 shadow-xs group active:scale-98"
          >
            <span className="text-xl">⚡</span>
            <div className="text-xs font-bold text-slate-900 dark:text-white mt-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">Live Scrap Bidding</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Real-time auction room</div>
          </button>
        )}

        {(!currentUser || currentUser.role === 'seller' || currentUser.role === 'buyer' || currentUser.role === 'admin') && (
          <button
            onClick={() => onNavigate('escrow')}
            className="p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl text-left transition duration-200 shadow-xs group active:scale-98"
          >
            <span className="text-xl">⚖️</span>
            <div className="text-xs font-bold text-slate-900 dark:text-white mt-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">Safe Pay Weighbridge</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Digital escrow settlement</div>
          </button>
        )}

        {(!currentUser || currentUser.role === 'technician') && (
          <button
            onClick={() => onNavigate('pcb')}
            className="p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl text-left transition duration-200 shadow-xs group active:scale-98"
          >
            <span className="text-xl">🔬</span>
            <div className="text-xs font-bold text-slate-900 dark:text-white mt-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">Circuit Scanner</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Detect chips & claim bounties</div>
          </button>
        )}

        {(!currentUser || currentUser.role === 'technician' || currentUser.role === 'admin') && (
          <button
            onClick={() => onNavigate('gis')}
            className="p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl text-left transition duration-200 shadow-xs group active:scale-98"
          >
            <span className="text-xl">🗺️</span>
            <div className="text-xs font-bold text-slate-900 dark:text-white mt-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">Corridor Route Map</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Transport & freight savings</div>
          </button>
        )}

        {(!currentUser || currentUser.role === 'technician' || currentUser.role === 'seller' || currentUser.role === 'buyer') && (
          <button
            onClick={() => onNavigate('voice')}
            className="p-4 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl text-left transition duration-200 shadow-xs group active:scale-98"
          >
            <span className="text-xl">🎙️</span>
            <div className="text-xs font-bold text-slate-900 dark:text-white mt-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">Voice & WhatsApp</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">बोलकर या चैट से भाव जानें</div>
          </button>
        )}
      </div>

    </div>
  );
};

export default OverviewDashboard;
