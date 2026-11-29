import React, { useState } from 'react';
import {
  ByproductCategory,
  MaterialPassportResponse,
  ArbitrageMLPrediction,
} from '../../types';
import { SymbioMeshAPI } from '../../services/api';

interface MaterialPassportModalProps {
  onClose: () => void;
  onSuccess: (passport: MaterialPassportResponse) => void;
}

export const MaterialPassportModal: React.FC<MaterialPassportModalProps> = ({
  onClose,
  onSuccess,
}) => {
  const [formData, setFormData] = useState({
    plantName: 'Malwa Auto Castings Ltd',
    sector: 'Pithampur Sector 1',
    category: 'ALUMINUM_SWARF' as ByproductCategory,
    materialName: 'Grade 6061 Aluminum Swarf',
    monthlyTonnageKg: 5000,
    moisturePercent: 3.0,
    purityPercent: 96.0,
    isHazardous: false,
    currentDisposalCostPerKg: 6.0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mlPrediction, setMlPrediction] =
    useState<ArbitrageMLPrediction | null>(null);

  const handlePredictML = async () => {
    setLoading(true);
    setError(null);
    try {
      const pred = await SymbioMeshAPI.predictArbitrage({
        category: formData.category,
        tonnageKg: formData.monthlyTonnageKg,
        moisturePercent: formData.moisturePercent,
        purityPercent: formData.purityPercent,
        currentDisposalCostPerKg: formData.currentDisposalCostPerKg,
        corridorDistanceKm: 14.2,
      });
      setMlPrediction(pred);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to compute ML forecast.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await SymbioMeshAPI.matchPassport(formData);
      onSuccess(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to mint material passport.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden my-8 card-elevated">
        <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Mint Industrial Material Passport
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              List Your Factory Scrap for Sale & Find Buyers (कबाड़ लिस्ट करें)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white text-xl font-bold"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-500/40 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Your Factory Name (आपकी फैक्ट्री का नाम)
              </label>
              <input
                type="text"
                value={formData.plantName}
                onChange={(e) =>
                  setFormData({ ...formData, plantName: e.target.value })
                }
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-emerald-500 outline-none shadow-xs"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Factory Area / Sector (क्षेत्र जैसे Sector 1, 2, 3)
              </label>
              <input
                type="text"
                value={formData.sector}
                onChange={(e) =>
                  setFormData({ ...formData, sector: e.target.value })
                }
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-emerald-500 outline-none shadow-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Scrap Material Type (कबाड़ का प्रकार)
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value as ByproductCategory,
                  })
                }
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-emerald-500 outline-none shadow-xs"
              >
                <option value="ALUMINUM_SWARF">Aluminum Swarf & Turnings (एल्युमिनियम छीलन)</option>
                <option value="TEXTILE_OFFCUTS">Textile Offcuts & Yarn (कपड़ा कतरन)</option>
                <option value="FOUNDRY_SAND">Spent Foundry Sand (फाउंड्री रेत)</option>
                <option value="WOOD_RESIDUE">Sawdust & Wood Residue (लकड़ी का बुरादा)</option>
                <option value="SPENT_SOLVENT">Spent Industrial Solvent (सॉल्वेंट लिक्विड)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Item Name & Details (सामान का नाम)
              </label>
              <input
                type="text"
                value={formData.materialName}
                onChange={(e) =>
                  setFormData({ ...formData, materialName: e.target.value })
                }
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-emerald-500 outline-none shadow-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Monthly Quantity in kg (मासिक वजन - किलो)
              </label>
              <input
                type="number"
                min={0}
                value={formData.monthlyTonnageKg}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    monthlyTonnageKg: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-emerald-500 outline-none shadow-xs font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Purity (%)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={100}
                value={formData.purityPercent}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    purityPercent: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-emerald-500 outline-none shadow-xs font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Moisture (%)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={100}
                value={formData.moisturePercent}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    moisturePercent: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white text-sm focus:border-emerald-500 outline-none shadow-xs font-mono"
                required
              />
            </div>
          </div>

          {/* AI/ML Arbitrage Simulation Box */}
          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 shadow-xs">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wide flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Profit & Savings Calculator (मुनाफा कैलकुलेटर)
              </span>
              <button
                type="button"
                onClick={handlePredictML}
                disabled={loading}
                className="text-xs px-3 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg font-medium transition shadow-xs active:scale-95"
              >
                {loading ? 'Computing...' : 'Calculate Profit & Savings (मुनाफा जांचें)'}
              </button>
            </div>

            {mlPrediction ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 text-xs">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-lg shadow-xs">
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Estimated Profit Earned:</span>
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
                    ₹{mlPrediction.predictedMonthlySurplusRupees?.toLocaleString() ?? '0'}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-lg shadow-xs">
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Clean Air Saved:</span>
                  <div className="text-sm font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                    {mlPrediction.co2OffsetMetricTons} MT
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-lg shadow-xs col-span-2 sm:col-span-1">
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Machine Needed:</span>
                  <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                    {mlPrediction.intermediateProcessingRequired
                      ? 'Needs Pre-Shredding'
                      : 'Direct to Buyer'}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click &quot;Calculate Profit & Savings&quot; to estimate your extra earnings
                and clean air savings before listing.
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium transition shadow-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-sm font-bold shadow-xs transition active:scale-95"
            >
              {loading ? 'Listing...' : 'List Scrap & Find Buyer (कबाड़ लिस्ट करें)'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MaterialPassportModal;