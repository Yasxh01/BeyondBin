import React, { useState, useEffect } from 'react';
import { SymbioMeshAPI } from '../../services/api';

export const AuctionRoom: React.FC = () => {
  const [secondsRemaining, setSecondsRemaining] = useState(245);
  const [currentHighestBid, setCurrentHighestBid] = useState(9.50);
  const [leadingBidder, setLeadingBidder] = useState('Indore EcoAlloys Foundry');
  const [userBid, setUserBid] = useState('9.80');
  const [bidHistory, setBidHistory] = useState([
    { bidder: 'Indore EcoAlloys Foundry', amount: 9.50, time: '2 mins ago' },
    { bidder: 'Pithampur Smelters Ltd', amount: 9.20, time: '5 mins ago' },
    { bidder: 'Malwa Casting Works', amount: 8.90, time: '8 mins ago' }
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    const bidAmount = parseFloat(userBid);
    if (isNaN(bidAmount) || bidAmount <= currentHighestBid) {
      alert(`Bid must be greater than current highest bid of ₹${currentHighestBid.toFixed(2)}/kg`);
      return;
    }

    setIsSubmitting(true);
    const res = await SymbioMeshAPI.submitBid({
      lotId: 'lot-804',
      bidderName: 'Indore EcoAlloys Procurement Team',
      plantSector: 'Sanwer Road Area',
      amountPerKg: bidAmount
    });

    setCurrentHighestBid(res.highestBidPerKg);
    setLeadingBidder(res.leadingBidder);
    setBidHistory(prev => [
      { bidder: res.leadingBidder, amount: res.highestBidPerKg, time: 'Just now' },
      ...prev
    ]);
    setUserBid((res.highestBidPerKg + 0.30).toFixed(2));
    setIsSubmitting(false);
  };

  return (
    <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header with Countdown */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-md text-xs font-semibold uppercase tracking-wider mb-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            Live Reverse Scrap Auction (Lot #LOT-804)
          </div>
          <h2 className="text-xl font-bold text-white">4,500 kg High-Grade 6061 Aluminum Swarf</h2>
          <p className="text-xs text-slate-400">Seller: Malwa Auto Castings Ltd (Pithampur Sec 1) • Reserve: ₹8.00/kg</p>
        </div>

        <div className="bg-slate-950 border border-amber-500/40 rounded-xl px-5 py-3 text-center">
          <span className="text-[11px] text-slate-400 uppercase font-semibold">Time Remaining</span>
          <div className="text-2xl font-mono font-bold text-amber-400 tracking-wider">
            {formatTime(secondsRemaining)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Current Bid & Bidding Box */}
        <div className="space-y-4">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 text-center">
            <span className="text-xs text-slate-400 uppercase font-medium">Leading Spot Bid</span>
            <div className="text-4xl font-black text-amber-400 my-2">
              ₹{currentHighestBid.toFixed(2)} <span className="text-sm text-slate-400 font-normal">/kg</span>
            </div>
            <p className="text-xs text-emerald-400 font-medium">Top Bidder: {leadingBidder}</p>
          </div>

          <form onSubmit={handlePlaceBid} className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-5 space-y-3">
            <label className="block text-xs font-semibold text-slate-300">
              Enter Your Bid per Kilogram (₹)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.10"
                min={currentHighestBid + 0.10}
                value={userBid}
                onChange={e => setUserBid(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-lg font-bold focus:border-amber-500 outline-none"
                required
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg shadow-lg shadow-amber-900/40 transition"
              >
                {isSubmitting ? 'Bidding...' : 'Place Spot Bid'}
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              Minimum increment: ₹0.10/kg. Funds locked in digital escrow upon successful hammer.
            </p>
          </form>
        </div>

        {/* Real-time Bid Activity Stream */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-white mb-3 flex items-center justify-between">
              <span>Auction Bidding Log</span>
              <span className="text-xs text-slate-400 font-normal">Live WebSocket Sync</span>
            </h4>
            <div className="space-y-2.5">
              {bidHistory.map((b, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs p-2.5 bg-slate-900/60 rounded-lg border border-slate-800">
                  <div>
                    <span className="text-white font-medium">{b.bidder}</span>
                    <div className="text-[10px] text-slate-400">{b.time}</div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-amber-400 font-mono text-sm">₹{b.amount.toFixed(2)}/kg</span>
                    <div className="text-[10px] text-slate-400">Total: ₹{(b.amount * 4500).toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
            <span>Standard Contract Tonnage: 4,500 kg</span>
            <span className="text-emerald-400 font-medium">Gross Value: ₹{(currentHighestBid * 4500).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionRoom;
