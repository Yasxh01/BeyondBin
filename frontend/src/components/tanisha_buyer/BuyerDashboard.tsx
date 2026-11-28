import React, { useState } from 'react';
import AuctionRoom from './AuctionRoom';
import TrustWeighStepper from './TrustWeighStepper';
import VoiceAssistant from './VoiceAssistant';

export const BuyerDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'listings' | 'auction' | 'escrow'>('listings');
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);

  // Interactive Savings Calculator state
  const [calcTonnage, setCalcTonnage] = useState(5000);
  const [calcVirginPrice, setCalcVirginPrice] = useState(210); // ₹210/kg virgin aluminum ingots
  const [calcScrapPrice, setCalcScrapPrice] = useState(65);   // ₹65/kg secondary scrap swarf
  
  const virginCost = calcTonnage * calcVirginPrice;
  const scrapCost = calcTonnage * calcScrapPrice;
  const netSavings = virginCost - scrapCost;
  const savingsPct = Math.round((netSavings / virginCost) * 100);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-blue-500/30 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
              Buyer Marketplace & Sourcing Portal (Owner: Tanisha)
            </div>
            <h2 className="text-2xl font-bold text-white">Indore EcoAlloys Re-Melting — Procurement Terminal</h2>
            <p className="text-sm text-slate-400">Sanwer Road Industrial Zone • Secondary Foundry License: IND-REC-901</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('listings')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                activeTab === 'listings' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              📦 Available Feedstock
            </button>
            <button
              onClick={() => setActiveTab('auction')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                activeTab === 'auction' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              ⚡ Live Scrap Auction
            </button>
            <button
              onClick={() => setActiveTab('escrow')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                activeTab === 'escrow' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              ⚖️ Trust-Weigh Escrow
            </button>
            <button
              onClick={() => setIsVoiceOpen(true)}
              className="px-3 py-2 bg-purple-600/30 hover:bg-purple-600/50 text-purple-300 border border-purple-500/30 rounded-xl text-sm font-semibold transition flex items-center gap-1.5"
            >
              🎙️ Voice Assistant
            </button>
          </div>
        </div>
      </div>

      {/* Tab 1: Listings & Calculator */}
      {activeTab === 'listings' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Marketplace Byproduct Listings */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">Verified Industrial Lots Ready for Dispatch</h3>
              <span className="text-xs text-slate-400">Showing 3 active corridor offers</span>
            </div>

            <div className="space-y-3">
              {/* Lot 1 */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-blue-500/50 transition">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">Grade 6061 Aluminum Swarf</span>
                      <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded">96.5% Purity</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">Origin: Malwa Auto Castings Ltd (Pithampur Sec 1 • 14.2 km)</p>
                    <div className="text-xs text-slate-300 mt-2 space-x-3">
                      <span>Available: <strong>4,500 kg</strong></span>
                      <span>Moisture: <strong>2.1%</strong></span>
                      <span>Delivery: <strong>Within 4 hours</strong></span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Contract Rate</div>
                    <div className="text-xl font-black text-blue-400">₹65.00 <span className="text-xs text-slate-400 font-normal">/kg</span></div>
                    <button
                      onClick={() => setActiveTab('auction')}
                      className="mt-2 text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition"
                    >
                      Bid in Auction →
                    </button>
                  </div>
                </div>
              </div>

              {/* Lot 2 */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-blue-500/50 transition">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">Cotton-Poly Fabric Offcuts</span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs rounded">Dry Bale</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">Origin: Indore Denim Weaving Mills (Pithampur Sec 2 • 8.0 km)</p>
                    <div className="text-xs text-slate-300 mt-2 space-x-3">
                      <span>Available: <strong>6,000 kg</strong></span>
                      <span>Moisture: <strong>5.4%</strong></span>
                      <span>Ideal for: <strong>EcoPanel Acoustic Felts</strong></span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Contract Rate</div>
                    <div className="text-xl font-black text-emerald-400">₹9.50 <span className="text-xs text-slate-400 font-normal">/kg</span></div>
                    <button
                      onClick={() => setActiveTab('escrow')}
                      className="mt-2 text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg transition"
                    >
                      Instant Purchase →
                    </button>
                  </div>
                </div>
              </div>

              {/* Lot 3 */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-blue-500/50 transition">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">Spent Silica Foundry Sand</span>
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-xs rounded">AFS 55 Grain</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">Origin: Shree Ram Foundries & Steel (Pithampur Sec 3 • 22.5 km)</p>
                    <div className="text-xs text-slate-300 mt-2 space-x-3">
                      <span>Available: <strong>12,500 kg</strong></span>
                      <span>Moisture: <strong>3.0%</strong></span>
                      <span>Ideal for: <strong>Green Cement Paver Blocks</strong></span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Contract Rate</div>
                    <div className="text-xl font-black text-amber-400">₹2.80 <span className="text-xs text-slate-400 font-normal">/kg</span></div>
                    <button
                      onClick={() => setActiveTab('escrow')}
                      className="mt-2 text-xs px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-medium rounded-lg transition"
                    >
                      Instant Purchase →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Savings Calculator */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl h-fit">
            <h3 className="text-base font-bold text-white mb-1">Interactive Raw Material Savings Calculator</h3>
            <p className="text-xs text-slate-400 mb-4">Compare virgin raw material price against secondary corridor scrap</p>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Monthly Feedstock Volume: <strong>{calcTonnage.toLocaleString()} kg</strong></label>
                <input
                  type="range"
                  min="500"
                  max="20000"
                  step="500"
                  value={calcTonnage}
                  onChange={e => setCalcTonnage(parseInt(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Virgin Commodity Market Price: <strong>₹{calcVirginPrice}/kg</strong></label>
                <input
                  type="range"
                  min="100"
                  max="350"
                  step="5"
                  value={calcVirginPrice}
                  onChange={e => setCalcVirginPrice(parseInt(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">SymbioMesh Corridor Rate: <strong>₹{calcScrapPrice}/kg</strong></label>
                <input
                  type="range"
                  min="20"
                  max="120"
                  step="5"
                  value={calcScrapPrice}
                  onChange={e => setCalcScrapPrice(parseInt(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-2">
                <div className="flex justify-between text-slate-400">
                  <span>Virgin Ingot Procurement:</span>
                  <span className="text-rose-400 font-mono">₹{virginCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Corridor Feedstock Sourcing:</span>
                  <span className="text-emerald-400 font-mono">₹{scrapCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm font-bold pt-2 border-t border-slate-800">
                  <span className="text-white">Net Monthly Cash Saved:</span>
                  <span className="text-emerald-400 text-lg">₹{netSavings.toLocaleString()} ({savingsPct}%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Live Auction Room */}
      {activeTab === 'auction' && (
        <AuctionRoom />
      )}

      {/* Tab 3: Trust-Weigh Escrow */}
      {activeTab === 'escrow' && (
        <TrustWeighStepper />
      )}

      {/* Voice Assistant Modal */}
      {isVoiceOpen && (
        <VoiceAssistant onClose={() => setIsVoiceOpen(false)} />
      )}
    </div>
  );
};

export default BuyerDashboard;
