from pydantic import BaseModel, Field, AliasChoices, ConfigDict
from typing import List, Optional, Dict, Any
from enum import Enum

class ByproductCategory(str, Enum):
    TEXTILE_OFFCUTS = "TEXTILE_OFFCUTS"
    ALUMINUM_SWARF = "ALUMINUM_SWARF"
    FOUNDRY_SAND = "FOUNDRY_SAND"
    WOOD_RESIDUE = "WOOD_RESIDUE"
    SPENT_SOLVENT = "SPENT_SOLVENT"

class BoundingBox(BaseModel):
    ymin: int = Field(..., description="Top coordinate (0-1000 scale)")
    xmin: int = Field(..., description="Left coordinate (0-1000 scale)")
    ymax: int = Field(..., description="Bottom coordinate (0-1000 scale)")
    xmax: int = Field(..., description="Right coordinate (0-1000 scale)")

class DetectedChip(BaseModel):
    id: str
    name: str
    partNumber: str
    box: BoundingBox
    healthStatus: str = "HEALTHY" # HEALTHY | SLIGHT_BURNING | DAMAGED
    viabilityScore: int # 0-100%
    copperMeltValueRupees: float
    salvageBountyRupees: float
    matchingBuyerShop: str
    buyerLocation: str

class PCBScanResponse(BaseModel):
    totalChipsDetected: int
    totalSalvageValueRupees: float
    totalCopperBurnValueRupees: float
    arbitrageMultiplier: float
    leadCyanidePreventedGrams: float
    chips: List[DetectedChip]

class MaterialPassportCreate(BaseModel):
    plantName: str
    sector: str
    category: ByproductCategory
    materialName: str
    monthlyTonnageKg: float
    moisturePercent: float = 5.0
    purityPercent: float = 95.0
    isHazardous: bool = False
    currentDisposalCostPerKg: float = 5.0

class MaterialPassportResponse(MaterialPassportCreate):
    id: str
    recommendedApplication: str
    targetBuyerIndustry: str
    compatibleBuyerPlant: str
    potentialMonthlyBenefitRupees: float
    createdAt: str

class PlantLocation(BaseModel):
    id: str
    name: str
    sector: str
    lat: float
    lng: float
    primaryIndustry: str
    byproductName: str
    category: ByproductCategory
    monthlyOutputKg: float
    idleMachineHours: Optional[str] = None

class AuctionBidCreate(BaseModel):
    lotId: str = Field(default="lot-804", validation_alias=AliasChoices("lotId", "lot_id"))
    bidderName: str = Field(default="Anonymous Foundry", validation_alias=AliasChoices("bidderName", "bidder_name"))
    plantSector: str = Field(default="Pithampur Sector 1", validation_alias=AliasChoices("plantSector", "plant_sector", "location"))
    amountPerKg: float = Field(..., gt=0, validation_alias=AliasChoices("amountPerKg", "amount_per_kg", "amount"))

    model_config = ConfigDict(populate_by_name=True)

class AuctionBidResponse(BaseModel):
    lotId: str
    highestBidPerKg: float
    leadingBidder: str
    status: str
    timestamp: str

class WeighbridgeVerificationRequest(BaseModel):
    lotId: str = Field(default="lot-804", validation_alias=AliasChoices("lotId", "lot_id"))
    grossWeightKg: Optional[float] = Field(default=None, validation_alias=AliasChoices("grossWeightKg", "gross_weight_kg"))
    tareWeightKg: Optional[float] = Field(default=None, validation_alias=AliasChoices("tareWeightKg", "tare_weight_kg"))
    weighbridgeKg: Optional[float] = Field(default=None, validation_alias=AliasChoices("weighbridgeKg", "weighbridge_kg", "netWeightKg", "net_weight_kg"))
    ratePerKg: Optional[float] = Field(default=None, validation_alias=AliasChoices("ratePerKg", "rate_per_kg"))
    buyerPlantName: str = Field(default="Pithampur Verified Foundry", validation_alias=AliasChoices("buyerPlantName", "buyer_plant_name", "buyerName", "buyer_name"))

    model_config = ConfigDict(populate_by_name=True)

