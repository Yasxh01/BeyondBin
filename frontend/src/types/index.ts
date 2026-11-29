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
  transactionRef?: string;
  transaction_ref?: string;
}

export interface MachineSlot {
  id: string;
  plantId: string;
  plantName: string;
  sector: string;
  machineType: string;
  idleTimeWindow: string;
  hourlyRateRupees: number;
  capacityKgPerHour: number;
  status: 'AVAILABLE' | 'BOOKED';
}

export interface MachineSlotBookingCreate {
  slotId: string;
  bookingPlantName: string;
  byproductCategory: ByproductCategory;
  tonnageToProcessKg: number;
  hoursRequested: number;
}

export interface MachineSlotBookingResponse {
  bookingId: string;
  slotId: string;
  machineType: string;
  hostPlantName: string;
  clientPlantName: string;
  hoursBooked: number;
  totalCostRupees: number;
  status: string;
  bookingCode: string;
  timestamp: string;
}

export interface EPRCertificateVerificationResponse {
  certificateId: string;
  auditHash: string;
  generatorPlant: string;
  recipientPlant: string;
  byproductStream: string;
  monthlyTonnageKg: number;
  annualCO2OffsetMT: number;
  cpcbRegistrationNo: string;
  complianceStatus: string;
  issuedAt: string;
  isAuthentic: boolean;
  blockchainBlockNumber: number;
}

export interface VoiceQueryResponse {
  query: string;
  intent: string;
  spokenHindi: string;
  spokenEnglish: string;
  data?: Record<string, any>;
}

export interface CorridorRouteResponse {
  originPlant: string;
  destinationPlant: string;
  distanceKm: number;
  transitMinutes: number;
  estimatedFreightRupees: number;
  conventionalTippingCostRupees: number;
  netLogisticsSavingsRupees: number;
  routeSectorPath: string[];
}

export interface ESGStreamMetric {
  category: string;
  monthlyTonnageKg: number;
  avoidedCO2MetricTons: number;
  avoidedLandfillFeeRupees: number;
  recycledValueRupees: number;
}

export interface CorridorESGLedgerResponse {
  corridorName: string;
  activePlantsCount: number;
  totalMonthlyTonnageDivertedKg: number;
  annualizedTonnageDivertedMT: number;
  totalMonthlyCO2AvoidedMT: number;
  annualizedCO2AvoidedMT: number;
  totalMonthlyEconomicSurplusRupees: number;
  annualizedEconomicSurplusRupees: number;
  streamsBreakdown: ESGStreamMetric[];
  cpcbComplianceRatePercent: number;
  timestamp: string;
}

export interface WhatsAppSimulationDialogue {
  status: string;
  scenario: string;
  whatsappDialogue: {
    vendorIncomingMessage: {
      sender: string;
      timestamp: string;
      text: string;
    };
    kabaadAIBotReply: {
      sender: string;
      timestamp: string;
      text: string;
      voiceNoteHindi: string;
      economicArbitrageMultiplier?: number;
      recommendedDestination: string;
    };
  };
}

export interface ChipDefectInferenceResponse {
  healthStatus: string;
  viabilityScore: number;
  defectObservations: string[];
  modelConfidence: number;
}

export type UserRole = 'seller' | 'buyer' | 'technician' | 'admin';

export interface UserProfile {
  id?: string;
  name: string;
  role: UserRole;
  company: string;
  location: string;
  avatarText: string;
  email?: string;
  phone?: string;
}

export interface UserRegisterPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  company: string;
  location: string;
  phone?: string;
}

export interface UserLoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    company: string;
    location: string;
    phone?: string;
    created_at?: string;
  };
  token: string;
}

