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
  Mic,
  Volume2,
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
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('ALL');
  const [isVoiceListening, setIsVoiceListening] = useState<boolean>(false);
  const [voiceSpokenStatus, setVoiceSpokenStatus] = useState<string | null>(null);

  const handleVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is supported in Google Chrome, Microsoft Edge and Android browsers.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'hi-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      setIsVoiceListening(true);
      setVoiceSpokenStatus("Listening / बोलिए (उदा. 'अल्युमिनियम', 'फाउंड्री सैंड', 'टेक्सटाइल')...");

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        setIsVoiceListening(false);
        setVoiceSpokenStatus(`सुना गया: "${transcript}"`);

        if (transcript.includes('alu') || transcript.includes('एल्यु') || transcript.includes('अल्मु')) {
          setActiveCategoryFilter('Grade 6061 Aluminum Swarf');
          setVoiceSpokenStatus('✅ Filtered: Grade 6061 Aluminum Swarf');
        } else if (transcript.includes('sand') || transcript.includes('सैंड') || transcript.includes('रेत') || transcript.includes('कास्टिंग')) {
          setActiveCategoryFilter('Spent Foundry Sand');
          setVoiceSpokenStatus('✅ Filtered: Spent Foundry Sand');
        } else if (transcript.includes('tex') || transcript.includes('कपड़ा') || transcript.includes('कॉटन')) {
          setActiveCategoryFilter('Textile Offcuts');
          setVoiceSpokenStatus('✅ Filtered: Textile Offcuts');
        } else if (transcript.includes('saw') || transcript.includes('लकड़ी') || transcript.includes('बुरादा')) {
          setActiveCategoryFilter('Untreated Sawdust');
          setVoiceSpokenStatus('✅ Filtered: Untreated Sawdust');
        } else {
          setActiveCategoryFilter('ALL');
          setVoiceSpokenStatus(`Showing all materials matching: "${transcript}"`);
        }

        setTimeout(() => setVoiceSpokenStatus(null), 4000);
      };

      recognition.onerror = () => {
        setIsVoiceListening(false);
        setVoiceSpokenStatus(null);
      };

      recognition.onend = () => {
        setIsVoiceListening(false);
      };

      recognition.start();
    } catch (err) {
      setIsVoiceListening(false);
      setVoiceSpokenStatus(null);
    }
  };

  const categories = useMemo(() => {
    return ['ALL', ...Array.from(new Set(listings.map(l => l.category)))];
  }, [listings]);

  const filteredListings = useMemo(() => {
    if (activeCategoryFilter === 'ALL') return listings;
    return listings.filter(l => l.category === activeCategoryFilter);
  }, [listings, activeCategoryFilter]);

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
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner - Clean Minimal Swiss Style */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs card-elevated">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Recycled Material Marketplace • Indore–Pithampur
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Buy Recycled Factory Raw Materials & Save Costs
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 max-w-xl">
              Save 30% to 60% by buying verified scrap materials directly from nearby factories instead of costly brand-new raw materials.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-right">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 px-4 py-2.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Available Materials</p>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 font-mono">{listings.length} Types</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 px-4 py-2.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Avg. Delivery Distance</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white font-mono">13.0 km</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout: Catalog + Savings Calculator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sourcing Catalog */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Available Materials from Local Factories
              </h3>
              {voiceSpokenStatus && (
                <span className="text-[11px] font-mono font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 animate-fadeIn">
                  {voiceSpokenStatus}
                </span>
              )}
            </div>
            {/* Category Filter Pills & Kabaad Voice Search Button */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={handleVoiceSearch}
                title="Search materials with Kabaad AI Voice"
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 shadow-xs flex-shrink-0 ${
                  isVoiceListening
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>{isVoiceListening ? 'Listening...' : 'बोलकर खोजें'}</span>
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategoryFilter(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all ${
                    activeCategoryFilter === cat
                      ? 'bg-slate-900 dark:bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat === 'ALL' ? 'All (4)' : cat.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filteredListings.map((item) => {
              const isSelected = item.id === selectedListing?.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedId(item.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition-all duration-200 ${
                    isSelected
                      ? 'border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800/80 shadow-xs ring-1 ring-slate-900/10 dark:ring-white/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-700 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-mono">
                        {item.id}
                      </span>
                      <h4 className="font-bold text-slate-900 dark:text-white">{item.category}</h4>
                    </div>
                    {item.cpcbCertified && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-mono">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        CPCB Safe
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    For: <span className="font-medium text-slate-800 dark:text-slate-200">{item.targetSector}</span>
                  </p>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Factory className="h-3.5 w-3.5 text-slate-400" />
                      <span>{item.sellerPlant}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        {item.sectorLocation} • <strong className="text-slate-700 dark:text-slate-300">{item.distanceKm} km away</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <PackageCheck className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        {item.availableKg.toLocaleString('en-IN')} kg/mo • Moisture {item.moisturePercent}%
                      </span>
                    </div>
                  </div>

                  {item.needsProcessingHub && (
                    <div className="mt-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      FactoryMesh™ Hub Route: +₹{item.processingFeePerKg?.toFixed(2)}/kg idle shredding
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3">
                    <div>
                      <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                        ₹{item.byproductPricePerKg}/kg
                      </span>
                      <span className="ml-1.5 text-xs text-slate-400 line-through">
                        ₹{item.virginPricePerKg}/kg
                      </span>
                    </div>
                    {onSelectForAuction && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectForAuction(item);
                        }}
                        className="rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-emerald-600 dark:hover:bg-emerald-600 text-white px-3 py-1.5 text-xs font-semibold transition"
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
          <div className="sticky top-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs card-elevated">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <Calculator className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {t('buyer.calcTitle', 'Buyer Savings Calculator')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('buyer.calcSub', 'Calculate how much your factory saves on raw materials')}
                </p>
              </div>
            </div>

            {/* Demand Slider (1,000 kg - 25,000 kg) */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="demand-slider"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  {t('buyer.demand', 'Monthly Raw Material Needed')}
                </label>
                <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400 border border-slate-200 dark:border-slate-700">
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
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 dark:bg-slate-800 accent-emerald-600"
              />
              <div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-400">
                <span>1,000 kg</span>
                <span>5,000 kg (Std)</span>
                <span>15,000 kg</span>
                <span>25,000 kg</span>
              </div>
            </div>

            {/* Unit Economics Breakdown */}
            <div className="mt-6 rounded-xl bg-slate-50 dark:bg-slate-950/60 p-4 border border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('buyer.calcTitle', 'Savings Breakdown')}
              </p>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>{t('buyer.virginPrice', 'Market Price for Brand New Material')}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    ₹{economics.virginPrice.toFixed(2)}/kg
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>{t('buyer.scrapPrice', 'Recycled Scrap Material Price')}</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    - ₹{economics.byproductPrice.toFixed(2)}/kg
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5 text-slate-400" />
                    {t('buyer.freight', 'Truck Delivery')} ({selectedListing?.distanceKm} km)
                  </span>
                  <span className="font-semibold text-slate-600 dark:text-slate-300">
                    - ₹{economics.transportCost.toFixed(2)}/kg
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2 font-bold text-slate-900 dark:text-white">
                  <span>{t('buyer.netMargin', 'Net Money Saved Per Kg')}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
                    ₹{economics.netPerKg.toFixed(2)}/kg
                  </span>
                </div>
              </div>
            </div>

            {/* Result Cards - Bento High Contrast Minimal Style */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                  Monthly Net Savings
                </div>
                <p className="mt-1.5 text-2xl font-black font-mono tracking-tight text-emerald-600 dark:text-emerald-400">
                  ₹{economics.monthlySavings.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">per month saved</p>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Leaf className="h-3.5 w-3.5 text-emerald-500" />
                  Annualized Surplus
                </div>
                <p className="mt-1.5 text-2xl font-black font-mono tracking-tight text-slate-900 dark:text-white">
                  ₹{economics.annualSavingsLakhs.toFixed(1)} Lakhs
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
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
