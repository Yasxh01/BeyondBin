import React, { useState } from 'react';
import Navbar from './components/shared/Navbar';
import SellerDashboard from './components/satakshi_seller/SellerDashboard';
import BuyerDashboard from './components/buyer/BuyerDashboard';
import AuctionRoom from './components/buyer/AuctionRoom';
import TrustWeighStepper from './components/buyer/TrustWeighStepper';
import VoiceAssistant from './components/buyer/VoiceAssistant';
import PCBScanner from './components/shared/PCBScanner';
import CorridorMap from './components/shared/CorridorMap';

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<'seller' | 'buyer' | 'pcb' | 'gis'>('seller');
  const [buyerSubTab, setBuyerSubTab] = useState<'catalog' | 'auction' | 'escrow' | 'voice'>('catalog');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Navbar */}
      <Navbar activeView={activeView} setActiveView={setActiveView} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {activeView === 'seller' && (
          <SellerDashboard onOpenPCBScanner={() => setActiveView('pcb')} />
        )}

        {activeView === 'buyer' && (
          <div className="space-y-6">
            {/* Buyer Sub-Navigation Switcher */}
            <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-900 border border-slate-800 rounded-xl w-fit">
              <button
                onClick={() => setBuyerSubTab('catalog')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  buyerSubTab === 'catalog'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                📦 Feedstock Catalog & Calculator
              </button>

              <button
                onClick={() => setBuyerSubTab('auction')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  buyerSubTab === 'auction'
                    ? 'bg-amber-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                ⚡ Live Spot Auction Room
              </button>

              <button
                onClick={() => setBuyerSubTab('escrow')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  buyerSubTab === 'escrow'
                    ? 'bg-teal-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                ⚖️ Trust-Weigh™ Digital Escrow
              </button>

              <button
                onClick={() => setBuyerSubTab('voice')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  buyerSubTab === 'voice'
                    ? 'bg-purple-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                🎙️ Kabaad-AI Voice Assistant
              </button>
            </div>

            {/* Sub-tab view rendering */}
            {buyerSubTab === 'catalog' && (
              <BuyerDashboard onSelectForAuction={() => setBuyerSubTab('auction')} />
            )}

            {buyerSubTab === 'auction' && (
              <AuctionRoom />
            )}

            {buyerSubTab === 'escrow' && (
              <TrustWeighStepper />
            )}

            {buyerSubTab === 'voice' && (
              <div className="max-w-2xl mx-auto">
                <VoiceAssistant />
              </div>
            )}
          </div>
        )}

        {activeView === 'pcb' && (
          <PCBScanner onClose={() => setActiveView('seller')} />
        )}

        {activeView === 'gis' && (
          <CorridorMap />
        )}
      </main>

      {/* Bottom Corridor Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/60 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div>
            <strong>SYMBIOMESH (सिम्बियो-मेश)</strong> • Built for BUILD 2036 Hackathon (TiE Global Summit, Brilliant Convention Centre, Indore)
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Yash: Backend & ML</span>
            <span>•</span>
            <span>Satakshi: Seller Desk</span>
            <span>•</span>
            <span>Tanisha: Buyer Market & Pitch</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
