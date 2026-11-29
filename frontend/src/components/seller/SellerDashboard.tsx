import React, { useState } from 'react';
import { MaterialPassportResponse } from '../../types';
import MaterialPassportModal from './MaterialPassportModal';
import EPRCertificateModal from './EPRCertificateModal';
import { useLanguage } from '../../context/LanguageContext';
import { CheckCircle2, Factory, FileCheck, Cpu, ArrowUpRight, ShieldCheck, Plus, Mic } from 'lucide-react';

interface SellerDashboardProps {
  onOpenPCBScanner?: () => void;
}

export const SellerDashboard: React.FC<SellerDashboardProps> = ({ onOpenPCBScanner }) => {
  const { t } = useLanguage();
  const [isPassportModalOpen, setIsPassportModalOpen] = useState(false);
  const [isEPROpen, setIsEPROpen] = useState(false);
  const [filterTab, setFilterTab] = useState<'all' | 'matched' | 'certified'>('all');
  
  const [activePassport, setActivePassport] = useState<MaterialPassportResponse | null>({
    id: 'pass-pithampur-8821',
    plantName: 'Malwa Auto Castings Ltd',
    sector: 'Pithampur Sector 1',
    category: 'ALUMINUM_SWARF',
    materialName: 'Grade 6061 Aluminum Swarf',
    monthlyTonnageKg: 4500,
    moisturePercent: 2.1,
    purityPercent: 96.5,
    isHazardous: false,
    currentDisposalCostPerKg: 5.0,
    recommendedApplication: 'Secondary Alloy Ingot Smelting',
    targetBuyerIndustry: 'Secondary Aluminum Foundries',
    compatibleBuyerPlant: 'Indore EcoAlloys Re-Melting (Sanwer Road)',
    potentialMonthlyBenefitRupees: 301500.0,
    createdAt: '2026-11-26T18:30:00Z'
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner / Metrics - Clean Minimal Swiss Layout */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs card-elevated">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md text-[11px] font-semibold tracking-tight shadow-xs mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Factory Scrap Seller Portal
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Malwa Auto Castings Ltd — Scrap Dashboard</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Pithampur Industrial Area • Plant ID: PIT-SEC1-042</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsPassportModalOpen(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs shadow-sm transition flex items-center gap-1.5 active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('seller.listScrap', 'List New Scrap Material')}</span>
            </button>
            <button
              onClick={() => {
                const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                if (!SpeechRecognition) {
                  setIsPassportModalOpen(true);
                  return;
                }
                const rec = new SpeechRecognition();
                rec.lang = 'hi-IN';
                rec.onresult = (ev: any) => {
                  const speech = ev.results[0][0].transcript;
                  setIsPassportModalOpen(true);
                };
                rec.start();
              }}
              title="Dictate scrap details with Kabaad AI Voice"
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold rounded-xl text-xs transition flex items-center gap-1.5 active:scale-95 shadow-2xs"
            >
              <Mic className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>बोलकर लिस्ट करें</span>
            </button>
            <button
              onClick={() => setIsEPROpen(true)}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold rounded-xl text-xs transition flex items-center gap-1.5 active:scale-95"
            >
              <FileCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{t('seller.govtCert', 'Govt Recycling Certificate')}</span>
            </button>
            {onOpenPCBScanner && (
              <button
                onClick={onOpenPCBScanner}
                className="px-4 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-emerald-600 dark:hover:bg-emerald-600 text-white font-semibold rounded-xl text-xs transition flex items-center gap-1.5 active:scale-95"
              >
                <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t('seller.circuitScan', 'Circuit Scanner')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Real-time KPI Cards - Neutral Bento Grid with Single Emerald Accent */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 rounded-xl hover:border-emerald-500/30 transition">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Factory Scrap Recycled</span>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              4,500 <span className="text-sm text-emerald-600 dark:text-emerald-400 font-normal">kg</span>
            </div>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1 font-medium">
              ↑ 100% saved from dumps
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 rounded-xl hover:border-emerald-500/30 transition">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Dumping Fees Saved</span>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              ₹22,500 <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">/mo</span>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
              Saved ₹5.00/kg dumping cost
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 rounded-xl hover:border-emerald-500/30 transition">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Scrap Sales Money Earned</span>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              ₹279,000 <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">/mo</span>
            </div>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 block font-medium">
              Direct buyer agreement active
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 rounded-xl hover:border-emerald-500/30 transition">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Clean Air Saved</span>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              41.4 <span className="text-sm text-emerald-600 dark:text-emerald-400 font-normal">Tons</span>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">
              Govt Green Credits certified
            </span>
          </div>
        </div>
      </div>

      {/* Active Material Passports List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {t('seller.listedBatches', 'Your Listed Scrap Batches for Sale')}
          </h3>
          
          {/* Segmented Filter Pills */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
            <button
              onClick={() => setFilterTab('all')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                filterTab === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All Batches (1)
            </button>
            <button
              onClick={() => setFilterTab('matched')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                filterTab === 'matched'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Matched Buyers (1)
            </button>
            <button
              onClick={() => setFilterTab('certified')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                filterTab === 'certified'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              CPCB Certified
            </button>
          </div>
        </div>
        
        {activePassport && (
          <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-emerald-500/40 transition">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-bold text-slate-900 dark:text-white text-lg">
                    {activePassport.materialName}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-semibold rounded-md border border-slate-200 dark:border-slate-700 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {activePassport.category}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    Batch ID: {activePassport.id}
                  </span>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-2 space-y-1">
                  <p>
                    📍 Matched Buyer Factory:{' '}
                    <strong className="text-slate-900 dark:text-slate-200">
                      {activePassport.compatibleBuyerPlant}
                    </strong>
                  </p>
                  <p>⚙️ Used For: {activePassport.recommendedApplication} ({activePassport.targetBuyerIndustry})</p>
                  <p>📊 Quality: {activePassport.purityPercent}% Clean Purity • {activePassport.moisturePercent}% Moisture • {activePassport.monthlyTonnageKg.toLocaleString()} kg/month</p>
                </div>
              </div>

              <div className="text-left lg:text-right w-full lg:w-auto pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-200 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">Total Monthly Benefit</span>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  ₹{activePassport.potentialMonthlyBenefitRupees.toLocaleString()}
                </div>
                <button
                  onClick={() => setIsEPROpen(true)}
                  className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-medium inline-flex items-center gap-1"
                >
                  <span>Download Govt Certificate</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {isPassportModalOpen && (
        <MaterialPassportModal
          onClose={() => setIsPassportModalOpen(false)}
          onSuccess={(passport) => {
            setActivePassport(passport);
            setIsPassportModalOpen(false);
          }}
        />
      )}

      {isEPROpen && activePassport && (
        <EPRCertificateModal
          passport={activePassport}
          onClose={() => setIsEPROpen(false)}
        />
      )}
    </div>
  );
};

export default SellerDashboard;
