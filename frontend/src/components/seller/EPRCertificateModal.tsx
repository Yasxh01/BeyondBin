'use client';

import React, { useState } from 'react';
import { SymbioMeshAPI } from '../../services/api';
import { EPRCertificateVerificationResponse } from '../../types';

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
  const [verifying, setVerifying] = useState<boolean>(false);
  const [verification, setVerification] = useState<EPRCertificateVerificationResponse | null>(null);

  const hash = verification?.auditHash || `0x7a89b...${passport.id.slice(-6)}`;
  const co2Avoided = ((passport.monthlyTonnageKg * 9.2) / 1000.0).toFixed(1);

  const handleVerifyOnCPCB = async () => {
    setVerifying(true);
    const res = await SymbioMeshAPI.verifyEPR(passport.id);
    setVerification(res);
    setVerifying(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-emerald-500/50 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/20 text-xs font-bold text-emerald-300">
              CPCB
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

        <div className="my-5 space-y-3.5 rounded-xl border border-emerald-500/20 bg-slate-950/70 p-5 font-mono text-xs text-slate-300">
          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">CERTIFICATE ID (प्रमाणपत्र संख्या):</span>
            <span className="font-bold text-emerald-400">{passport.id}</span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">SELLER FACTORY (बेचने वाली फैक्ट्री):</span>
            <span className="font-semibold text-white">{passport.plantName}</span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">INDUSTRIAL ZONE (क्षेत्र):</span>
            <span className="text-white">{passport.sector}, Pithampur Corridor</span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">RECYCLED SCRAP (बेचा गया कबाड़):</span>
            <span className="font-bold text-white">
              {passport.materialName} ({passport.monthlyTonnageKg.toLocaleString()} kg/mo)
            </span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">BUYER FACTORY (खरीदने वाली फैक्ट्री):</span>
            <span className="font-bold text-emerald-400">
              {passport.compatibleBuyerPlant}
            </span>
          </div>

          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">CLEAN AIR SAVED (बचा हुआ प्रदूषण):</span>
            <span className="font-bold text-teal-300">
              {co2Avoided} Metric Tons / Month
            </span>
          </div>

          <div className="flex justify-between pt-1">
            <span className="text-slate-400">DIGITAL SECURITY CODE:</span>
            <span className="font-mono text-slate-400 truncate max-w-[260px]">{hash}</span>
          </div>

          {/* Live CPCB Verification Badge */}
          {verification && (
            <div className="mt-3 p-3 bg-emerald-950/60 border border-emerald-500/50 rounded-lg space-y-1 text-[11px] text-emerald-300">
              <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                <span>🛡️</span> GOVT POLLUTION BOARD VERIFIED (सरकारी मान्यता प्राप्त)
              </div>
              <div>Registration No: <strong>{verification.cpcbRegistrationNo}</strong></div>
              <div>Digital Certificate Verification: #{verification.blockchainBlockNumber}</div>
              <div>Timestamp: {verification.issuedAt}</div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-2 gap-2">
          <button
            type="button"
            onClick={handleVerifyOnCPCB}
            disabled={verifying}
            className="flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-950/40 px-3.5 py-2 text-xs font-semibold text-teal-300 transition hover:bg-teal-900/60 disabled:opacity-50"
          >
            {verifying ? 'Checking Govt Records...' : '🔍 Check Govt Verification (सरकारी रिकॉर्ड में जांचें)'}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
          >
            Print Official Certificate
          </button>
        </div>
      </div>
    </div>
  );
};

export default EPRCertificateModal;
