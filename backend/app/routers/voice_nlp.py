import json
import os
from fastapi import APIRouter
from typing import Dict, Any
from app.models.schemas import VoiceQueryRequest, VoiceQueryResponse
from app.routers.auction import AUCTION_STATE
from app.routers.factorymesh import FACTORYMESH_SLOTS

router = APIRouter(prefix="/voice", tags=["Bilingual AI Voice Assistant NLP Engine"])

def load_plants():
    path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "pithampur_plants.json")
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

@router.post("/query", response_model=VoiceQueryResponse)
async def process_voice_query(request: VoiceQueryRequest):
    """
    Processes natural language voice/text inquiries in Hindi, Hinglish, or English.
    Extracts corridor intent and returns bilingual spoken answers + telemetry data.
    """
    q = request.query.lower().strip()
    
    # 1. Intent: Scrap Rates & Auction Spot Bidding
    if any(k in q for k in ["रेट", "भाव", "rate", "price", "स्क्रैप", "scrap", "aluminum", "swarf", "बोली", "auction", "bid"]):
        lot = AUCTION_STATE.get("lot-804", {})
        high_bid = lot.get("highestBid", 9.50)
        leading = lot.get("leadingBidder", "Indore EcoAlloys Foundry")
        
        return VoiceQueryResponse(
            query=request.query,
            intent="SCRAP_SPOT_PRICE",
            spokenHindi=f"पीथमपुर सेक्टर 1 में ग्रेड 6061 एल्युमिनियम स्वारफ की लाइव नीलामी ₹{high_bid:.2f} प्रति किलो पर चल रही है। सबसे ऊंची बोली {leading} द्वारा लगाई गई है।",
            spokenEnglish=f"In Pithampur Sector 1, live spot auction for Grade 6061 Aluminum Swarf is at ₹{high_bid:.2f}/kg, led by {leading}.",
            data={
                "lotId": "lot-804",
                "material": "Grade 6061 Aluminum Swarf",
                "highestBidPerKg": high_bid,
                "leadingBidder": leading,
                "contractSecondaryPrice": 65.00
            }
        )

    # 2. Intent: Idle Machinery & FactoryMesh Capacity Sharing
    if any(k in q for k in ["भट्टी", "furnace", "shredder", "मशीन", "machine", "idle", "slot", "capacity", "साझा"]):
        available_slots = [s for s in FACTORYMESH_SLOTS if s.status == "AVAILABLE"]
        top_slot = available_slots[0] if available_slots else FACTORYMESH_SLOTS[0]

        return VoiceQueryResponse(
            query=request.query,
            intent="FACTORYMESH_CAPACITY",
            spokenHindi=f"{top_slot.plantName} ({top_slot.sector}) में {top_slot.machineType} दोपहर 2:00 से 6:00 बजे तक खाली उपलब्ध है। दर ₹{top_slot.hourlyRateRupees:.0f} प्रति घंटा है।",
            spokenEnglish=f"{top_slot.plantName} in {top_slot.sector} has an idle {top_slot.machineType} available between 2 PM and 6 PM at ₹{top_slot.hourlyRateRupees:.0f}/hour.",
            data={
                "slotId": top_slot.id,
                "plantName": top_slot.plantName,
                "machineType": top_slot.machineType,
                "timeWindow": top_slot.idleTimeWindow,
                "hourlyRate": top_slot.hourlyRateRupees
            }
        )

    # 3. Intent: Circuit Board Micro-Salvage Bounties
    if any(k in q for k in ["आईसी", "ic", "chip", "pcb", "सिल्वर सैंक्टोरम", "silver", "inverter", "bounty", "तांबा", "copper", "जल"]):
        return VoiceQueryResponse(
            query=request.query,
            intent="PCB_MICRO_SALVAGE",
            spokenHindi="पुरानी इन्वर्टर प्लेटें जलाने पर सिर्फ ₹14 का तांबा मिलता है। जबकि ATmega और ESP32 चिप सही सलामत निकालने पर सिल्वर सैंक्टोरम इंदौर के रिपेयर वाले ₹180 से ₹240 नकद देते हैं।",
            spokenEnglish="Burning circuit boards yields only ₹14 copper scrap. Extracting intact ATmega328P and ESP32 chips earns ₹180 to ₹240 cash from Silver Sanctorum repair labs in Indore.",
            data={
                "arbitrageMultiplier": "12.0x",
                "topComponent": "ATmega328P-PU Microcontroller",
                "salvageBountyRupees": 180.0,
                "toxicCopperScrapRupees": 14.0,
                "preferredMarket": "Silver Sanctorum, Jail Road, Indore"
            }
        )

    # 4. Default Intent: Corridor Factory Directory & Feedstock
    plants = load_plants()
    return VoiceQueryResponse(
        query=request.query,
        intent="CORRIDOR_DIRECTORY",
        spokenHindi="इंदौर-पीथमपुर औद्योगिक गलियारे में 10 प्रमुख संयंत्र जुड़े हैं, जिनमें मालवा ऑटो कास्टिंग्स (एल्युमिनियम स्वारफ) और इंदौर डेनिम मिल्स (कॉटन ऑफकट्स) शामिल हैं।",
        spokenEnglish="The Indore-Pithampur industrial corridor connects 10 anchor manufacturing plants, including Malwa Auto Castings (Aluminum) and Indore Denim (Textile Offcuts).",
        data={
            "corridorName": "Indore-Pithampur Industrial Corridor",
            "activePlantsCount": len(plants),
            "primaryBelt": "NH-47 & Sanwer Road Industrial Area"
        }
    )
