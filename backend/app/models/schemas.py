from pydantic import BaseModel, Field
from typing import List, Optional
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
    lotId: str
    bidderName: str
    plantSector: str
    amountPerKg: float

class AuctionBidResponse(BaseModel):
    lotId: str
    highestBidPerKg: float
    leadingBidder: str
    status: str
    timestamp: str

class WeighbridgeVerificationRequest(BaseModel):
    lotId: str
    grossWeightKg: float
    tareWeightKg: float
    buyerPlantName: str

class EscrowSettlementResponse(BaseModel):
    lotId: str
    netWeightKg: float
    grossPayoutRupees: float
    platformFeeRupees: float
    netSellerDisbursementRupees: float
    status: str
    escrowReleased: bool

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


