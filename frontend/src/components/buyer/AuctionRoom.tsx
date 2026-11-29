'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Clock,
  Flame,
  Gavel,
  IndianRupee,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { AuctionBid } from '@/types/symbiomesh';
import { useLanguage } from '../../context/LanguageContext';

const INITIAL_BIDS: AuctionBid[] = [
  {
    id: 'bid-3',
    lotId: 'LOT-PTH-402',
    bidderName: 'Malwa Acoustic Panels',
    location: 'Pithampur Sector 2',
    amountPerKg: 8.5,
    timestamp: 'Just now',
  },
  {
    id: 'bid-2',
    lotId: 'LOT-PTH-402',
    bidderName: 'Deccan Recycled Fibers',
    location: 'Sanwer Road',
    amountPerKg: 8.25,
    timestamp: '1m ago',
  },
  {
    id: 'bid-1',
    lotId: 'LOT-PTH-402',
    bidderName: 'Indore Green Composites',
    location: 'Pithampur Sector 3',
    amountPerKg: 8.0,
    timestamp: '3m ago',
  },
];

interface RawApiBid {
  id?: string | number;
  lotId?: string;
  lot_id?: string;
  bidderName?: string;
  bidder_name?: string;
  bidder?: string;
  location?: string;
  amountPerKg?: number | string;
  amount_per_kg?: number | string;
  bid_amount?: number | string;
  price?: number | string;
  timestamp?: string;
  created_at?: string;
}

function normalizeBids(payload: unknown, fallbackLotId: string): AuctionBid[] {
  const rawList: RawApiBid[] = Array.isArray(payload)
    ? payload
    : payload && typeof payload === 'object'
      ? ((payload as { bids?: RawApiBid[]; history?: RawApiBid[]; data?: RawApiBid[] }).bids ??
        (payload as { history?: RawApiBid[] }).history ??
        (payload as { data?: RawApiBid[] }).data ??
        [])
      : [];

  return rawList
    .map((item, idx): AuctionBid | null => {
      const amount = Number(
        item.amountPerKg ?? item.amount_per_kg ?? item.bid_amount ?? item.price
      );
      if (!Number.isFinite(amount) || amount <= 0) return null;

      return {
        id: String(item.id ?? `api-bid-${idx}-${amount}`),
        lotId: item.lotId ?? item.lot_id ?? fallbackLotId,
        bidderName:
          item.bidderName ?? item.bidder_name ?? item.bidder ?? 'Verified Buyer',
        location: item.location ?? 'Pithampur Industrial Corridor',
        amountPerKg: amount,
        timestamp: item.timestamp ?? item.created_at ?? 'Live',
      };
    })
    .filter((b): b is AuctionBid => b !== null)
    .sort((a, b) => b.amountPerKg - a.amountPerKg);
}

interface AuctionRoomProps {
  lotTitle?: string;
  lotId?: string;
  quantityKg?: number;
  initialSeconds?: number;
  apiBaseUrl?: string;
}

