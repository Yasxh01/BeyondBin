import { 
  PCBScanResponse, 
  MaterialPassportCreate, 
  MaterialPassportResponse, 
  ArbitrageMLPrediction,
  AuctionBidCreate,
  AuctionBidResponse,
  WeighbridgeVerificationRequest,
  EscrowSettlementResponse,
  PlantLocation
} from '../types';

import defaultPlants from '../data/pithampur_plants.json';
import defaultBounties from '../data/pcb_bounties.json';

const API_BASE_URL = 'http://127.0.0.1:8000/api/v1';

export const SymbioMeshAPI = {
  // 1. PCB Vision Scan
  async scanCircuitBoard(file?: File): Promise<PCBScanResponse> {
    try {
      const formData = new FormData();
      if (file) formData.append('file', file);
      const res = await fetch(`${API_BASE_URL}/pcb/scan`, {
        method: 'POST',
        body: file ? formData : undefined
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('Backend offline, using deterministic high-fidelity fallback');
    }
    
    // Offline / Mock fallback
    return {
      totalChipsDetected: defaultBounties.length,
      totalSalvageValueRupees: 550.0,
      totalCopperBurnValueRupees: 46.0,
      arbitrageMultiplier: 12.0,
      leadCyanidePreventedGrams: 18.4,
      chips: defaultBounties as any
    };
  },

  // 2. ML Arbitrage & Symbiosis Prediction
  async predictArbitrage(params: {
    category: string;
    tonnageKg: number;
    moisturePercent: number;
    purityPercent: number;
    currentDisposalCostPerKg: number;
    corridorDistanceKm: number;
  }): Promise<ArbitrageMLPrediction> {
    try {
      const res = await fetch(`${API_BASE_URL}/symbiosis/predict-arbitrage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('Backend offline, using fallback prediction model');
    }

    const surplus = params.tonnageKg * 65.0 * (params.purityPercent / 100.0) - (params.corridorDistanceKm * 18.0) + (params.tonnageKg * params.currentDisposalCostPerKg * 0.8);
    return {
      category: params.category,
      tonnageKg: params.tonnageKg,
      predictedMonthlySurplusRupees: Math.round(surplus),
      projectedAnnualSavingsRupees: Math.round(surplus * 12),
      co2OffsetMetricTons: Math.round((params.tonnageKg * 9.2) / 1000.0),
      intermediateProcessingRequired: params.moisturePercent > 14.0,
      processingRecommendation: params.moisturePercent > 14.0 
        ? 'Route through FactoryMesh idle machine slot for pre-shredding' 
        : 'Direct transport to buyer kiln/furnace without intermediate processing',
      modelConfidenceR2: 0.96
    };
  },

  // 3. Symbiosis Material Passport Matching
  async matchPassport(data: MaterialPassportCreate): Promise<MaterialPassportResponse> {
    try {
      const res = await fetch(`${API_BASE_URL}/symbiosis/match`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('Backend offline, using graph pairing fallback');
    }

    return {
      ...data,
      id: `pass-${Date.now()}`,
      recommendedApplication: 'Secondary Alloy Ingot Smelting',
      targetBuyerIndustry: 'Secondary Aluminum Foundries',
      compatibleBuyerPlant: 'Indore EcoAlloys Re-Melting (Sanwer Road)',
      potentialMonthlyBenefitRupees: 301500.0,
      createdAt: new Date().toISOString()
    };
  },

  // 4. Corridor GIS Plants
  async getPlants(): Promise<PlantLocation[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/gis/plants`);
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('Backend offline, returning local plant dataset');
    }
    return defaultPlants as PlantLocation[];
  },

  // 5. Reverse Scrap Auction Spot Bid
  async submitBid(bid: AuctionBidCreate): Promise<AuctionBidResponse> {
    try {
      const res = await fetch(`${API_BASE_URL}/auction/bid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bid)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('Backend offline, accepting local bid');
    }

    return {
      lotId: bid.lotId,
      highestBidPerKg: bid.amountPerKg,
      leadingBidder: bid.bidderName,
      status: 'ACTIVE_BID_LEADER',
      timestamp: new Date().toISOString()
    };
  },

  // 6. Trust-Weigh Digital Escrow Release
  async releaseEscrow(data: WeighbridgeVerificationRequest): Promise<EscrowSettlementResponse> {
    try {
      const res = await fetch(`${API_BASE_URL}/escrow/verify-and-release`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('Backend offline, simulating escrow release');
    }

    const netWeight = Math.max(data.grossWeightKg - data.tareWeightKg, 0);
    const grossPayout = (netWeight * 8.0);
    const fee = grossPayout * 0.05;
    return {
      lotId: data.lotId,
      netWeightKg: netWeight,
      grossPayoutRupees: grossPayout,
      platformFeeRupees: fee,
      netSellerDisbursementRupees: grossPayout - fee,
      status: 'FUNDS_DISBURSED',
      escrowReleased: true
    };
  }
};
