import React, { useState } from 'react';
import { SymbioMeshAPI } from '../../services/api';
import { PCBScanResponse, DetectedChip, ChipDefectInferenceResponse } from '../../types';
import { Upload, UploadCloud, Sparkles, AlertTriangle, Cpu, ArrowRight, RotateCcw } from 'lucide-react';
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
  const [imageName, setImageName] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const processFile = async (file: File) => {
    if (!file) return;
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
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleReset = () => {
    setScanResult(null);
    setSelectedChip(null);
    setUploadedImagePreview(null);
    setDefectInference(null);
    setImageName('');
  };

  const handleSelectChip = (chip: DetectedChip) => {
    setSelectedChip(chip);
    setDefectInference(null);
  };

  const handleRunDefectInference = async (chip: DetectedChip) => {
    setDefectLoading(true);
    try {
      const isDamaged = chip.healthStatus === 'DAMAGED' || chip.viabilityScore < 60;
      const isBlemished = chip.healthStatus === 'SLIGHT_BURNING' || (chip.viabilityScore >= 60 && chip.viabilityScore < 85);
      
      const scorch = isDamaged ? 0.72 : isBlemished ? 0.32 : 0.05;
      const corrosion = isDamaged ? 0.48 : isBlemished ? 0.22 : 0.04;
      const fracture = isDamaged ? 0.40 : 0.02;
      const scratch = isDamaged ? 0.55 : isBlemished ? 0.25 : 0.07;
      const shortProb = isDamaged ? 0.45 : isBlemished ? 0.12 : 0.01;

      const inference = await SymbioMeshAPI.inspectChipDefect({
        part_number: chip.partNumber,
        healthStatus: chip.healthStatus,
        viabilityScore: chip.viabilityScore,
        thermal_scorch_score: scorch,
        pin_corrosion_score: corrosion,
        micro_fracture_risk: fracture,
        surface_scratch_index: scratch,
        electrical_short_prob: shortProb,
      });
      setDefectInference(inference);
    } catch (err) {
      console.error("Defect classification failed:", err);
    } finally {
      setDefectLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md text-[11px] font-semibold tracking-tight shadow-xs mb-2">
            <span>🔬</span> Circuit Board Chip Scanner (सर्किट बोर्ड स्कैनर)
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Find Reusable Chips Before Burning For Copper (तांबे में जलाने से पहले चिप पहचानें)</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Sell working microchips directly to Indore electronics repair shops for up to 13x more cash than melting.</p>
        </div>

        <div className="flex items-center gap-3">
          {onClose && (
            <button 
              onClick={onClose} 
              aria-label="Close"
              className="text-slate-400 hover:text-slate-900 dark:hover:text-white text-xl font-bold p-1 transition"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-24 text-center text-slate-400 bg-slate-50 dark:bg-slate-950/60 rounded-3xl border border-slate-200 dark:border-slate-800">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-900 dark:text-white">Analyzing Circuit Image...</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Detecting IC packages, thermal scorch & matching Indore repair bounties</p>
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

                {/* High-Contrast Transparent Bounding Box Chips Overlay */}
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
                          ? 'border-indigo-400 bg-indigo-500/25 ring-2 ring-indigo-400 shadow-xl shadow-indigo-500/50 z-30 scale-[1.01]'
                          : 'border-emerald-400/90 bg-emerald-500/10 hover:bg-emerald-500/20 hover:border-emerald-300'
                      }`}
                    >
                      {/* Floating chip label badge above the component */}
                      <div className="absolute -top-6 left-0 flex items-center gap-1 pointer-events-none z-30">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold shadow-md whitespace-nowrap border font-mono ${
                          isSelected
                            ? 'bg-slate-950 text-indigo-300 border-indigo-400'
                            : 'bg-slate-950 text-white border-emerald-500/60'
                        }`}>
                          {chip.partNumber}
                        </span>
                        <span className="px-1.5 py-0.5 bg-slate-950 text-emerald-400 font-mono text-[9px] rounded font-bold border border-emerald-500/40 whitespace-nowrap shadow-xs">
                          {chip.viabilityScore}%
                        </span>
                      </div>

                      {/* Status indicator pip in corner */}
                      <div className="w-full h-full flex items-end justify-end p-0.5">
                        <span className={`w-2 h-2 rounded-full ${
                          chip.healthStatus === 'HEALTHY' ? 'bg-emerald-400' : 'bg-amber-400'
                        } animate-pulse shadow-sm`} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between w-full mt-3 px-2">
              <p className="text-[11px] text-slate-400">
                Click any bounding box above to inspect chip health and view cash bounty.
              </p>
              <button
                onClick={handleReset}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold rounded-lg text-xs transition flex items-center gap-1.5 shadow-xs active:scale-95"
              >
                <RotateCcw className="w-3 h-3 text-emerald-400" />
                <span>Upload Another PCB / नई फोटो</span>
              </button>
            </div>
          </div>

          {/* Right Metrics & Chip Details */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Profit Multiplier Box */}
            <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
              <span className="text-xs text-emerald-700 dark:text-emerald-400 uppercase font-bold tracking-wider">
                Extra Cash Profit vs Melting Copper (तांबा गलाने से ज्यादा कमाई)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-black text-emerald-600 dark:text-emerald-400">{scanResult.arbitrageMultiplier}x</span>
                <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">More Cash by Selling Working Chips (साबुत चिप बेचने पर)</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Working Chips Total Value:</span>
                  <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-0.5">₹{scanResult.totalSalvageValueRupees.toFixed(2)}</div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Copper Melt Value:</span>
                  <div className="text-lg font-bold text-slate-500 dark:text-slate-400 mt-0.5">₹{scanResult.totalCopperBurnValueRupees.toFixed(2)}</div>
                </div>
              </div>

              <div className="text-[11px] text-slate-700 dark:text-slate-300 font-medium flex items-center gap-2 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                <span>Saves clean air & prevents poisonous smoke ({scanResult.leadCyanidePreventedGrams}g toxic emissions prevented)</span>
              </div>
            </div>

            {/* Selected Chip Details */}
            {selectedChip && (
              <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-base">{selectedChip.name}</h4>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono">{selectedChip.partNumber}</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-sm">
                    <span className={`w-1.5 h-1.5 rounded-full ${selectedChip.healthStatus === 'HEALTHY' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    {selectedChip.healthStatus === 'HEALTHY' ? 'Reusable / साबुत' : 'Checked'} ({selectedChip.viabilityScore}%)
                  </span>
                </div>

                <div className="text-xs space-y-2 text-slate-600 dark:text-slate-400 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Interested Repair Shop:</span>
                    <strong className="text-slate-900 dark:text-white">{selectedChip.matchingBuyerShop}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Shop Address in Indore:</span>
                    <span className="text-slate-700 dark:text-slate-300">{selectedChip.buyerLocation}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800 items-baseline">
                    <span className="text-slate-500 dark:text-slate-400">Cash You Get for this Chip:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-black text-base">₹{selectedChip.salvageBountyRupees.toFixed(2)}</span>
                  </div>
                </div>

                {/* Smart Chip Condition Check */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Smart Chip Condition Check (चिप की जांच)
                    </span>
                    <button
                      onClick={() => handleRunDefectInference(selectedChip)}
                      disabled={defectLoading}
                      className="px-3 py-1 bg-slate-900 dark:bg-slate-800 hover:bg-emerald-600 dark:hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition"
                    >
                      {defectLoading ? 'Checking...' : '🔍 Test Condition'}
                    </button>
                  </div>

                  {defectInference && (
                    <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs space-y-2 animate-fadeIn">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Chip Condition:</span>
                        {(() => {
                          const isDamaged = defectInference.healthStatus === 'DAMAGED' || defectInference.defect_risk_category === 'COMPROMISED' || (defectInference.viabilityScore !== undefined && defectInference.viabilityScore < 50);
                          const isBlemish = defectInference.healthStatus === 'SLIGHT_BURNING' || defectInference.defect_risk_category === 'MINOR_BLEMISH';
                          if (isDamaged) {
                            return (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold tracking-tight bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                DAMAGED / CRATER BURNT (गंभीर जला हुआ चिप)
                              </span>
                            );
                          }
                          if (isBlemish) {
                            return (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold tracking-tight bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                MINOR BLEMISH (मामूली जलने का निशान)
                              </span>
                            );
                          }
                          return (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold tracking-tight bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-sm">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              CLEAN & WORKING (बिल्कुल सही)
                            </span>
                          );
                        })()}
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Reusability Score:</span>
                        {(() => {
                          const score = defectInference.viabilityScore ?? (defectInference.viability_probability ? Math.round(defectInference.viability_probability * 100) : 94);
                          const isLow = score < 50;
                          return (
                            <span className={`font-mono font-bold ${isLow ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                              {score}% {isLow ? 'Non-Viable (तांबा गलाने भेजें)' : 'Working'}
                            </span>
                          );
                        })()}
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Burn or Scorch Marks:</span>
                        <span className={`font-semibold ${defectInference.thermal_scorch_detected ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                          {defectInference.thermal_scorch_detected ? '⚠️ Severe Core Burn Detected' : '✅ No Burns - Clean Pins & Legs'}
                        </span>
                      </div>

                      {/* Observations List */}
                      {((defectInference.defectObservations || defectInference.defect_observations) && (defectInference.defectObservations || defectInference.defect_observations).length > 0) && (
                        <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800 space-y-1">
                          <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Physical ML Inspection:</div>
                          {(defectInference.defectObservations || defectInference.defect_observations).map((obs: string, i: number) => (
                            <div key={i} className="text-[11px] text-slate-700 dark:text-slate-300 flex items-start gap-1">
                              <span className="text-rose-500 dark:text-rose-400">•</span>
                              <span>{obs}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="text-[11px] text-slate-600 dark:text-slate-400 pt-1.5 border-t border-slate-200 dark:border-slate-800">
                        <span className="font-semibold text-slate-900 dark:text-white">Recommended Destination: </span>
                        <span>{defectInference.recommended_destination || 'Silver Sanctorum Drone & Embedded Repair Hub, Indore'}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Primary Action Button */}
                {selectedChip.healthStatus === 'DAMAGED' || selectedChip.salvageBountyRupees <= 0 ? (
                  <button
                    onClick={() => alert(`चिप जला हुआ है (Burnt Component). इसे रिपेयर के बदले पीथमपुर स्मेल्टर लाइन में तांबा गलाने हेतु भेजा गया (₹2.50 कॉपर रिकवरी).`)}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-rose-300 font-bold rounded-xl text-xs transition shadow-sm active:scale-95 flex items-center justify-center gap-1.5 border border-slate-700"
                  >
                    <span>⚠️ Send to Copper Smelting Line (₹2.50 तांबा मूल्य)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => alert(`Bounty reserved! ₹${selectedChip.salvageBountyRupees} will be paid upon drop-off at ${selectedChip.matchingBuyerShop} in Indore.`)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition shadow-sm active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <span>Claim ₹{selectedChip.salvageBountyRupees} Bounty in Indore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

          </div>

        </div>
      ) : (
        /* Drag and Drop & Browse Zone before any image is uploaded */
        <div 
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-3xl p-10 md:p-14 text-center transition-all duration-200 flex flex-col items-center justify-center min-h-[420px] ${
            isDragging 
              ? 'border-emerald-500 bg-slate-100 dark:bg-slate-900 scale-[0.99] shadow-inner' 
              : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950/40 hover:border-emerald-500/60 dark:hover:border-emerald-500/60 hover:bg-slate-50 dark:hover:bg-slate-950/70'
          }`}
        >
          {/* Hidden File Input */}
          <input 
            type="file" 
            id="pcb-dropzone-input"
            accept="image/*" 
            onChange={handleFileUpload} 
            className="hidden" 
          />

          {/* Central Animated Icon Badge */}
          <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center mb-5 shadow-xs">
            <UploadCloud className="w-10 h-10 text-slate-700 dark:text-slate-200" />
          </div>

          <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white mb-1.5">
            Drag & Drop Your Circuit Board or Chip Image Here
          </h3>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-md">
            सर्किट बोर्ड या माइक्रोचिप की फोटो यहाँ खींचकर लाएँ या नीचे दिए बटन से सेलेक्ट करें
          </p>

          {/* Browse Button */}
          <label 
            htmlFor="pcb-dropzone-input"
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-sm cursor-pointer shadow-md hover:shadow-emerald-600/20 transition-all flex items-center gap-2 active:scale-95 mb-6"
          >
            <Upload className="w-4 h-4" />
            <span>Browse Files (फाइल चुनें)</span>
          </label>

          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-400 dark:text-slate-500 font-mono">
            <span>Supports: JPG, PNG, WEBP (Max 20MB)</span>
            <span>•</span>
            <span>Circuit Boards & Macro IC Closeups Supported</span>
          </div>

          {/* Value Proposition Badges */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-2xl mt-8 pt-8 border-t border-slate-200/80 dark:border-slate-800/80 text-left">
            <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3 shadow-sm">
              <span className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <Cpu className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Smart IC Detection</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Isolates microchips & macro closeups automatically</div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3 shadow-sm">
              <span className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Crater Defect Analysis</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Detects silicon blowout, burns & damaged pins</div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3 shadow-sm">
              <span className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Corridor Arbitrage</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Direct repair shop cash vs smelting value</div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default PCBScanner;