export default function AuctionRoom({
  lotTitle = '5,000 kg Grade-A Textile Offcuts (Moisture 4.2%)',
  lotId = 'LOT-PTH-402',
  quantityKg = 5000,
  initialSeconds = 245, // 04:05 remaining
  apiBaseUrl = 'http://localhost:8000',
}: AuctionRoomProps) {
  const { t } = useLanguage();
  const [secondsLeft, setSecondsLeft] = useState<number>(initialSeconds);
  const [bids, setBids] = useState<AuctionBid[]>(INITIAL_BIDS);
  const [bidderName, setBidderName] = useState<string>('Narmada Foundries Pvt. Ltd.');
  const [customBid, setCustomBid] = useState<string>('8.75');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [isLiveApi, setIsLiveApi] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const leadingBid = bids[0]?.amountPerKg ?? 8.5;

  // Ticking countdown timer
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const fetchBidHistory = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await fetch(`${apiBaseUrl}/api/v1/auction/bids`, {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const parsed = normalizeBids(data, lotId);

      setIsLiveApi(true);
      if (parsed.length > 0) {
        setBids(parsed);
        setCustomBid((parsed[0].amountPerKg + 0.25).toFixed(2));
      }
    } catch {
      setIsLiveApi(false);
    } finally {
      setSyncing(false);
    }
  }, [apiBaseUrl, lotId]);

  // Initial fetch + 5-second live polling
  useEffect(() => {
    fetchBidHistory();
    const poll = setInterval(fetchBidHistory, 5000);
    return () => clearInterval(poll);
  }, [fetchBidHistory]);

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const submitBid = async (amount: number) => {
    setErrorMsg(null);
    if (secondsLeft <= 0) {
      setErrorMsg('Auction window has closed.');
      return;
    }
    if (Number.isNaN(amount) || amount <= leadingBid) {
      setErrorMsg(
        `Bid must exceed current leading spot bid (₹${leadingBid.toFixed(2)}/kg).`
      );
      return;
    }

    setSubmitting(true);
    const optimisticBid: AuctionBid = {
      id: `bid-${Date.now()}`,
      lotId,
      bidderName: bidderName.trim() || 'Pithampur Buyer',
      location: 'Pithampur Sector 1',
      amountPerKg: Number(amount.toFixed(2)),
      timestamp: 'Just now',
    };

    try {
      const res = await fetch(`${apiBaseUrl}/api/v1/auction/bids`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lot_id: lotId,
          bidder_name: optimisticBid.bidderName,
          amount_per_kg: optimisticBid.amountPerKg,
        }),
      });
      if (res.ok) {
        setIsLiveApi(true);
        await fetchBidHistory();
        return;
      }
      throw new Error(`HTTP ${res.status}`);
    } catch {
      // Fallback update when backend is offline
      setIsLiveApi(false);
      setBids((prev) => [optimisticBid, ...prev]);
      setCustomBid((optimisticBid.amountPerKg + 0.25).toFixed(2));
    } finally {
      setSubmitting(false);
    }
  };

  const isClosingSoon = secondsLeft > 0 && secondsLeft <= 60;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm animate-fadeIn">
      {/* Header & Countdown */}
      <div className="flex flex-col gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {t('auction.liveTitle', 'Live Scrap Bidding')}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{lotId}</span>
            <span
              className="rounded-md px-2 py-0.5 text-[11px] font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
            >
              Corridor Live Auction
            </span>
          </div>
          <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">{lotTitle}</h3>
        </div>

        <div
          className={`flex items-center gap-2.5 rounded-xl px-4 py-2.5 border transition shadow-xs ${
            secondsLeft === 0
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              : isClosingSoon
                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-300 dark:border-rose-800'
                : 'bg-emerald-50 dark:bg-slate-800 border-emerald-300 dark:border-slate-700'
          }`}
        >
          <Clock
            className={`h-5 w-5 flex-shrink-0 ${
              secondsLeft === 0
                ? 'text-slate-500'
                : isClosingSoon
                  ? 'text-rose-600 dark:text-rose-400 animate-pulse'
                  : 'text-emerald-600 dark:text-emerald-400'
            }`}
          />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('auction.timeLeft', 'Auction Ends In')}
            </p>
            <p className={`font-mono text-xl font-black leading-none mt-0.5 ${
              secondsLeft === 0
                ? 'text-slate-500'
                : isClosingSoon
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-900 dark:text-emerald-400'
            }`}>
              {secondsLeft === 0 ? 'CLOSED' : formatTime(secondsLeft)}
            </p>
          </div>
        </div>
      </div>

      {/* Leading Bid Spotlight & Bidding Controls */}
      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="space-y-4 md:col-span-6">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 p-4 border border-slate-200 dark:border-slate-800">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {t('auction.highestBid', 'Highest Bid So Far')}
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                ₹{leadingBid.toFixed(2)}
              </span>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">/ kg</span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Total Batch Price:{' '}
              <strong className="text-emerald-600 dark:text-emerald-400 font-bold">
                ₹{(leadingBid * quantityKg).toLocaleString('en-IN')}
              </strong>{' '}
              • Placed by <strong className="text-slate-900 dark:text-slate-200">{bids[0]?.bidderName}</strong>
            </p>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Your Company / Factory Name (कंपनी का नाम)
              </label>
              <input
                type="text"
                value={bidderName}
                onChange={(e) => setBidderName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            {/* Quick Spot Increments */}
            <div className="flex flex-wrap gap-2">
              {[0.25, 0.5, 1.0].map((inc) => (
                <button
                  key={inc}
                  type="button"
                  disabled={submitting || secondsLeft === 0}
                  onClick={() => submitBid(leadingBid + inc)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 active:scale-95 font-mono"
                >
                  +₹{inc.toFixed(2)} (₹{(leadingBid + inc).toFixed(2)})
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <IndianRupee className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="number"
                  step="0.25"
                  value={customBid}
                  onChange={(e) => setCustomBid(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2 pl-8 pr-3 text-sm font-semibold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <button
                type="button"
                disabled={submitting || secondsLeft === 0}
                onClick={() => submitBid(Number(customBid))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50 active:scale-95 shadow-sm"
              >
                <Gavel className="h-4 w-4" />
                Place Spot Bid
              </button>
            </div>

            {errorMsg && (
              <p className="text-xs font-medium text-amber-700 dark:text-amber-400">{errorMsg}</p>
            )}
          </div>
        </div>

        {/* Live Bid Feed */}
        <div className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 md:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              <Users className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Live Auction History ({bids.length} Bids)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchBidHistory}
                disabled={syncing}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <RefreshCw className={`h-3 w-3 ${syncing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Escrow Backed
              </span>
            </div>
          </div>

          <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
            {bids.map((bid, idx) => (
              <div
                key={bid.id}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition ${
                  idx === 0
                    ? 'bg-white dark:bg-slate-800 shadow-sm border border-emerald-500/40 ring-1 ring-emerald-500/20'
                    : 'bg-white/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {bid.bidderName}
                    </span>
                    {idx === 0 && (
                      <span className="inline-flex items-center gap-1 rounded bg-slate-100 dark:bg-slate-700 px-2 py-0.5 text-[10px] font-bold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-600 shadow-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        LEADING
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {bid.location} • {bid.timestamp}
                  </p>
                </div>
                <span className="font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                  ₹{bid.amountPerKg.toFixed(2)}/kg
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
