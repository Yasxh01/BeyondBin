export type ByproductCategory = 
  | 'TEXTILE_OFFCUTS'
  | 'ALUMINUM_SWARF'
  | 'FOUNDRY_SAND'
  | 'WOOD_RESIDUE'
  | 'SPENT_SOLVENT';

export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface DetectedChip {
  id: string;
  name: string;
  partNumber: string;
  box: BoundingBox;
  healthStatus: 'HEALTHY' | 'SLIGHT_BURNING' | 'DAMAGED';
  viabilityScore: number; // 0-100%
  copperMeltValueRupees: number;
  salvageBountyRupees: number;
  matchingBuyerShop: string;
  buyerLocation: string;
}

export interface PCBScanResponse {
  totalChipsDetected: number;
  totalSalvageValueRupees: number;
  totalCopperBurnValueRupees: number;
  arbitrageMultiplier: number;
  leadCyanidePreventedGrams: number;
  chips: DetectedChip[];
}

export interface MaterialPassportCreate {
  plantName: string;
  sector: string;
  category: ByproductCategory;
  materialName: string;
  monthlyTonnageKg: number;
  moisturePercent: number;
  purityPercent: number;
  isHazardous: boolean;
  currentDisposalCostPerKg: number;
}

export interface MaterialPassportResponse extends MaterialPassportCreate {
  id: string;
  recommendedApplication: string;
  targetBuyerIndustry: string;
  compatibleBuyerPlant: string;
  potentialMonthlyBenefitRupees: number;
  createdAt: string;
}

export interface ArbitrageMLPrediction {
  category: string;
  tonnageKg: number;
  predictedMonthlySurplusRupees: number;
  projectedAnnualSavingsRupees: number;
  co2OffsetMetricTons: number;
  intermediateProcessingRequired: boolean;
  processingRecommendation: string;
  modelConfidenceR2: number;
}

export interface PlantLocation {
  id: string;
  name: string;
  sector: string;
  lat: number;
  lng: number;
  primaryIndustry: string;
  byproductName: string;
  category: ByproductCategory;
  monthlyOutputKg: number;
  idleMachineHours?: string;
}

export interface AuctionBidCreate {
  lotId: string;
  bidderName: string;
  plantSector: string;
  amountPerKg: number;
}

export interface AuctionBidResponse {
  lotId: string;
  highestBidPerKg: number;
  leadingBidder: string;
  status: string;
  timestamp: string;
}

export interface WeighbridgeVerificationRequest {
  lotId: string;
  grossWeightKg: number;
  tareWeightKg: number;
  buyerPlantName: string;
}

export interface EscrowSettlementResponse {
  lotId: string;
  netWeightKg: number;
  grossPayoutRupees: number;
  platformFeeRupees: number;
  netSellerDisbursementRupees: number;
  status: string;
  escrowReleased: boolean;
}
