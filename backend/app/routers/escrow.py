from fastapi import APIRouter
from app.models.schemas import WeighbridgeVerificationRequest, EscrowSettlementResponse
from app.config import settings

router = APIRouter(prefix="/escrow", tags=["Trust-Weigh Digital Escrow & Settlement"])

@router.post("/weighbridge", response_model=EscrowSettlementResponse)
async def verify_weighbridge_and_release(data: WeighbridgeVerificationRequest):
    """
    Simulates certified weighbridge OCR verification.
    Computes net scrap weight, applies 5% marketplace commission, and triggers instant payout release.
    """
    net_weight = max(data.grossWeightKg - data.tareWeightKg, 100.0)
    scrap_rate = settings.CIRCULAR_SCRAP_PRICE_PER_KG
    gross_payout = round(net_weight * scrap_rate, 2)
    platform_fee = round(gross_payout * (settings.PLATFORM_COMMISSION_PERCENT / 100.0), 2)
    net_seller_disbursement = round(gross_payout - platform_fee, 2)

    return EscrowSettlementResponse(
        lotId=data.lotId,
        netWeightKg=net_weight,
        grossPayoutRupees=gross_payout,
        platformFeeRupees=platform_fee,
        netSellerDisbursementRupees=net_seller_disbursement,
        status="ESCROW_RELEASED",
        escrowReleased=True
    )
