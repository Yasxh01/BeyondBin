'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Unlock,
  RotateCcw,
  Scale,
  ShieldCheck,
  Truck,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import type { EscrowSettlement } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

const STEPS = [
  { step: 1 as const, label: 'Scrap Dispatched', subtext: 'Truck leaves factory', icon: Truck },
  { step: 2 as const, label: 'Weighbridge Scanned', subtext: 'Weight verified on scale', icon: Scale },
  { step: 3 as const, label: 'Payment Released', subtext: 'Instant bank payout', icon: Unlock },
];

interface TrustWeighStepperProps {
  apiBaseUrl?: string;
}

export default function TrustWeighStepper({
  apiBaseUrl = 'http://localhost:8000',
}: TrustWeighStepperProps) {
  const { t } = useLanguage();
  const [escrow, setEscrow] = useState<EscrowSettlement>({
    lotId: 'LOT-PTH-402',
    sellerName: 'Malwa Auto Castings Ltd.',
    buyerName: 'Indore EcoAlloys Re-Melting',
    declaredKg: 5000,
    weighbridgeKg: 4977,
    ratePerKg: 8.5,
    commissionRate: 0.05,
    step: 1,
  });

  const [weightInput, setWeightInput] = useState<string>('4977');
  const [loading, setLoading] = useState<boolean>(false);

  const financials = useMemo(() => {
    const settledKg =
      escrow.step >= 2 && escrow.weighbridgeKg
        ? escrow.weighbridgeKg
        : escrow.declaredKg;
    const grossTotal = settledKg * escrow.ratePerKg;
    const platformFee = grossTotal * escrow.commissionRate;
    const netSellerPayout = grossTotal - platformFee;
    return { settledKg, grossTotal, platformFee, netSellerPayout };
  }, [escrow]);

  const handleScanWeighbridge = () => {
    const parsedKg = Math.max(100, Number(weightInput) || escrow.declaredKg);
    setEscrow((prev) => ({
      ...prev,
      weighbridgeKg: parsedKg,
      step: 2,
    }));
  };

  const handleReleaseEscrow = async () => {
    setLoading(true);
    let txRef = `ESC-PTH-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const res = await fetch(`${apiBaseUrl}/api/v1/escrow/weighbridge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lot_id: escrow.lotId,
          weighbridge_kg: escrow.weighbridgeKg ?? escrow.declaredKg,
          rate_per_kg: escrow.ratePerKg,
          buyer_name: escrow.buyerName,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.transactionRef || data?.transaction_ref) {
          txRef = data.transactionRef || data.transaction_ref;
        }
      }
    } catch (err) {
      console.warn("Using offline simulated transaction reference:", err);
    } finally {
      setEscrow((prev) => ({
        ...prev,
        step: 3,
        transactionRef: txRef,
      }));
      setLoading(false);
    }
  };

  const resetDemo = () => {
    setWeightInput('4977');
    setEscrow((prev) => ({
      ...prev,
      weighbridgeKg: 4977,
      step: 1,
      transactionRef: undefined,
    }));
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6 animate-fadeIn">
      
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-bold text-lg">
            <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                {t('escrow.title', 'Safe Pay: Weigh on Scale & Get Paid Instantly')}
              </h3>
              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                Automatic Bank Transfer
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t('escrow.sub', 'Zero payment risk: Money is safely held and released to the seller the moment the truck weight is confirmed on the scale.')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetDemo}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 transition active:scale-95 shadow-xs"
        >
          <RotateCcw className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          Reset Stepper
        </button>
      </div>

      {/* 3-Step Interactive Progress Stepper */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {STEPS.map(({ step, label, subtext, icon: Icon }) => {
          const completed = escrow.step > step || (step === 3 && escrow.step === 3);
          const active = escrow.step === step && escrow.step < 3;
          
          return (
            <div
              key={step}
              onClick={() => setEscrow((prev) => ({ ...prev, step }))}
              className={`relative flex items-center gap-3 rounded-2xl border p-4 transition-all cursor-pointer ${
                completed
                  ? 'border-slate-300 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/60 text-slate-900 dark:text-white'
                  : active
                  ? 'border-emerald-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs ring-2 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 hover:border-slate-300'
              }`}
            >
              <div
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition ${
                  completed
                    ? 'bg-emerald-600 text-white font-bold'
                    : active
                    ? 'bg-slate-900 dark:bg-slate-800 text-white font-bold shadow-sm'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {completed ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <Icon className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0">
                <span className="block text-xs font-bold text-slate-900 dark:text-white truncate">
                  {step}. {label}
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {subtext}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Panel & Settlement Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        
        {/* Left Action Box */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-5 lg:col-span-7 flex flex-col justify-between space-y-4">
          
          {/* STEP 1: Record Weighbridge Ticket */}
          {escrow.step === 1 && (
            <div className="space-y-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold block mb-1">
                  Step 2 • Automated Scale Verification
                </span>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  Enter Certified Weighbridge Scale Reading
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Truck arrived at Pithampur Sector 1 electronic scale. Declared weight: <strong className="text-slate-900 dark:text-white">{escrow.declaredKg.toLocaleString('en-IN')} kg</strong> at ₹{escrow.ratePerKg.toFixed(2)}/kg.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="relative">
                  <input
                    type="number"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    className="w-40 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                    placeholder="Actual kg"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-semibold">
                    kg
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleScanWeighbridge}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition active:scale-95"
                >
                  <span>Scan & Verify Weight</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <Scale className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <span>Connected to Pithampur Weighbridge Scale #04. Tolerance variance: -23 kg (0.46% acceptable).</span>
              </div>
            </div>
          )}

          {/* STEP 2: Authorize Release */}
          {escrow.step === 2 && (
            <div className="space-y-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold block mb-1">
                  Step 3 • Escrow Disbursement
                </span>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  Weighbridge Verified • Release Funds
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Scale confirmed <strong className="text-slate-900 dark:text-white">{financials.settledKg.toLocaleString('en-IN')} kg</strong>. Disburse payment directly to seller's bank account after 5% platform fee.
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleReleaseEscrow}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-6 py-3 text-xs font-bold text-white shadow-sm transition active:scale-95 disabled:opacity-50"
                >
                  <Unlock className="h-4 w-4" />
                  <span>{loading ? 'Disbursing Funds...' : 'Authorize Instant Escrow Payout'}</span>
                </button>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300 flex items-center gap-2 shadow-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <span>Smart contract locks payment until both buyer and seller weighbridge receipts match.</span>
              </div>
            </div>
          )}

          {/* STEP 3: Complete / Settled */}
          {escrow.step === 3 && (
            <div className="space-y-3 py-2">
              <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Escrow Payment Released!</h4>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">Instant NEFT/RTGS settlement completed</p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-1.5 text-xs shadow-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Transaction Reference:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{escrow.transactionRef || 'ESC-PTH-928174'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Paid to Seller:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    ₹{financials.netSellerPayout.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Recipient Account:</span>
                  <span className="text-slate-700 dark:text-slate-300">Malwa Auto Castings (HDFC •••• 4012)</span>
                </div>
              </div>

              <button
                onClick={resetDemo}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold"
              >
                &larr; Simulate Another Shipment
              </button>
            </div>
          )}
        </div>

        {/* Right Financial Settlement Summary */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-5 lg:col-span-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Settlement Summary
              </span>
              <span className="text-[10px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded">
                5% Commission
              </span>
            </div>

            <div className="space-y-2.5 pt-3 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>
                  Gross Weight ({financials.settledKg.toLocaleString('en-IN')} kg)
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  ₹{financials.grossTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>SYMBIOMESH Platform Fee (5%)</span>
                <span className="font-bold font-mono text-slate-700 dark:text-slate-300">
                  - ₹{financials.platformFee.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Rate per Kg</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">₹{escrow.ratePerKg.toFixed(2)}/kg</span>
              </div>

              <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-800 items-baseline">
                <span className="text-xs font-bold text-slate-900 dark:text-white">Net Seller Payout:</span>
                <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                  ₹{financials.netSellerPayout.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 flex items-center justify-between shadow-sm">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              Weighbridge Verified
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">100% Guaranteed</span>
          </div>

        </div>

      </div>

    </div>
  );
}
