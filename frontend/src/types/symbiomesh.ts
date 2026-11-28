export type ByproductCategory =
  | 'Textile Offcuts'
  | 'Grade 6061 Aluminum Swarf'
  | 'Spent Foundry Sand'
  | 'Untreated Sawdust';

export interface ByproductListing {
  id: string;
  sellerPlant: string;
  sectorLocation: string;
  category: ByproductCategory;
  targetSector: string;
  availableKg: number;
  byproductPricePerKg: number;
  virginPricePerKg: number;
  transportPerKg: number;
  distanceKm: number;
  moisturePercent: number;
  cpcbCertified: boolean;
  needsProcessingHub?: boolean;
  processingFeePerKg?: number;
}

export interface AuctionBid {
  id: string;
  lotId: string;
  bidderName: string;
  location: string;
  amountPerKg: number;
  timestamp: string;
}

export interface EscrowSettlement {
  lotId: string;
  sellerName: string;
  buyerName: string;
  declaredKg: number;
  weighbridgeKg: number | null;
  ratePerKg: number;
  commissionRate: number; // 0.05 (5%)
  step: 1 | 2 | 3; // 1: Scrap Dispatched, 2: Weighbridge Scanned, 3: Escrow Released
  transactionRef?: string;
}