class EscrowSettlementResponse(BaseModel):
    lotId: str
    netWeightKg: float
    grossPayoutRupees: float
    platformFeeRupees: float
    netSellerDisbursementRupees: float
    status: str
    escrowReleased: bool
    transactionRef: str = ""
    transaction_ref: str = ""

    model_config = ConfigDict(populate_by_name=True)

class ChipDefectInferenceResponse(BaseModel):
    healthStatus: str
    viabilityScore: int
    defectObservations: List[str]
    modelConfidence: float

class ArbitrageMLRequest(BaseModel):
    category: ByproductCategory
    tonnageKg: float = Field(..., gt=0, description="Monthly tonnage in Kilograms")
    moisturePercent: float = Field(default=5.0, ge=0, le=100)
    purityPercent: float = Field(default=95.0, ge=0, le=100)
    currentDisposalCostPerKg: float = Field(default=5.0, ge=0)
    corridorDistanceKm: float = Field(default=12.5, gt=0)

class ArbitrageMLResponse(BaseModel):
    category: str
    tonnageKg: float
    predictedMonthlySurplusRupees: float
    projectedAnnualSavingsRupees: float
    co2OffsetMetricTons: float
    intermediateProcessingRequired: bool
    processingRecommendation: str
    modelConfidenceR2: float

class MachineSlot(BaseModel):
    id: str
    plantId: str
    plantName: str
    sector: str
    machineType: str
    idleTimeWindow: str
    hourlyRateRupees: float
    capacityKgPerHour: float
    status: str = "AVAILABLE"  # AVAILABLE | BOOKED

class MachineSlotBookingCreate(BaseModel):
    slotId: str
    bookingPlantName: str
    byproductCategory: ByproductCategory
    tonnageToProcessKg: float = Field(..., gt=0)
    hoursRequested: int = Field(default=2, ge=1, le=8)

class MachineSlotBookingResponse(BaseModel):
    bookingId: str
    slotId: str
    machineType: str
    hostPlantName: str
    clientPlantName: str
    hoursBooked: int
    totalCostRupees: float
    status: str
    bookingCode: str
    timestamp: str

class EPRCertificateVerificationResponse(BaseModel):
    certificateId: str
    auditHash: str
    generatorPlant: str
    recipientPlant: str
    byproductStream: str
    monthlyTonnageKg: float
    annualCO2OffsetMT: float
    cpcbRegistrationNo: str
    complianceStatus: str
    issuedAt: str
    isAuthentic: bool
    blockchainBlockNumber: int

class VoiceQueryRequest(BaseModel):
    query: str
    language: Optional[str] = "auto"

class VoiceQueryResponse(BaseModel):
    query: str
    intent: str
    spokenHindi: str
    spokenEnglish: str
    data: Optional[Dict[str, Any]] = None

class ESGStreamMetric(BaseModel):
    category: str
    monthlyTonnageKg: float
    avoidedCO2MetricTons: float
    avoidedLandfillFeeRupees: float
    recycledValueRupees: float

class CorridorESGLedgerResponse(BaseModel):
    corridorName: str
    activePlantsCount: int
    totalMonthlyTonnageDivertedKg: float
    annualizedTonnageDivertedMT: float
    totalMonthlyCO2AvoidedMT: float
    annualizedCO2AvoidedMT: float
    totalMonthlyEconomicSurplusRupees: float
    annualizedEconomicSurplusRupees: float
    streamsBreakdown: List[ESGStreamMetric]
    cpcbComplianceRatePercent: float
    timestamp: str

class WhatsAppWebhookRequest(BaseModel):
    fromNumber: str = Field(default="whatsapp:+919826012345", validation_alias=AliasChoices("fromNumber", "From", "sender"))
    body: str = Field(default="भैया इन्वर्टर प्लेट का क्या भाव मिलेगा", validation_alias=AliasChoices("body", "Body", "message", "text"))
    mediaUrl: Optional[str] = Field(default=None, validation_alias=AliasChoices("mediaUrl", "MediaUrl0", "imageUrl", "image_url"))

    model_config = ConfigDict(populate_by_name=True)

class WhatsAppWebhookResponse(BaseModel):
    recipientPhone: str
    senderBot: str = "Kabaad-AI (Indore-Pithampur Corridor)"
    replyText: str
    audioScriptHindi: str
    arbitrageGainMultiplier: Optional[float] = None
    recommendedBuyerMarket: str
    action: str
    timestamp: str


