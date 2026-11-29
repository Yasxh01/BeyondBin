'use client';

import React, { useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Factory,
  Leaf,
  MapPin,
  PackageCheck,
  TrendingUp,
  Truck,
} from 'lucide-react';
import type { ByproductListing } from '@/types/symbiomesh';
import { useLanguage } from '../../context/LanguageContext';

const DEFAULT_LISTINGS: ByproductListing[] = [
  {
    id: 'SYM-TEX-01',
    sellerPlant: 'Malwa Spinners Pvt. Ltd.',
    sectorLocation: 'Pithampur Sector 2',
    category: 'Textile Offcuts',
    targetSector: 'Acoustic Insulation Panels',
    availableKg: 5000,
    byproductPricePerKg: 8,
    virginPricePerKg: 20,
    transportPerKg: 3,
    distanceKm: 14,
    moisturePercent: 4.2,
    cpcbCertified: true,
  },
  {
    id: 'SYM-ALU-02',
    sellerPlant: 'Narmada Auto Ancillaries',
    sectorLocation: 'Pithampur Sector 1',
    category: 'Grade 6061 Aluminum Swarf',
    targetSector: 'Secondary Die-Cast Ingots',
    availableKg: 12000,
    byproductPricePerKg: 8,
    virginPricePerKg: 20,
    transportPerKg: 3,
    distanceKm: 9,
    moisturePercent: 1.5,
    cpcbCertified: true,
    needsProcessingHub: true,
    processingFeePerKg: 2,
  },
  {
    id: 'SYM-FND-03',
    sellerPlant: 'Indore Precision Castings',
    sectorLocation: 'Sanwer Road Industrial Area',
    category: 'Spent Foundry Sand',
    targetSector: 'Ready-Mix Concrete Blocks',
    availableKg: 22000,
    byproductPricePerKg: 8,
    virginPricePerKg: 20,
    transportPerKg: 3,
    distanceKm: 18,
    moisturePercent: 3.0,
    cpcbCertified: true,
  },
  {
    id: 'SYM-SAW-04',
    sellerPlant: 'Vindhya Timber & Crates',
    sectorLocation: 'Pithampur Sector 3',
    category: 'Untreated Sawdust',
    targetSector: 'Particleboard Furniture',
    availableKg: 8500,
    byproductPricePerKg: 8,
    virginPricePerKg: 20,
    transportPerKg: 3,
    distanceKm: 11,
    moisturePercent: 6.8,
    cpcbCertified: true,
  },
];

interface BuyerDashboardProps {
  listings?: ByproductListing[];
  onSelectForAuction?: (listing: ByproductListing) => void;
}

