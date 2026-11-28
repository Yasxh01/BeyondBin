import React, { useState, useEffect } from 'react';
import { SymbioMeshAPI } from '../../services/api';
import { PlantLocation } from '../../types';

export const CorridorMap: React.FC = () => {
  const [plants, setPlants] = useState<PlantLocation[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<PlantLocation | null>(null);

  useEffect(() => {
    loadPlants();
  }, []);

  const loadPlants = async () => {
    const data = await SymbioMeshAPI.getPlants();
    setPlants(data);
    if (data.length > 0) setSelectedPlant(data[0]);
  };

  return (
    <div className="bg-slate-900 border border-teal-500/30 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-teal-500/20 text-teal-400 border border-teal-500/30 rounded-md text-xs font-semibold uppercase tracking-wider mb-2">
            <span>🗺️</span> Indore-Pithampur Industrial Corridor GIS
          </div>
          <h2 className="text-xl font-bold text-white">FactoryMesh & Byproduct Route Network ("Detroit of India")</h2>
          <p className="text-xs text-slate-400">Real-time telemetry of 10 industrial plants across Pithampur Sectors 1-3 & Sanwer Road</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Corridor Map Grid */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-2xl p-5 relative min-h-[440px] flex flex-col justify-between overflow-hidden">
          {/* Schematic Corridor Highway representation */}
          <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-2 bg-gradient-to-r from-emerald-500/20 via-teal-500/40 to-blue-500/20 rounded-full" />
          <div className="absolute top-4 left-6 text-[10px] text-teal-400 font-mono">
            NH-47 / Indore-Pithampur Corridor Highway
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 relative z-10 py-6">
            {plants.map(p => {
              const isSelected = selectedPlant?.id === p.id;
              const isBuyer = p.monthlyOutputKg === 0;

              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedPlant(p)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-teal-400 bg-teal-950/60 shadow-lg shadow-teal-900/40 scale-105'
                      : isBuyer
                      ? 'border-blue-500/40 bg-slate-900/80 hover:border-blue-400'
                      : 'border-emerald-500/40 bg-slate-900/80 hover:border-emerald-400'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-white truncate">{p.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                      isBuyer ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {isBuyer ? 'Consumer' : 'Generator'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">{p.sector}</div>
                  <div className="text-[10px] text-slate-300 mt-2 truncate">
                    {isBuyer ? `Buys: ${p.category}` : `${p.monthlyOutputKg.toLocaleString()} kg ${p.byproductName}`}
                  </div>
                  {p.idleMachineHours && (
                    <div className="text-[9px] text-amber-400 font-mono mt-1">
                      ⚙️ {p.idleMachineHours}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-between items-center text-xs text-slate-500 pt-3 border-t border-slate-800">
            <span>Pithampur Sector 1 (22.61° N) ── 14 km ── Sanwer Road Industrial Area (22.76° N)</span>
            <span className="text-teal-400">Total Route Savings: ~₹2,423 freight / trip</span>
          </div>
        </div>

        {/* Selected Plant Telemetry */}
        <div className="lg:col-span-4 bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-4">
          {selectedPlant ? (
            <div>
              <div className="border-b border-slate-800 pb-3">
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-teal-500/20 text-teal-400 rounded">
                  {selectedPlant.id}
                </span>
                <h3 className="text-base font-bold text-white mt-2">{selectedPlant.name}</h3>
                <p className="text-xs text-slate-400">{selectedPlant.sector} • GPS: {selectedPlant.lat.toFixed(4)}, {selectedPlant.lng.toFixed(4)}</p>
              </div>

              <div className="space-y-3 pt-3 text-xs">
                <div>
                  <span className="text-slate-400">Primary Core Industry:</span>
                  <div className="font-semibold text-white">{selectedPlant.primaryIndustry}</div>
                </div>

                <div>
                  <span className="text-slate-400">Material Stream:</span>
                  <div className="font-semibold text-emerald-400">{selectedPlant.byproductName}</div>
                </div>

                {selectedPlant.monthlyOutputKg > 0 && (
                  <div>
                    <span className="text-slate-400">Monthly Byproduct Generation:</span>
                    <div className="font-bold text-white text-base">{selectedPlant.monthlyOutputKg.toLocaleString()} kg / month</div>
                  </div>
                )}

                {selectedPlant.idleMachineHours && (
                  <div className="p-3 bg-amber-950/30 border border-amber-500/30 rounded-xl">
                    <span className="text-[10px] text-amber-400 uppercase font-bold block mb-1">
                      ⚙️ FactoryMesh Idle Capacity Sharing
                    </span>
                    <div className="text-xs text-amber-200">{selectedPlant.idleMachineHours}</div>
                    <p className="text-[10px] text-slate-400 mt-1">Available for pre-shredding / smelting third-party corridor byproducts</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Select a plant on the corridor map to view real-time telemetry.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CorridorMap;
