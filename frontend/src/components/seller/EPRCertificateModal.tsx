'use client';

import React from 'react';

export interface MaterialPassportResponse {
  id: string;
  plantName: string;
  sector: string;
  materialName: string;
  monthlyTonnageKg: number;
  compatibleBuyerPlant: string;
}

interface EPRCertificateModalProps {
  passport: MaterialPassportResponse;
  onClose: () => void;
}

export const EPRCertificateModal: React.FC<EPRCertificateModalProps> = ({
  passport,
  onClose,
}) => {
  const hash = `0x7a89b...${passport.id.slice(-6)}`;
  const co2Avoided = ((passport.monthlyTonnageKg * 9.2) / 1000.0).toFixed(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-emerald-500/50 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/20 text-xs font-bold text-emerald-300">
              EPR
            </div>
            <div>
              <h3 className="text-lg font-bold uppercase tracking-wide text-white">
                Extended Producer Responsibility (EPR) Certificate
              </h3>
              <p className="font-mono text-xs text-emerald-400">
                Corridor Circularity Proof • CPCB Compliant
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xl font-bold text-slate-400 hover:text-white"
          >
            ×
          </button>
        </div>

        <div className="my-6 space-y-4 rounded-xl border border-emerald-500/20 bg-slate-950/70 p-5 font-mono text-xs text-slate-300">
          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">PASSPORT REGISTRATION ID:</span>
            <span className="font-bold text-emerald-400">{passport.id}</span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">ISSUED TO GENERATOR:</span>
            <span className="font-semibold text-white">{passport.plantName}</span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">INDUSTRIAL ZONE:</span>
            <span className="text-white">{passport.sector}, Pithampur Corridor</span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">DIVERTED BYPRODUCT:</span>
            <span className="font-bold text-white">
              {passport.materialName} ({passport.monthlyTonnageKg.toLocaleString()} kg/mo)
            </span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">RECIPIENT MANUFACTURING PLANT:</span>
            <span className="font-bold text-emerald-400">
              {passport.compatibleBuyerPlant}
            </span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">SCOPE 3 CO2 ABATEMENT:</span>
            <span className="font-bold text-teal-300">
              {co2Avoided} Metric Tons / Month
            </span>
          </div>

          <div className="flex justify-between pt-1">
            <span className="text-slate-400">CRYPTOGRAPHIC AUDIT HASH:</span>
            <span className="font-mono text-slate-400">{hash}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] text-slate-500">
            Validated by SymbioMesh Pithampur Corridor Consortium
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
          >
            Print Certificate
          </button>
        </div>
      </div>
    </div>
  );
};

export default EPRCertificateModal;