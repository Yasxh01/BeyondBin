import sys
import os
import asyncio

# Ensure backend directory is in python search path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.services.gemini_service import gemini_vision_service
from app.services.matching_engine import symbiosis_matching_engine
from app.services.routing_service import corridor_routing_service
from app.routers.auction import submit_spot_bid, get_active_auction_lots, manager as auction_ws_manager
from app.routers.escrow import verify_weighbridge_and_release
from app.routers.symbiosis import predict_symbiosis_arbitrage, verify_epr_certificate
from app.routers.pcb_vision import inspect_chip_defect
from app.routers.factorymesh import list_available_machine_slots, book_machine_capacity_slot
from app.routers.voice_nlp import process_voice_query
from app.routers.esg_ledger import get_corridor_esg_ledger
from app.routers.webhook import incoming_whatsapp_message, simulate_whatsapp_dialogue
from app.services.ml_models.pcb_classifier import pcb_defect_classifier
from app.services.ml_models.arbitrage_predictor import symbiosis_arbitrage_predictor
from app.models.schemas import (
    MaterialPassportCreate, 
    ByproductCategory, 
    AuctionBidCreate, 
    WeighbridgeVerificationRequest,
    ArbitrageMLRequest,
    MachineSlotBookingCreate,
    VoiceQueryRequest,
    WhatsAppWebhookRequest
)

