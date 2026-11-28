import React from 'react';

interface NavbarProps {
  activeView: 'seller' | 'buyer' | 'pcb' | 'gis';
  setActiveView: (view: 'seller' | 'buyer' | 'pcb' | 'gis') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeView, setActiveView }) => {
  return (
    <nav className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg shadow-emerald-500/20">
            SM
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white tracking-tight">SYMBIOMESH</h1>
              <span className="text-sm font-semibold text-emerald-400 font-mono">सिम्बियो-मेश</span>
            </div>
            <p className="text-[11px] text-slate-400">Indore-Pithampur Industrial Symbiosis & Circular Economy</p>
          </div>
        </div>

        {/* View Switcher Navigation */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveView('seller')}
            className={`px-3.5 py-2 rounded-lg transition ${
              activeView === 'seller'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🏭 Seller Desk (Satakshi)
          </button>

          <button
            onClick={() => setActiveView('buyer')}
            className={`px-3.5 py-2 rounded-lg transition ${
              activeView === 'buyer'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🛒 Buyer Market (Tanisha)
          </button>

          <button
            onClick={() => setActiveView('pcb')}
            className={`px-3.5 py-2 rounded-lg transition ${
              activeView === 'pcb'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🔬 Micro-Salvage PCB (Yash)
          </button>

          <button
            onClick={() => setActiveView('gis')}
            className={`px-3.5 py-2 rounded-lg transition ${
              activeView === 'gis'
                ? 'bg-teal-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🗺️ Corridor GIS
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
