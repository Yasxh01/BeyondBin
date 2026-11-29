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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl card-elevated">
        <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200">
              CPCB
            </div>
            <div>
              <h3 className="text-lg font-bold uppercase tracking-wide text-slate-900 dark:text-white">
                Extended Producer Responsibility (EPR) Certificate
              </h3>
              <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Corridor Circularity Proof • CPCB Compliant
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xl font-bold text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="my-5 space-y-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 font-mono text-xs text-slate-700 dark:text-slate-300 shadow-xs">
          <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="text-slate-500 dark:text-slate-400">CERTIFICATE ID:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{passport.id}</span>
          </div>

          <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="text-slate-500 dark:text-slate-400">SELLER FACTORY:</span>
            <span className="font-semibold text-slate-900 dark:text-white">{passport.plantName}</span>
          </div>

          <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="text-slate-500 dark:text-slate-400">INDUSTRIAL ZONE:</span>
            <span className="text-slate-900 dark:text-white">{passport.sector}, Pithampur Corridor</span>
          </div>

          <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="text-slate-500 dark:text-slate-400">RECYCLED SCRAP:</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {passport.materialName} ({passport.monthlyTonnageKg.toLocaleString()} kg/mo)
            </span>
          </div>

          <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="text-slate-500 dark:text-slate-400">BUYER FACTORY:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {passport.compatibleBuyerPlant}
            </span>
          </div>

          <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="text-slate-500 dark:text-slate-400">CLEAN AIR SAVED:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {co2Avoided} Metric Tons / Month
            </span>
          </div>

          <div className="flex justify-between pt-1">
            <span className="text-slate-500 dark:text-slate-400">DIGITAL SECURITY CODE:</span>
            <span className="font-mono text-slate-400 truncate max-w-[260px]">{hash}</span>
          </div>

          {/* Live CPCB Verification Badge */}
          {verification && (
            <div className="mt-3 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-1 text-[11px] text-slate-700 dark:text-slate-300 shadow-xs">
              <div className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> GOVT POLLUTION BOARD VERIFIED (सरकारी मान्यता प्राप्त)
              </div>
              <div>Registration No: <strong className="text-slate-900 dark:text-white">{verification.cpcbRegistrationNo}</strong></div>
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
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 shadow-xs"
          >
            {verifying ? 'Checking Govt Records...' : 'Check Govt Verification (सरकारी रिकॉर्ड में जांचें)'}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 shadow-xs active:scale-95"
          >
            Print Official Certificate
          </button>
        </div>
      </div>
    </div>
  );
};

export default EPRCertificateModal;
