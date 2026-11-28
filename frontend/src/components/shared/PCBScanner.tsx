import React, { useState, useEffect } from 'react';
import { SymbioMeshAPI } from '../../services/api';
import { PCBScanResponse, DetectedChip, ChipDefectInferenceResponse } from '../../types';

interface PCBScannerProps {
  onClose?: () => void;
}

export const PCBScanner: React.FC<PCBScannerProps> = ({ onClose }) => {
  const [scanResult, setScanResult] = useState<PCBScanResponse | null>(null);
  const [selectedChip, setSelectedChip] = useState<DetectedChip | null>(null);
  const [loading, setLoading] = useState(false);
  const [defectInference, setDefectInference] = useState<ChipDefectInferenceResponse | null>(null);
  const [defectLoading, setDefectLoading] = useState(false);

  useEffect(() => {
    loadDefaultScan();
  }, []);

  const loadDefaultScan = async () => {
    setLoading(true);
    const res = await SymbioMeshAPI.scanCircuitBoard();
    setScanResult(res);
    if (res.chips && res.chips.length > 0) {
      setSelectedChip(res.chips[0]);
    }
    setLoading(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLoading(true);
      const res = await SymbioMeshAPI.scanCircuitBoard(e.target.files[0]);
      setScanResult(res);
      if (res.chips && res.chips.length > 0) {
        setSelectedChip(res.chips[0]);
      }
      setDefectInference(null);
      setLoading(false);
    }
  };

  const handleSelectChip = (chip: DetectedChip) => {
    setSelectedChip(chip);
    setDefectInference(null);
  };

  const handleRunDefectInference = async (chip: DetectedChip) => {
    setDefectLoading(true);
    try {
      const isBad = chip.healthStatus !== 'HEALTHY';
      const inference = await SymbioMeshAPI.inspectChipDefect({
        part_number: chip.partNumber,
        thermal_scorch_score: isBad ? 0.72 : 0.08,
        pin_corrosion_score: isBad ? 0.45 : 0.06,
        micro_fracture_risk: isBad ? 0.38 : 0.04,
        surface_scratch_index: isBad ? 0.50 : 0.10,
        electrical_short_prob: isBad ? 0.42 : 0.02,
      });
      setDefectInference(inference);
    } catch (err) {
      console.error("Defect classification failed:", err);
    } finally {
      setDefectLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-md text-xs font-semibold uppercase tracking-wider mb-2">
            <span>🔬</span> Micro-Salvage PCB Vision Engine (Owner: Yash)
          </div>
          <h2 className="text-xl font-bold text-white">Circuit Board Micro-Component Inspection & Bounty Matcher</h2>
          <p className="text-xs text-slate-400">Directly routes working microchips to Silver Sanctorum repair shops instead of burning for copper</p>
        </div>

        <div className="flex items-center gap-3">
          <label className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl text-xs cursor-pointer transition">
            📷 Upload PCB Image
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
          {onClose && (
            <button onClick={onClose} className="text-slate-400 hover:text-white text-xl font-bold">✕</button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Running Computer Vision & Defect Classification Inference...
        </div>
      ) : scanResult ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* PCB Visual Board with Bounding Boxes */}
          <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-2xl p-4 relative min-h-[420px] flex items-center justify-center overflow-hidden">
            {/* Synthetic Circuit Board Graphic Canvas */}
            <div className="w-full h-full max-w-lg aspect-[4/3] bg-emerald-950/40 border-2 border-emerald-600/40 rounded-xl relative p-4 shadow-inner">
              {/* Copper traces lines decorative */}
              <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />

              {/* Bounding Box Chips Overlay */}
              {scanResult.chips.map(chip => {
                const isSelected = selectedChip?.id === chip.id;
                const top = `${chip.box.ymin / 10}%`;
                const left = `${chip.box.xmin / 10}%`;
                const width = `${(chip.box.xmax - chip.box.xmin) / 10}%`;
                const height = `${(chip.box.ymax - chip.box.ymin) / 10}%`;

                return (
                  <div
                    key={chip.id}
                    onClick={() => handleSelectChip(chip)}
                    style={{ top, left, width, height }}
                    className={`absolute border-2 rounded cursor-pointer transition-all flex flex-col justify-between p-1 text-[10px] ${
                      isSelected
                        ? 'border-indigo-400 bg-indigo-500/30 z-20 shadow-lg shadow-indigo-500/50'
                        : 'border-emerald-400/80 bg-emerald-950/60 hover:bg-emerald-500/20 z-10'
                    }`}
                  >
                    <span className="font-bold text-white truncate drop-shadow">{chip.partNumber}</span>
                    <span className="self-end px-1 py-0.2 bg-emerald-900/80 text-emerald-300 font-mono text-[9px] rounded">
                      {chip.viabilityScore}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Arbitrage Metrics & Chip Detail */}
          <div className="lg:col-span-5 space-y-4">
            {/* Arbitrage Multiplier Box */}
            <div className="bg-slate-950/70 border border-indigo-500/30 rounded-xl p-5">
              <span className="text-xs text-slate-400 uppercase font-semibold">Corridor Micro-Arbitrage Gain</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-indigo-400">{scanResult.arbitrageMultiplier}x</span>
                <span className="text-xs text-slate-300 font-medium">Value Over Toxic Copper Melt</span>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400">Total Salvage Bounty:</span>
                  <div className="text-base font-bold text-emerald-400">₹{scanResult.totalSalvageValueRupees.toFixed(2)}</div>
                </div>
                <div>
                  <span className="text-slate-400">Toxic Melt Scrap:</span>
                  <div className="text-base font-bold text-slate-400">₹{scanResult.totalCopperBurnValueRupees.toFixed(2)}</div>
                </div>
              </div>
              <div className="mt-2 text-[11px] text-teal-300 font-medium">
                🛡️ Prevents {scanResult.leadCyanidePreventedGrams}g toxic lead/cyanide air emissions
              </div>
            </div>

            {/* Selected Chip Detail */}
            {selectedChip && (
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-white text-base">{selectedChip.name}</h4>
                    <span className="text-xs text-indigo-400 font-mono">{selectedChip.partNumber}</span>
                  </div>
                  <span className={`px-2 py-0.5 text-xs font-semibold rounded ${
                    selectedChip.healthStatus === 'HEALTHY' 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {selectedChip.healthStatus} ({selectedChip.viabilityScore}%)
                  </span>
                </div>

                <div className="text-xs space-y-1.5 text-slate-300 pt-2 border-t border-slate-800">
                  <p>📍 Matched Repair Lab: <strong className="text-white">{selectedChip.matchingBuyerShop}</strong></p>
                  <p>🏢 Indore Hub: <span className="text-slate-400">{selectedChip.buyerLocation}</span></p>
                  <div className="flex justify-between pt-2">
                    <span className="text-slate-400">Salvage Bounty Value:</span>
                    <span className="text-emerald-400 font-bold text-sm">₹{selectedChip.salvageBountyRupees.toFixed(2)}</span>
                  </div>
                </div>

                {/* ML Chip Defect Classification Engine */}
                <div className="pt-2 border-t border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-indigo-300 flex items-center gap-1.5">
                      <span>🤖</span> ML Defect Classifier
                    </span>
                    <button
                      onClick={() => handleRunDefectInference(selectedChip)}
                      disabled={defectLoading}
                      className="px-2.5 py-1 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-200 text-[10px] font-semibold rounded-lg transition"
                    >
                      {defectLoading ? 'Classifying...' : '⚡ Run ML Inference'}
                    </button>
                  </div>

                  {defectInference && (
                    <div className="bg-slate-900 border border-indigo-500/40 rounded-lg p-2.5 text-[11px] space-y-1.5 animate-fadeIn">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Risk Assessment:</span>
                        <span className={`px-2 py-0.5 rounded font-bold uppercase tracking-wider text-[10px] ${
                          defectInference.defect_risk_category === 'PRISTINE'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : defectInference.defect_risk_category === 'MINOR_BLEMISH'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        }`}>
                          {defectInference.defect_risk_category}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>Viability Probability:</span>
                        <span className="font-mono font-bold text-emerald-400">
                          {(defectInference.viability_probability * 100).toFixed(1)}% (Confidence: {defectInference.confidence_pct}%)
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>Thermal Scorch:</span>
                        <span className={`font-semibold ${defectInference.thermal_scorch_detected ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {defectInference.thermal_scorch_detected ? '⚠️ Scorch Detected' : '✅ None Detected'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        <span className="text-indigo-400 font-medium">Route: </span>
                        {defectInference.recommended_destination}
                      </div>
                      {defectInference.defect_observations.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {defectInference.defect_observations.map((obs, idx) => (
                            <span key={idx} className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded text-[9px] border border-slate-700">
                              {obs}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => alert(`Bounty claim reserved for ${selectedChip.matchingBuyerShop} in Indore!`)}
                  className="w-full mt-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs transition"
                >
                  Claim ₹{selectedChip.salvageBountyRupees} Bounty for Indore Repair Lab
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default PCBScanner;
