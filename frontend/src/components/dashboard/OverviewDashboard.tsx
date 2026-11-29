import React, { useState } from 'react';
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
  ExternalLink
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
  const [selectedTimeframe, setSelectedTimeframe] = useState<'this-month' | 'last-quarter'>('this-month');

  return (
    <div className="space-y-6 animate-fadeIn text-slate-100">
      
      {/* Top Banner / Welcome with Accessible Language */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/40 p-6 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider font-mono">
              Live Factory Network Active
            </span>
            {currentUser && (
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-slate-800 border border-slate-700 ${ROLE_LABELS[currentUser.role]?.color || 'text-white'}`}>
                {ROLE_LABELS[currentUser.role]?.badge || currentUser.role}
              </span>
            )}
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {currentUser?.role === 'seller'
              ? t('dash.sellerTitle', 'Factory Scrap Selling Hub')
              : currentUser?.role === 'buyer'
              ? t('dash.buyerTitle', 'Recycled Raw Material Buying Hub')
              : currentUser?.role === 'technician'
              ? t('dash.techTitle', 'Circuit Board & Chip Repair Lab')
              : t('dash.adminTitle', 'Indore-Pithampur Industrial Recycling Hub')}
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            {currentUser?.role === 'seller'
              ? 'List factory scrap metal, sand & fabrics, see live buyer bids, and get govt environmental certificates.'
              : currentUser?.role === 'buyer'
              ? 'Buy clean recycled aluminum, sand & fabric at 40-60% lower cost with safe weight-scale payment protection.'
              : currentUser?.role === 'technician'
              ? 'Scan circuit boards with camera, spot reusable chips, and sell them directly to repair shops in Indore.'
              : 'Connecting 10 manufacturing factories across Indore-Pithampur to turn scrap into cash and stop pollution.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl text-xs text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
            <select
              value={selectedTimeframe}
              onChange={(e) => setSelectedTimeframe(e.target.value as any)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="this-month" className="bg-slate-900">This Month (Nov 2026)</option>
              <option value="last-quarter" className="bg-slate-900">Last Quarter</option>
            </select>
          </div>

          <button
            onClick={onOpenESG}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-950/50 transition transform active:scale-95"
          >
            <span>🌱</span> {t('dash.greenImpact', 'Green Impact')}
          </button>
        </div>
      </div>

      {/* 4 Key Metric Cards (Accessible terminology with Multilingual Support) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Waste Diverted */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-emerald-500/40 transition">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {t('dash.kpi.diverted', 'Scrap Diverted from Dumps')}
            </span>
            <span className="flex items-center text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +14.2%
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">38,200</span>
            <span className="text-xs text-slate-400 font-medium">kg / month</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Equivalent to <strong>458.4 MT</strong> recycled per year across 10 plants
          </p>
        </div>

        {/* Card 2: Money Saved / Profit */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-emerald-500/40 transition">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {t('dash.kpi.profit', 'Extra Factory Profit Earned')}
            </span>
            <span className="flex items-center text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +18.5%
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-400">₹8.96</span>
            <span className="text-xs text-slate-400 font-medium">Lakhs / mo</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Saved on dumping fees + scrap sales revenue
          </p>
        </div>

        {/* Card 3: Carbon Offset */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-emerald-500/40 transition">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {t('dash.kpi.air', 'Clean Air Saved (No Burning)')}
            </span>
            <span className="flex items-center text-[10px] text-teal-400 font-bold bg-teal-500/10 px-2 py-0.5 rounded-full border border-teal-500/20">
              <Sparkles className="w-3 h-3 mr-0.5" /> High Impact
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-teal-300">119.5</span>
            <span className="text-xs text-slate-400 font-medium">Metric Tons</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Avoided toxic burning and virgin metal smelting
          </p>
        </div>

        {/* Card 4: Safe Deals Completed */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm hover:border-emerald-500/40 transition">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Govt & Quality Compliant
            </span>
            <span className="flex items-center text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <CheckCircle2 className="w-3 h-3 mr-0.5" /> CPCB Verified
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">98.5%</span>
            <span className="text-xs text-slate-400 font-medium">Success Rate</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            10/10 certified plants with tamper-proof certificates
          </p>
        </div>
      </div>

      {/* Row 2: Charts Inspired by Reneonix (Material Flow + Carbon Offset Card) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Material Flow Overview Chart (Reneonix reference) */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-800/80">
            <div>
              <h3 className="text-base font-bold text-white">Material Flow Overview</h3>
              <p className="text-xs text-slate-400">Weekly breakdown of recycled materials diverted from landfills</p>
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

        {/* Right: Deep Forest Green Carbon Offset Card (Matching Reneonix top right) */}
        <div className="lg:col-span-4 bg-gradient-to-br from-emerald-900 via-teal-950 to-slate-950 border border-emerald-600/40 rounded-2xl p-6 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          <div>
            <div className="flex justify-between items-start">
              <span className="text-xs uppercase font-bold text-emerald-300 tracking-wider">
                Carbon Offset Overview
              </span>
              <button 
                onClick={onOpenESG}
                className="text-xs text-emerald-300 hover:text-white underline font-medium"
              >
                View Details
              </button>
            </div>

            <div className="mt-6">
              <span className="text-xs text-emerald-200/80 font-medium block">Total Clean Air Savings</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xs text-emerald-300 font-mono font-bold">tCO₂e</span>
                <span className="text-4xl font-black text-white tracking-tight">119.5</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-700/40 p-2.5 rounded-xl">
              <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Diverted from 10 certified industrial facilities this month.</span>
            </div>

            <p className="text-xs text-slate-300 mt-4 leading-relaxed">
              By reusing aluminum, fabrics, and microchips locally instead of dumping them or burning for copper, Indore's industrial corridor prevented <strong>119.5 metric tons</strong> of greenhouse gas emissions.
            </p>
          </div>

          <div className="pt-6 border-t border-emerald-800/40 mt-4">
            <button
              onClick={() => onNavigate('gis')}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition flex items-center justify-center gap-2"
            >
              <span>Explore Corridor Plants on Map</span>
              <ExternalLink className="w-3.5 h-3.5" />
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
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
            100% Traceable
          </span>
        </div>

        {/* 5-Step Visual Path */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
          {/* Step 1 */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
              <Factory className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white">1. Factory Source</span>
            <span className="text-[11px] text-slate-400 mt-0.5">10 Partner Plants</span>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center mb-2">
              <Scale className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white">2. Weighbridge</span>
            <span className="text-[11px] text-slate-400 mt-0.5">Digital Weight Scan</span>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center mb-2">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white">3. Shared Machines</span>
            <span className="text-[11px] text-slate-400 mt-0.5">Furnace & Shredder</span>
          </div>

          {/* Step 4 */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center mb-2">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white">4. Quality Passed</span>
            <span className="text-[11px] text-slate-400 mt-0.5">92% Average Purity</span>
          </div>

          {/* Step 5 */}
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-center flex flex-col items-center col-span-2 sm:col-span-1">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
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
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-base font-bold text-white">Recent Material Batches & Deals</h3>
              <p className="text-xs text-slate-400">Live feed of verified waste trades happening right now</p>
            </div>
            <button
              onClick={() => onNavigate('auction')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
            >
              View All Live &rarr;
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Batch ID</th>
                  <th className="py-2.5 px-3">Material</th>
                  <th className="py-2.5 px-3">From Plant</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Purity</th>
                  <th className="py-2.5 px-3 text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                <tr className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-mono font-medium text-emerald-400">LOT-PTH-402</td>
                  <td className="py-3 px-3 font-medium text-white">Aluminum Swarf (Grade 6061)</td>
                  <td className="py-3 px-3 text-slate-400">Malwa Auto Castings</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded font-semibold text-[10px] border border-emerald-500/30">
                      Weighbridge Checked
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-emerald-400">96.5%</td>
                  <td className="py-3 px-3 text-right font-bold text-white">₹3,01,500</td>
                </tr>

                <tr className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-mono font-medium text-emerald-400">LOT-PTH-215</td>
                  <td className="py-3 px-3 font-medium text-white">Cotton Fabric Offcuts</td>
                  <td className="py-3 px-3 text-slate-400">Pratibha Syntex Ltd</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded font-semibold text-[10px] border border-blue-500/30">
                      Dispatched
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-emerald-400">92.0%</td>
                  <td className="py-3 px-3 text-right font-bold text-white">₹87,400</td>
                </tr>

                <tr className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-mono font-medium text-emerald-400">LOT-PCB-881</td>
                  <td className="py-3 px-3 font-medium text-white">Telecom Circuit Microchips</td>
                  <td className="py-3 px-3 text-slate-400">OptiComm Systems</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded font-semibold text-[10px] border border-purple-500/30">
                      Salvaged (Not Burned)
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-emerald-400">94.8%</td>
                  <td className="py-3 px-3 text-right font-bold text-emerald-400">₹3,600</td>
                </tr>

                <tr className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-mono font-medium text-emerald-400">LOT-PTH-109</td>
                  <td className="py-3 px-3 font-medium text-white">Foundry Silica Sand</td>
                  <td className="py-3 px-3 text-slate-400">Force Motors Foundry</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded font-semibold text-[10px] border border-amber-500/30">
                      Bidding Live
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-emerald-400">89.2%</td>
                  <td className="py-3 px-3 text-right font-bold text-white">₹35,000</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Quality Score Donut (Matching Reneonix "Quality Score") */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <h3 className="text-base font-bold text-white">Average Material Purity</h3>
              <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">Last 7 Days</span>
            </div>

            {/* Circular Gauge */}
            <div className="py-6 flex flex-col items-center justify-center">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  {/* Background track */}
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#1e293b"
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
                  <span className="text-3xl font-black text-white">92%</span>
                  <span className="text-[10px] text-emerald-400 font-semibold">High Grade</span>
                </div>
              </div>
              <span className="text-xs text-slate-400 mt-2">↑ 6.0% cleaner than industry average</span>
            </div>

            {/* Breakdown bars */}
            <div className="space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Low Contamination</span>
                  <span className="font-bold text-slate-200">92%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '92%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Sorting Accuracy</span>
                  <span className="font-bold text-slate-200">93%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 rounded-full" style={{ width: '93%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Low Moisture Level</span>
                  <span className="font-bold text-slate-200">91%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: '91%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Pure Usable Metal/Fiber</span>
                  <span className="font-bold text-slate-200">90%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: '90%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 mt-4 text-center">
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
            className="p-4 bg-slate-900 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500/40 rounded-xl text-left transition group"
          >
            <span className="text-xl">📦</span>
            <div className="text-xs font-bold text-white mt-2 group-hover:text-emerald-400 transition">Buy Materials</div>
            <div className="text-[11px] text-slate-400">Aluminum, plastic & fabric</div>
          </button>
        )}

        {(!currentUser || currentUser.role === 'seller' || currentUser.role === 'admin') && (
          <button
            onClick={() => onNavigate('seller')}
            className="p-4 bg-slate-900 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500/40 rounded-xl text-left transition group"
          >
            <span className="text-xl">🏭</span>
            <div className="text-xs font-bold text-white mt-2 group-hover:text-emerald-400 transition">Sell Factory Scrap</div>
            <div className="text-[11px] text-slate-400">List scrap & get certificates</div>
          </button>
        )}

        {(!currentUser || currentUser.role === 'seller' || currentUser.role === 'buyer' || currentUser.role === 'admin') && (
          <button
            onClick={() => onNavigate('auction')}
            className="p-4 bg-slate-900 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500/40 rounded-xl text-left transition group"
          >
            <span className="text-xl">⚡</span>
            <div className="text-xs font-bold text-white mt-2 group-hover:text-amber-400 transition">Live Scrap Bidding</div>
            <div className="text-[11px] text-slate-400">Real-time auction room</div>
          </button>
        )}

        {(!currentUser || currentUser.role === 'seller' || currentUser.role === 'buyer' || currentUser.role === 'admin') && (
          <button
            onClick={() => onNavigate('escrow')}
            className="p-4 bg-slate-900 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500/40 rounded-xl text-left transition group"
          >
            <span className="text-xl">⚖️</span>
            <div className="text-xs font-bold text-white mt-2 group-hover:text-emerald-400 transition">Safe Pay Weighbridge</div>
            <div className="text-[11px] text-slate-400">Digital escrow settlement</div>
          </button>
        )}

        {(!currentUser || currentUser.role === 'technician') && (
          <button
            onClick={() => onNavigate('pcb')}
            className="p-4 bg-slate-900 hover:bg-indigo-950/40 border border-slate-800 hover:border-indigo-500/40 rounded-xl text-left transition group"
          >
            <span className="text-xl">🔬</span>
            <div className="text-xs font-bold text-white mt-2 group-hover:text-indigo-400 transition">Circuit Scanner</div>
            <div className="text-[11px] text-slate-400">Detect chips & claim bounties</div>
          </button>
        )}

        {(!currentUser || currentUser.role === 'technician' || currentUser.role === 'admin') && (
          <button
            onClick={() => onNavigate('gis')}
            className="p-4 bg-slate-900 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500/40 rounded-xl text-left transition group"
          >
            <span className="text-xl">🗺️</span>
            <div className="text-xs font-bold text-white mt-2 group-hover:text-emerald-400 transition">Corridor Route Map</div>
            <div className="text-[11px] text-slate-400">Transport & freight savings</div>
          </button>
        )}

        {(!currentUser || currentUser.role === 'technician' || currentUser.role === 'seller' || currentUser.role === 'buyer') && (
          <button
            onClick={() => onNavigate('voice')}
            className="p-4 bg-slate-900 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500/40 rounded-xl text-left transition group"
          >
            <span className="text-xl">🎙️</span>
            <div className="text-xs font-bold text-white mt-2 group-hover:text-emerald-400 transition">Voice & WhatsApp</div>
            <div className="text-[11px] text-slate-400">बोलकर या चैट से भाव जानें</div>
          </button>
        )}
      </div>

    </div>
  );
};

export default OverviewDashboard;
