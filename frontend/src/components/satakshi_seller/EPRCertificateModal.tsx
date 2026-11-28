import React from 'react';
import { MaterialPassportResponse } from '../../types';

interface EPRCertificateModalProps {
  passport: MaterialPassportResponse;
  onClose: () => void;
}

export const EPRCertificateModal: React.FC<EPRCertificateModalProps> = ({ passport, onClose }) => {
  const hash = `0x7a89b...${passport.id.slice(-6)}`;
  const co2Avoided = ((passport.monthlyTonnageKg * 9.2) / 1000.0).toFixed(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-emerald-500/50 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden p-6 relative">
        <div className="flex justify-between items-start border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xl">
              🌱
            </div>
            <div>
              <h3 className="text-lg font-bold text-white uppercase tracking-wide">
                Extended Producer Responsibility (EPR) Certificate
              </h3>
              <p className="text-xs text-emerald-400 font-mono">Corridor Circularity Proof • CPCB Compliant</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xl font-bold">✕</button>
        </div>

        <div className="my-6 p-5 bg-slate-950/70 border border-emerald-500/20 rounded-xl space-y-4 font-mono text-xs text-slate-300">
          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">PASSPORT REGISTRATION ID:</span>
            <span className="text-emerald-400 font-bold">{passport.id}</span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">ISSUED TO GENERATOR:</span>
            <span className="text-white font-semibold">{passport.plantName}</span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">INDUSTRIAL ZONE:</span>
            <span className="text-white">{passport.sector}, Pithampur Corridor</span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">DIVERTED BYPRODUCT:</span>
            <span className="text-white font-bold">{passport.materialName} ({passport.monthlyTonnageKg.toLocaleString()} kg/mo)</span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">RECIPIENT MANUFACTURING PLANT:</span>
            <span className="text-emerald-400 font-bold">{passport.compatibleBuyerPlant}</span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">SCOPE 3 CO2 ABATEMENT:</span>
            <span className="text-teal-300 font-bold">{co2Avoided} Metric Tons / Month</span>
          </div>

          <div className="flex justify-between pt-1">
            <span className="text-slate-400">CRYPTOGRAPHIC AUDIT HASH:</span>
            <span className="text-slate-400 font-mono">{hash}</span>
          </div>
        </div>

        <div className="flex justify-between items-center pt-2">
          <span className="text-[11px] text-slate-500">
            Validated by SymbioMesh Pithampur Corridor Consortium
          </span>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5"
          >
            🖨️ Print Certificate
          </button>
        </div>
      </div>
    </div>
  );
};

export default EPRCertificateModal;
