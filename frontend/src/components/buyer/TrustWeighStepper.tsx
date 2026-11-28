'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  LockOpen,
  RotateCcw,
  Scale,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import type { EscrowSettlement } from '@/types/symbiomesh';

const STEPS = [
  { step: 1 as const, label: 'Scrap Dispatched', icon: Truck },
  { step: 2 as const, label: 'Weighbridge Scanned', icon: Scale },
  { step: 3 as const, label: 'Escrow Released', icon: LockOpen },
];

interface TrustWeighStepperProps {
  apiBaseUrl?: string;
}

export default function TrustWeighStepper({
  apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000',
}: TrustWeighStepperProps) {
  const [escrow, setEscrow] = useState<EscrowSettlement>({
    lotId: 'LOT-PTH-402',
    sellerName: 'Malwa Spinners Pvt. Ltd.',
    buyerName: 'Malwa Acoustic Panels',
    declaredKg: 5000,
    weighbridgeKg: 4980,
    ratePerKg: 8.5,
    commissionRate: 0.05,
    step: 1,
  });

  const [weightInput, setWeightInput] = useState<string>('4980');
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
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.transaction_ref) txRef = data.transaction_ref;
      }
    } catch {
      // Standalone demo fallback when backend is offline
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
    setWeightInput('4980');
    setEscrow((prev) => ({
      ...prev,
      weighbridgeKg: 4980,
      step: 1,
      transactionRef: undefined,
    }));
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Trust-Weigh™ Digital Escrow Settlement
            </h3>
            <p className="text-xs text-slate-500">
              {escrow.lotId} • {escrow.sellerName} → {escrow.buyerName}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetDemo}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Stepper
        </button>
      </div>

      {/* 3-Step Visual Progress Stepper */}
      <div className="mt-6 grid grid-cols-3 gap-2">
        {STEPS.map(({ step, label, icon: Icon }) => {
          const completed = escrow.step > step || (step === 3 && escrow.step === 3);
          const active = escrow.step === step && escrow.step < 3;
          return (
            <div
              key={step}
              className={`relative flex flex-col items-center rounded-xl border p-3 text-center transition ${
                completed
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : active
                    ? 'border-teal-500 bg-teal-50 text-teal-900 ring-2 ring-teal-500/20'
                    : 'border-slate-200 bg-slate-50 text-slate-400'
              }`}
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full ${
                  completed
                    ? 'bg-emerald-600 text-white'
                    : active
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-200 text-slate-500'
                }`}
              >
                {completed ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <span className="mt-2 text-xs font-bold">
                {step}. {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Action Panel & Commission Breakdown */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 md:col-span-7">
          {escrow.step === 1 && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">
                Step 2: Record Pithampur Weighbridge Ticket
              </p>
              <p className="text-xs text-slate-600">
                Declared dispatch weight: <strong>{escrow.declaredKg.toLocaleString('en-IN')} kg</strong> at ₹{escrow.ratePerKg.toFixed(2)}/kg.
              </p>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="w-36 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-teal-500 focus:outline-none"
                  placeholder="Actual kg"
                />
                <button
                  type="button"
                  onClick={handleScanWeighbridge}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
                >
                  Scan Weighbridge
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {escrow.step === 2 && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">
                Step 3: Authorize Automated Escrow Release
              </p>
              <p className="text-xs text-slate-600">
                Weighbridge verified <strong>{financials.settledKg.toLocaleString('en-IN')} kg</strong>. Release net payout to seller after 5% SYMBIOMESH commission.
              </p>
              <button
                type="button"
                disabled={loading}
                onClick={handleReleaseEscrow}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                <LockOpen className="h-4 w-4" />
                {loading ? 'Releasing Funds...' : 'Release Escrow Payout'}
              </button>
            </div>
          )}

          {escrow.step === 3 && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
                <p className="text-sm font-bold">Escrow Settled & Verified</p>
              </div>
              <p className="text-xs text-slate-600">
                Reference: <strong className="font-mono">{escrow.transactionRef}</strong>
              </p>
              <p className="text-xs text-emerald-800">
                ₹{financials.netSellerPayout.toLocaleString('en-IN', { maximumFractionDigits: 2 })} transferred to {escrow.sellerName}.
              </p>
            </div>
          )}
        </div>

        {/* 5% Commission Settlement Summary */}
        <div className="space-y-2 rounded-xl border border-slate-200 p-4 text-sm md:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Settlement Summary
          </p>
          <div className="flex justify-between text-slate-600">
            <span>Gross ({financials.settledKg.toLocaleString('en-IN')} kg)</span>
            <span className="font-semibold text-slate-900">
              ₹{financials.grossTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between text-amber-700">
            <span>SYMBIOMESH Fee (5%)</span>
            <span className="font-semibold">
              - ₹{financials.platformFee.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-emerald-700">
            <span>Net Seller Payout</span>
            <span>
              ₹{financials.netSellerPayout.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
