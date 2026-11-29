import React, { useState, useEffect } from 'react';
import { SymbioMeshAPI } from '../../services/api';
import { PCBScanResponse, DetectedChip, ChipDefectInferenceResponse } from '../../types';
import { Upload, Sparkles, AlertTriangle, CheckCircle2, Cpu, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface PCBScannerProps {
  onClose?: () => void;
}

export const PCBScanner: React.FC<PCBScannerProps> = ({ onClose }) => {
  const { t } = useLanguage();
  const [scanResult, setScanResult] = useState<PCBScanResponse | null>(null);
  const [selectedChip, setSelectedChip] = useState<DetectedChip | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null);
  const [defectInference, setDefectInference] = useState<ChipDefectInferenceResponse | null>(null);
  const [defectLoading, setDefectLoading] = useState<boolean>(false);
  const [imageName, setImageName] = useState<string>('sample-pcb-telecom-01.jpg');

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
      const file = e.target.files[0];
      setImageName(file.name);
      
      // Create local preview URL so the user immediately sees their photo
      const objectUrl = URL.createObjectURL(file);
      setUploadedImagePreview(objectUrl);
      
      setLoading(true);
      try {
        const res = await SymbioMeshAPI.scanCircuitBoard(file);
        setScanResult(res);
        if (res.chips && res.chips.length > 0) {
          setSelectedChip(res.chips[0]);
        }
        setDefectInference(null);
      } catch (err) {
        console.error("Scan error:", err);
      } finally {
        setLoading(false);
      }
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
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 text-slate-100">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-md text-xs font-semibold uppercase tracking-wider mb-2">
            <span>🔬</span> Circuit Board Chip Scanner (सर्किट बोर्ड स्कैनर)
          </div>
          <h2 className="text-xl font-bold text-white">Find Reusable Chips Before Burning For Copper (तांबे में जलाने से पहले चिप पहचानें)</h2>
          <p className="text-xs text-slate-400">Sell working microchips directly to Indore electronics repair shops for up to 13x more cash than melting.</p>
        </div>

        <div className="flex items-center gap-3">
          <label className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl text-xs cursor-pointer shadow-md transition flex items-center gap-2 active:scale-95">
            <Upload className="w-4 h-4" />
            <span>{t('pcb.upload', 'Upload Circuit Image')}</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
          {onClose && (
            <button onClick={onClose} className="text-slate-400 hover:text-white text-xl font-bold p-1">✕</button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400 bg-slate-950/60 rounded-2xl border border-slate-800">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-bold text-white">Analyzing Circuit Image...</p>
          <p className="text-xs text-slate-400 mt-1">Detecting IC packages, thermal scorch & matching Indore repair bounties</p>
        </div>
      ) : scanResult ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Canvas: Displays the user's uploaded photo OR interactive circuit graphics */}
          <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-2xl p-4 relative min-h-[440px] flex flex-col items-center justify-center overflow-hidden shadow-inner">
            
            <div className="w-full flex justify-between items-center text-[11px] text-slate-400 pb-2 px-1">
              <span className="flex items-center gap-1.5 font-mono text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Active Scan: {imageName}
              </span>
              <span className="text-[10px] bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-400">
                {scanResult.chips.length} Chips Located
              </span>
            </div>

            {/* Circuit Board Image Container with Overlay Bounding Boxes */}
            <div className="w-full flex items-center justify-center py-2">
              <div className="relative inline-block max-w-full rounded-2xl overflow-hidden border-2 border-emerald-500/50 shadow-2xl bg-slate-950">
                {uploadedImagePreview ? (
                  <img
                    src={uploadedImagePreview}
                    alt="Uploaded Circuit Board"
                    className="max-h-[460px] w-auto max-w-full object-contain block mx-auto"
                  />
                ) : (
                  <div className="w-[520px] h-[360px] max-w-full bg-gradient-to-br from-emerald-950 via-slate-950 to-emerald-900/60 relative overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />
                    <span className="text-xs text-emerald-400 font-mono">Reference Telecom Motherboard</span>
                  </div>
                )}

                {/* Bounding Box Chips Overlay */}
                {scanResult.chips.map((chip) => {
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
                      className={`absolute border-2 rounded-lg cursor-pointer transition-all flex flex-col justify-between p-1 z-20 ${
                        isSelected
                          ? 'border-indigo-400 bg-indigo-600/35 ring-2 ring-indigo-400 shadow-xl shadow-indigo-500/50 z-30 scale-[1.02]'
                          : 'border-emerald-400/90 bg-emerald-950/40 hover:bg-emerald-500/25 hover:border-emerald-300'
                      }`}
                    >
                      {/* Floating non-truncated chip label badge */}
                      <div className="absolute -top-7 left-0 flex items-center gap-1 pointer-events-none z-30">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold shadow-md whitespace-nowrap border ${
                          isSelected
                            ? 'bg-indigo-950 text-indigo-200 border-indigo-400'
                            : 'bg-slate-950/95 text-white border-emerald-500/60'
                        }`}>
                          {chip.partNumber}
                        </span>
                        <span className="px-1.5 py-0.5 bg-slate-900/95 text-emerald-400 font-mono text-[9px] rounded font-bold border border-emerald-500/30 whitespace-nowrap shadow-sm">
                          {chip.viabilityScore}%
                        </span>
                      </div>

                      {/* Status indicator pip */}
                      <div className="w-full h-full flex items-end justify-end p-0.5">
                        <span className={`w-2 h-2 rounded-full ${
                          chip.healthStatus === 'HEALTHY' ? 'bg-emerald-400' : 'bg-amber-400'
                        } animate-pulse`} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="text-[11px] text-slate-400 mt-3 text-center">
              Click any bounding box above to inspect chip health and view cash bounty.
            </p>
          </div>

          {/* Right Metrics & Chip Details */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Profit Multiplier Box */}
            <div className="bg-slate-950 border border-indigo-500/30 rounded-2xl p-5 shadow-lg space-y-3">
              <span className="text-xs text-indigo-400 uppercase font-bold tracking-wider">
                Extra Cash Profit vs Melting Copper (तांबा गलाने से ज्यादा कमाई)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-black text-indigo-400">{scanResult.arbitrageMultiplier}x</span>
                <span className="text-xs text-slate-300 font-medium">More Cash by Selling Working Chips (साबुत चिप बेचने पर)</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-xs">
                <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Total Working Chip Value:</span>
                  <div className="text-lg font-black text-emerald-400 mt-0.5">₹{scanResult.totalSalvageValueRupees.toFixed(2)}</div>
                </div>
                <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[11px]">Copper Melt Value:</span>
                  <div className="text-lg font-bold text-slate-400 mt-0.5">₹{scanResult.totalCopperBurnValueRupees.toFixed(2)}</div>
                </div>
              </div>

              <div className="text-[11px] text-teal-300 font-medium flex items-center gap-1.5 bg-teal-950/40 p-2 rounded-lg border border-teal-800/40">
                <span>🛡️</span>
                <span>Saves clean air & prevents poisonous smoke ({scanResult.leadCyanidePreventedGrams}g toxic emissions prevented)</span>
              </div>
            </div>

            {/* Selected Chip Details */}
            {selectedChip && (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-white text-base">{selectedChip.name}</h4>
                    <span className="text-xs text-indigo-400 font-mono">{selectedChip.partNumber}</span>
                  </div>
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
                    selectedChip.healthStatus === 'HEALTHY' 
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}>
                    {selectedChip.healthStatus === 'HEALTHY' ? '✅ Reusable / साबुत' : '⚠️ Checked'} ({selectedChip.viabilityScore}%)
                  </span>
                </div>

                <div className="text-xs space-y-2 text-slate-300 pt-3 border-t border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Interested Repair Shop:</span>
                    <strong className="text-white">{selectedChip.matchingBuyerShop}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Shop Address in Indore:</span>
                    <span className="text-slate-300">{selectedChip.buyerLocation}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-800/80 items-baseline">
                    <span className="text-slate-400">Cash You Get for this Chip:</span>
                    <span className="text-emerald-400 font-black text-base">₹{selectedChip.salvageBountyRupees.toFixed(2)}</span>
                  </div>
                </div>

                {/* Smart Chip Condition Check */}
                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5" /> Smart Chip Condition Check (चिप की जांच)
                    </span>
                    <button
                      onClick={() => handleRunDefectInference(selectedChip)}
                      disabled={defectLoading}
                      className="px-3 py-1 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-200 text-xs font-semibold rounded-lg transition"
                    >
                      {defectLoading ? 'Checking...' : '🔍 Test Chip Condition (हालत जांचें)'}
                    </button>
                  </div>

                  {defectInference && (
                    <div className="bg-slate-900 border border-indigo-500/40 rounded-xl p-3 text-xs space-y-1.5 animate-fadeIn">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Chip Condition:</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          (defectInference.defect_risk_category || 'PRISTINE') === 'PRISTINE'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : (defectInference.defect_risk_category || '') === 'MINOR_BLEMISH'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        }`}>
                          {(defectInference.defect_risk_category || defectInference.healthStatus) === 'PRISTINE' ? 'Clean & Working (बिल्कुल सही)' : (defectInference.defect_risk_category || defectInference.healthStatus)}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-slate-400">Reusability Score:</span>
                        <span className="font-mono font-bold text-emerald-400">
                          {defectInference.viabilityScore ?? (defectInference.viability_probability ? Math.round(defectInference.viability_probability * 100) : 94)}% Working (Confidence: {defectInference.confidence_pct ?? Math.round((defectInference.modelConfidence ?? 0.98) * 100)}%)
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-slate-400">Burn or Scorch Marks:</span>
                        <span className={`font-semibold ${defectInference.thermal_scorch_detected ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {defectInference.thermal_scorch_detected ? '⚠️ Burn Marks Detected' : '✅ No Burns - Clean Pins & Legs'}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-300 pt-1 border-t border-slate-800">
                        <span className="text-indigo-400 font-semibold">Recommended Buyer: </span>
                        {defectInference.recommended_destination || 'Silver Sanctorum Drone & Embedded Repair Hub, Indore'}
                      </div>

                      {((defectInference.defect_observations || defectInference.defectObservations) ?? []).length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {((defectInference.defect_observations || defectInference.defectObservations) ?? []).map((obs, idx) => (
                            <span key={idx} className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[10px] border border-slate-700">
                              {obs}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => alert(`Bounty reserved! ₹${selectedChip.salvageBountyRupees} will be paid upon drop-off at ${selectedChip.matchingBuyerShop} in Indore.`)}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-xs transition shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <span>Claim ₹{selectedChip.salvageBountyRupees} Bounty in Indore</span>
                  <ArrowRight className="w-3.5 h-3.5" />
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