export default function BuyerDashboard({
  listings = DEFAULT_LISTINGS,
  onSelectForAuction,
}: BuyerDashboardProps) {
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState<string>(listings[0]?.id ?? '');
  const [demandKg, setDemandKg] = useState<number>(5000);

  const selectedListing = useMemo(
    () => listings.find((item) => item.id === selectedId) ?? listings[0],
    [listings, selectedId]
  );

  const economics = useMemo(() => {
    const virginPrice = selectedListing?.virginPricePerKg ?? 20;
    const byproductPrice = selectedListing?.byproductPricePerKg ?? 8;
    const transportCost = selectedListing?.transportPerKg ?? 3;
    const netPerKg = virginPrice - byproductPrice - transportCost; // ₹9.00/kg baseline
    const monthlySavings = demandKg * netPerKg;
    const annualSavingsLakhs = (monthlySavings * 12) / 100000;
    const co2eTonnesAvoided = Number(((demandKg * 1.42) / 1000).toFixed(1));

    return {
      virginPrice,
      byproductPrice,
      transportCost,
      netPerKg,
      monthlySavings,
      annualSavingsLakhs,
      co2eTonnesAvoided,
    };
  }, [demandKg, selectedListing]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/60 p-6 text-white shadow-xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
              <Factory className="h-3.5 w-3.5" />
              Recycled Material Marketplace • Indore–Pithampur
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
              Buy Recycled Factory Raw Materials & Save Costs
            </h2>
            <p className="mt-1 text-xs text-slate-300 max-w-xl">
              Save 30% to 60% by buying verified scrap materials directly from nearby factories instead of costly brand-new raw materials.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-right">
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 px-4 py-2.5">
              <p className="text-xs text-slate-400">Available Materials</p>
              <p className="text-xl font-bold text-emerald-400">{listings.length} Types</p>
            </div>
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 px-4 py-2.5">
              <p className="text-xs text-slate-400">Avg. Delivery Distance</p>
              <p className="text-xl font-bold text-teal-300">13.0 km</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout: Catalog + Savings Calculator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sourcing Catalog */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">
              Available Materials from Local Factories
            </h3>
            <span className="text-xs font-medium text-slate-400">
              Click any item to calculate your savings
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {listings.map((item) => {
              const isSelected = item.id === selectedListing?.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedId(item.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/50 shadow-md ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-white hover:border-teal-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                        {item.id}
                      </span>
                      <h4 className="font-bold text-slate-900">{item.category}</h4>
                    </div>
                    {item.cpcbCertified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" />
                        CPCB Safe
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-slate-600">
                    For: <span className="font-medium text-slate-800">{item.targetSector}</span>
                  </p>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Factory className="h-3.5 w-3.5 text-slate-400" />
                      <span>{item.sellerPlant}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-amber-500" />
                      <span>
                        {item.sectorLocation} • <strong>{item.distanceKm} km away</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <PackageCheck className="h-3.5 w-3.5 text-teal-600" />
                      <span>
                        {item.availableKg.toLocaleString('en-IN')} kg/mo • Moisture {item.moisturePercent}%
                      </span>
                    </div>
                  </div>

                  {item.needsProcessingHub && (
                    <div className="mt-2.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200">
                      FactoryMesh™ Hub Route: +₹{item.processingFeePerKg?.toFixed(2)}/kg idle shredding
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div>
                      <span className="text-lg font-bold text-emerald-700">
                        ₹{item.byproductPricePerKg}/kg
                      </span>
                      <span className="ml-1.5 text-xs text-slate-400 line-through">
                        ₹{item.virginPricePerKg}/kg virgin
                      </span>
                    </div>
                    {onSelectForAuction && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectForAuction(item);
                        }}
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                      >
                        Bid in Auction
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Corporate Savings & Surplus Calculator */}
        <div className="lg:col-span-5">
          <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Calculator className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {t('buyer.calcTitle', 'Buyer Savings Calculator')}
                </h3>
                <p className="text-xs text-slate-500">
                  {t('buyer.calcSub', 'Calculate how much your factory saves on raw materials')}
                </p>
              </div>
            </div>

            {/* Demand Slider (1,000 kg - 25,000 kg) */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="demand-slider"
                  className="text-sm font-medium text-slate-700"
                >
                  {t('buyer.demand', 'Monthly Raw Material Needed')}
                </label>
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200">
                  {demandKg.toLocaleString('en-IN')} kg / mo
                </span>
              </div>
              <input
                id="demand-slider"
                type="range"
                min={1000}
                max={25000}
                step={500}
                value={demandKg}
                onChange={(e) => setDemandKg(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-600"
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-400">
                <span>1,000 kg</span>
                <span>5,000 kg (Std)</span>
                <span>15,000 kg</span>
                <span>25,000 kg</span>
              </div>
            </div>

            {/* Unit Economics Breakdown */}
            <div className="mt-6 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/80">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {t('buyer.calcTitle', 'Savings Breakdown')}
              </p>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>{t('buyer.virginPrice', 'Market Price for Brand New Material')}</span>
                  <span className="font-semibold text-slate-900">
                    ₹{economics.virginPrice.toFixed(2)}/kg
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{t('buyer.scrapPrice', 'Recycled Scrap Material Price')}</span>
                  <span className="font-semibold text-emerald-700">
                    - ₹{economics.byproductPrice.toFixed(2)}/kg
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5 text-slate-400" />
                    {t('buyer.freight', 'Truck Delivery')} ({selectedListing?.distanceKm} km)
                  </span>
                  <span className="font-semibold text-amber-700">
                    - ₹{economics.transportCost.toFixed(2)}/kg
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                  <span>{t('buyer.netMargin', 'Net Money Saved Per Kg')}</span>
                  <span className="text-emerald-700">
                    ₹{economics.netPerKg.toFixed(2)}/kg
                  </span>
                </div>
              </div>
            </div>

            {/* Result Cards */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-600 p-4 text-white shadow-sm">
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-100">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Monthly Net Savings
                </div>
                <p className="mt-1 text-2xl font-extrabold">
                  ₹{economics.monthlySavings.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-emerald-100">per month</p>
              </div>

              <div className="rounded-xl bg-teal-900 p-4 text-white shadow-sm">
                <div className="flex items-center gap-1.5 text-xs font-medium text-teal-200">
                  <Leaf className="h-3.5 w-3.5" />
                  Annualized Surplus
                </div>
                <p className="mt-1 text-2xl font-extrabold">
                  ₹{economics.annualSavingsLakhs.toFixed(1)} Lakhs
                </p>
                <p className="text-[11px] text-teal-200">
                  {economics.co2eTonnesAvoided} MT CO₂e offset/mo
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