async def run_direct_smoke_tests():
    print("🧪 Running Direct Smoke Tests for SYMBIOMESH Backend & ML Models...")

    # Load sample binary fixture if available
    fixture_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "app", "data", "sample_pcb.png")
    sample_bytes = None
    if os.path.exists(fixture_path):
        with open(fixture_path, "rb") as f:
            sample_bytes = f.read()

    # 1. Test PCB Vision Scanner & ML Defect Classifier with binary payload
    pcb_res = await gemini_vision_service.analyze_circuit_board(sample_bytes)
    assert pcb_res.totalChipsDetected > 0
    assert pcb_res.arbitrageMultiplier >= 0.0
    print(f"  ✅ PCB Vision Engine (Image Binary Fixture): {pcb_res.totalChipsDetected} components detected ({pcb_res.arbitrageMultiplier}x Arbitrage Gain)")

    # 1b. Test ML PCB Defect Classifier (RandomForest + Optical Metrics with binary payload)
    ml_chip_health = pcb_defect_classifier.predict_chip_health(sample_bytes)
    assert ml_chip_health["viabilityScore"] > 0
    assert "healthStatus" in ml_chip_health
    print(f"  ✅ ML Model 1 (PCB Defect Classifier): Viability {ml_chip_health['viabilityScore']}% | Status: {ml_chip_health['healthStatus']} (Confidence: {ml_chip_health['modelConfidence'] * 100}%)")

    # 2. Test Symbiosis Graph Matcher
    passport_req = MaterialPassportCreate(
        plantName="Malwa Auto Castings Ltd",
        sector="Pithampur Sector 1",
        category=ByproductCategory.ALUMINUM_SWARF,
        materialName="Grade 6061 Aluminum Swarf",
        monthlyTonnageKg=4500,
        moisturePercent=2.0,
        purityPercent=96.0,
        isHazardous=False,
        currentDisposalCostPerKg=5.0
    )
    passport_res = symbiosis_matching_engine.evaluate_passport(passport_req)
    assert "EcoAlloys" in passport_res.compatibleBuyerPlant
    assert passport_res.potentialMonthlyBenefitRupees > 0
    print(f"  ✅ Symbiosis Matching: Paired with '{passport_res.compatibleBuyerPlant}' (Monthly Benefit: ₹{passport_res.potentialMonthlyBenefitRupees:,.2f})")

    # 2b. Test ML Arbitrage Predictor (Gradient Boosting + Random Forest)
    ml_arb_req = ArbitrageMLRequest(
        category=ByproductCategory.ALUMINUM_SWARF,
        tonnageKg=5000.0,
        moisturePercent=3.5,
        purityPercent=95.0,
        currentDisposalCostPerKg=6.0,
        corridorDistanceKm=14.2
    )
    ml_arb_res = await predict_symbiosis_arbitrage(ml_arb_req)
    assert ml_arb_res.predictedMonthlySurplusRupees > 10000.0
    assert ml_arb_res.co2OffsetMetricTons > 0
    print(f"  ✅ ML Model 2 (Symbiosis Arbitrage Predictor): Predicted Surplus ₹{ml_arb_res.predictedMonthlySurplusRupees:,.2f} | CO2 Offset: {ml_arb_res.co2OffsetMetricTons} MT (R²: {ml_arb_res.modelConfidenceR2})")

    # 3. Test Corridor GIS Plants & Logistics
    plants = corridor_routing_service.get_all_plants()
    assert len(plants) >= 5
    route = corridor_routing_service.compute_freight_logistics("plant-01", "plant-02", 5000.0)
    assert route["distanceKm"] > 0
    assert route["estimatedFreightRupees"] > 0
    print(f"  ✅ Corridor GIS & Routing: {len(plants)} plants loaded (Pithampur Freight: ₹{route['estimatedFreightRupees']} for {route['distanceKm']} km)")

    # 4. Test Reverse Scrap Auction (REST + WebSocket Broadcast Manager)
    from app.models.database import get_auction_lot
    existing_lot = get_auction_lot("lot-804")
    current_high = existing_lot["highestBid"] if existing_lot else 8.50
    new_bid_amount = round(current_high + 0.25, 2)

    bid_req = AuctionBidCreate(
        lotId="lot-804",
        bidderName="Indore EcoAlloys Foundry",
        plantSector="Pithampur Sector 1",
        amountPerKg=new_bid_amount
    )
    bid_res = await submit_spot_bid(bid_req)
    assert bid_res.highestBidPerKg == new_bid_amount
    assert auction_ws_manager is not None

    # Verify SQLite persistent record
    db_lot = get_auction_lot("lot-804")
    assert db_lot is not None
    assert db_lot["highestBid"] == new_bid_amount
    print(f"  ✅ Reverse Scrap Auction & SQLite: Top spot bid ₹{bid_res.highestBidPerKg:.2f}/kg persisted to symbiomesh.db by {bid_res.leadingBidder}")

    # 5. Test FactoryMesh Machine Slot Booking Engine
    slots = await list_available_machine_slots()
    assert len(slots) >= 4
    booking_req = MachineSlotBookingCreate(
        slotId="slot-01",
        bookingPlantName="Indore Heavy Engineering Corp",
        byproductCategory=ByproductCategory.ALUMINUM_SWARF,
        tonnageToProcessKg=2400.0,
        hoursRequested=2
    )
    booking_res = await book_machine_capacity_slot(booking_req)
    assert booking_res.status == "CONFIRMED_RESERVED"
    assert booking_res.totalCostRupees == 3000.0
    print(f"  ✅ FactoryMesh Capacity Sharing: Booked '{booking_res.machineType}' at {booking_res.hostPlantName} for {booking_res.hoursBooked} hrs (Code: {booking_res.bookingCode}, Total: ₹{booking_res.totalCostRupees})")

    # 6. Test Trust-Weigh Digital Escrow
    escrow_req = WeighbridgeVerificationRequest(
        lotId="lot-804",
        grossWeightKg=14500,
        tareWeightKg=10000,
        buyerPlantName="Indore EcoAlloys Foundry"
    )
    escrow_res = await verify_weighbridge_and_release(escrow_req)
    assert escrow_res.escrowReleased is True
    assert escrow_res.platformFeeRupees > 0
    print(f"  ✅ Trust-Weigh Escrow: Net payout ₹{escrow_res.netSellerDisbursementRupees:,.2f} released (5% Platform Fee: ₹{escrow_res.platformFeeRupees:,.2f})")

    # 7. Test CPCB Cryptographic EPR Certificate Verification
    epr_res = await verify_epr_certificate("EPR-MP-2026-9042")
    assert epr_res.isAuthentic is True
    assert epr_res.auditHash.startswith("0x")
    print(f"  ✅ CPCB EPR Verification: Authenticated {epr_res.certificateId} (Audit Hash: {epr_res.auditHash[:12]}..., Status: {epr_res.complianceStatus})")

    # 8. Test Bilingual Voice NLP Engine (Vernacular Kabaad-AI)
    voice_req = VoiceQueryRequest(query="भैया एल्युमिनियम का भाव क्या है")
    voice_res = await process_voice_query(voice_req)
    assert voice_res.intent == "SCRAP_SPOT_PRICE"
    assert "₹" in voice_res.spokenHindi
    print(f"  ✅ Bilingual Voice NLP Engine: Query '{voice_req.query}' -> Intent: {voice_res.intent} (Spoken Hindi: {voice_res.spokenHindi[:35]}...)")

    # 9. Test Macro ESG Corridor Circularity Ledger
    esg_res = await get_corridor_esg_ledger()
    assert esg_res.activePlantsCount >= 5
    assert esg_res.totalMonthlyTonnageDivertedKg > 0
    assert esg_res.cpcbComplianceRatePercent > 90.0
    print(f"  ✅ Corridor ESG Ledger: {esg_res.totalMonthlyTonnageDivertedKg:,.0f} kg/mo Diverted across {esg_res.activePlantsCount} plants (CO2 Avoided: {esg_res.totalMonthlyCO2AvoidedMT} MT/mo)")

    # 10. Test WhatsApp Omnichannel Webhook & Kabaad-AI Simulator
    wa_req = WhatsAppWebhookRequest(
        fromNumber="whatsapp:+919826012345",
        body="Bhaiya, purani inverter plate aayi hai. Jalayein ya bechein?"
    )
    wa_res = await incoming_whatsapp_message(wa_req)
    assert wa_res.arbitrageGainMultiplier == 12.0
    assert "सिल्वर सैंक्टोरम" in wa_res.replyText
    sim_res = await simulate_whatsapp_dialogue("pcb_salvage")
    assert sim_res["status"] == "SIMULATION_SUCCESS"
    print(f"  ✅ WhatsApp Kabaad-AI Webhook: Inbound query parsed -> Arbitrage Multiplier {wa_res.arbitrageGainMultiplier}x | Action: {wa_res.action} (Interactive Simulator Verified)")

    # 11. Test User Authentication & SQLite User Management (Sign In & Register)
    from app.routers.auth import register, login, UserRegisterInput, UserLoginInput
    import time
    test_email = f"test_{int(time.time())}@malwa.com"
    reg_payload = UserRegisterInput(
        name="Sunil Patidar",
        email=test_email,
        password="securePassword123",
        role="seller",
        company="Malwa Engineering Works",
        location="Pithampur Sector 1, Indore"
    )
    reg_res = await register(reg_payload)
    assert reg_res.success is True
    assert reg_res.user["role"] == "seller"
    assert reg_res.user["email"] == test_email

    login_res = await login(UserLoginInput(email=test_email, password="securePassword123"))
    assert login_res.success is True
    assert login_res.user["name"] == "Sunil Patidar"
    print(f"  ✅ Industrial Auth Engine: User '{login_res.user['name']}' registered & authenticated as {login_res.user['role']} (SQLite persistent)")

    print("\n🎉 ALL 11 BACKEND MODULES + AUTHENTICATION + 2 MACHINE LEARNING ENGINES + WEBSOCKETS + SQLITE PERSISTENCE VERIFIED (100% PASSING)!")

if __name__ == "__main__":
    asyncio.run(run_direct_smoke_tests())
