import React, { useState, useEffect } from 'react';
import { SymbioMeshAPI } from '../../services/api';
import { CorridorESGLedgerResponse } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface ESGLedgerModalProps {
  isOpen?: boolean;
  onClose: () => void;
}

export const ESGLedgerModal: React.FC<ESGLedgerModalProps> = ({ isOpen = true, onClose }) => {
  const { t } = useLanguage();
  const [ledger, setLedger] = useState<CorridorESGLedgerResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (isOpen) {
      fetchLedger();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const fetchLedger = async () => {
    setLoading(true);
    const data = await SymbioMeshAPI.getESGLedger();
    setLedger(data);
    setLoading(false);
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900 border border-teal-500/40 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden p-6 relative cursor-default"
      >
        <div className="flex justify-between items-start border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400 font-bold text-lg">
              🌱
            </div>
            <div>
              <h3 className="text-lg font-bold text-white uppercase tracking-wide">
                {t('esg.title', 'Clean Environment & Pollution Savings Report')}
              </h3>
              <p className="text-xs text-teal-400 font-mono">
                {t('esg.sub', 'Indore-Pithampur Industrial Corridor • Saving Factory Scrap & Keeping Air Clean')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-2xl font-bold"
          >
            ✕
          </button>
        </div>

        {loading || !ledger ? (
          <div className="py-12 text-center text-xs text-slate-400 font-mono">
            Loading environmental savings report...
          </div>
        ) : (
          <div className="my-5 space-y-5">
            {/* 4 Macro KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl">
                <span className="text-[11px] text-slate-400">{t('esg.wasteRecycled', 'Factory Waste Recycled')}</span>
                <div className="text-xl font-bold text-white mt-1">
                  {ledger.totalMonthlyTonnageDivertedKg.toLocaleString()} <span className="text-xs text-emerald-400 font-normal">kg</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">{ledger.annualizedTonnageDivertedMT} MT Total</span>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl">
                <span className="text-[11px] text-slate-400">{t('esg.cleanAirSaved', 'Clean Air Saved')}</span>
                <div className="text-xl font-bold text-teal-300 mt-1">
                  {ledger.totalMonthlyCO2AvoidedMT} <span className="text-xs text-teal-400 font-normal">MT/mo</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">{ledger.annualizedCO2AvoidedMT} MT Smoke Prevented</span>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl">
                <span className="text-[11px] text-slate-400">{t('esg.extraProfit', 'Extra Factory Profit')}</span>
                <div className="text-xl font-bold text-emerald-400 mt-1">
                  ₹{(ledger.totalMonthlyEconomicSurplusRupees / 100000).toFixed(2)} <span className="text-xs text-slate-400 font-normal">Lakhs/mo</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">₹{(ledger.annualizedEconomicSurplusRupees / 100000).toFixed(1)}L Annual</span>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl">
                <span className="text-[11px] text-slate-400">{t('esg.govtCertified', 'Govt Certified Safe')}</span>
                <div className="text-xl font-bold text-emerald-300 mt-1">
                  {ledger.cpcbComplianceRatePercent}%
                </div>
                <span className="text-[10px] text-emerald-400 font-mono">10/10 Certified Safe</span>
              </div>
            </div>

            {/* Breakdown Table */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Recycled Materials Breakdown (रिसाइकल सामान का विवरण)
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900 border-b border-slate-800 text-[10px] uppercase font-mono text-slate-400">
                    <tr>
                      <th className="p-3">Material (कबाड़)</th>
                      <th className="p-3 text-right">Monthly Weight</th>
                      <th className="p-3 text-right">Smoke Prevented</th>
                      <th className="p-3 text-right">Dumping Fees Saved</th>
                      <th className="p-3 text-right">Cash Earned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                    {ledger.streamsBreakdown.map((s, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/40">
                        <td className="p-3 font-sans font-medium text-white">{s.category}</td>
                        <td className="p-3 text-right">{s.monthlyTonnageKg.toLocaleString()} kg</td>
                        <td className="p-3 text-right text-teal-300 font-bold">{s.avoidedCO2MetricTons} MT</td>
                        <td className="p-3 text-right text-slate-400">₹{s.avoidedLandfillFeeRupees.toLocaleString()}</td>
                        <td className="p-3 text-right text-emerald-400 font-bold">₹{s.recycledValueRupees.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-between items-center text-[10px] text-slate-500 pt-2 border-t border-slate-800">
              <span>Timestamp: {ledger.timestamp} • Corridor Hub: Pithampur Industrial Corridor ("Detroit of India")</span>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
              >
                Print ESG Summary
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ESGLedgerModal;
