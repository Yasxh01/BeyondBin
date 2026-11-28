import React, { useState } from 'react';
import { SymbioMeshAPI } from '../../services/api';
import { EscrowSettlementResponse } from '../../types';

export const TrustWeighStepper: React.FC = () => {
  const [grossWeight, setGrossWeight] = useState(14500); // Truck + Scrap (kg)
  const [tareWeight, setTareWeight] = useState(10000);   // Empty Truck (kg)
  const [loading, setLoading] = useState(false);
  const [settlement, setSettlement] = useState<EscrowSettlementResponse | null>(null);

  const netWeight = Math.max(grossWeight - tareWeight, 0);

  const handleVerifyAndRelease = async () => {
    setLoading(true);
    const res = await SymbioMeshAPI.releaseEscrow({
      lotId: 'lot-804',
      grossWeightKg: grossWeight,
      tareWeightKg: tareWeight,
      buyerPlantName: 'Indore EcoAlloys Re-Melting'
    });
    setSettlement(res);
    setLoading(false);
  };

  return (
    <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-md text-xs font-semibold uppercase tracking-wider mb-2">
          <span>⚖️</span> Trust-Weigh Digital Escrow Settlement
        </div>
        <h2 className="text-xl font-bold text-white">Dual Weighbridge Telemetry & Instant Seller Payout</h2>
        <p className="text-xs text-slate-400">Eliminating fraud through calibrated weighbridge IoT slip verification</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Verification Inputs */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-4">
          <h4 className="text-sm font-bold text-white">Weighbridge Telemetry Readings</h4>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Truck Gross Weight (Loaded at Pithampur Gate 3)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={grossWeight}
                onChange={e => setGrossWeight(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-sm focus:border-emerald-500 outline-none"
              />
              <span className="text-xs text-slate-400">kg</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Truck Tare Weight (Empty vehicle unladen weight)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={tareWeight}
                onChange={e => setTareWeight(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-sm focus:border-emerald-500 outline-none"
              />
              <span className="text-xs text-slate-400">kg</span>
            </div>
          </div>

          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex justify-between items-center text-xs">
            <span className="text-slate-400">Net Scrap Material Weight:</span>
            <span className="text-emerald-400 font-mono font-bold text-base">{netWeight.toLocaleString()} kg</span>
          </div>

          <button
            onClick={handleVerifyAndRelease}
            disabled={loading || netWeight <= 0}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-900/40 transition text-sm disabled:opacity-50"
          >
            {loading ? 'Verifying Slip...' : 'Verify Weighbridge Slip & Release Escrow'}
          </button>
        </div>

        {/* Settlement Summary */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-white mb-4">Escrow Settlement Breakdown</h4>
            
            {settlement ? (
              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between text-slate-400 border-b border-slate-800 pb-2">
                  <span>ESCROW STATUS:</span>
                  <span className="text-emerald-400 font-bold">{settlement.status}</span>
                </div>
                <div className="flex justify-between text-slate-400 border-b border-slate-800 pb-2">
                  <span>CERTIFIED NET WEIGHT:</span>
                  <span className="text-white">{settlement.netWeightKg.toLocaleString()} kg</span>
                </div>
                <div className="flex justify-between text-slate-400 border-b border-slate-800 pb-2">
                  <span>GROSS CONTRACT PAYOUT:</span>
                  <span className="text-white">₹{settlement.grossPayoutRupees.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-400 border-b border-slate-800 pb-2">
                  <span>PLATFORM CONCIERGE FEE (5%):</span>
                  <span className="text-amber-400">₹{settlement.platformFeeRupees.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm font-bold pt-2">
                  <span className="text-white">NET SELLER DISBURSEMENT:</span>
                  <span className="text-emerald-400 text-base">₹{settlement.netSellerDisbursementRupees.toLocaleString()}</span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 space-y-2 py-8 text-center">
                <p>⚡ Escrow funds (₹36,000) currently locked in SymbioMesh Smart Contract.</p>
                <p>Click "Verify Weighbridge Slip & Release Escrow" to disburse funds to Malwa Auto Castings.</p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-500">
            Smart contract automated by Pithampur Industrial Corridor Escrow Protocol.
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrustWeighStepper;
