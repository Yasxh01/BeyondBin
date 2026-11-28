from fastapi import APIRouter, Request
from typing import Dict, Any, Optional
import datetime
from app.models.schemas import WhatsAppWebhookRequest, WhatsAppWebhookResponse
from app.models.database import get_auction_lot
from app.routers.factorymesh import FACTORYMESH_SLOTS

router = APIRouter(prefix="/webhook", tags=["Kabaad-AI WhatsApp Webhook Simulator"])

@router.post("/whatsapp", response_model=WhatsAppWebhookResponse)
async def incoming_whatsapp_message(request: WhatsAppWebhookRequest):
    """
    Handles inbound WhatsApp webhook notifications from informal scrap collectors or factory gatekeepers.
    Parses vernacular queries (Hindi / Hinglish / English), calculates salvage arbitrage, and returns instant advice.
    """
    body = request.body.lower().strip()
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # Scenario 1: E-Waste / Inverter PCB / Circuit Board
    if any(k in body for k in ["pcb", "plate", "प्लेट", "inverter", "इन्वर्टर", "chip", "ic", "सर्किट", "तांबा", "copper", "burn", "जला"]):
        reply = (
            "नमस्ते भाई साहब! Kabaad-AI (सिम्बियो-मेश) का सुझाव:\n\n"
            "⚠️ रुकिए! इस प्लेट को एसिड में मत जलाइए।\n"
            "• जलाने पर तांबे का सिर्फ: ₹14 मिलेगा\n"
            "• इसके 4 मुख्य IC (ATmega328P) सही सलामत निकालने पर: ₹180 नकद मिलेगा!\n"
            "📈 आपको 12x ज्यादा मुनाफा मिलेगा।\n\n"
            "📍 डिलीवरी केंद्र: सिल्वर सैंक्टोरम, जेल रोड, इंदौर\n"
            "🌱 लेड व साइनाइड जहर से बचाव: 18.4 ग्राम"
        )
        audio = "भैया, प्लेट जलाओगे तो ₹14 का तांबा मिलेगा, और IC साबुत बेचोगे तो ₹180 नकद मिलेंगे। सिल्वर सैंक्टोरम ले जाओ!"
        return WhatsAppWebhookResponse(
            recipientPhone=request.fromNumber,
            replyText=reply,
            audioScriptHindi=audio,
            arbitrageGainMultiplier=12.0,
            recommendedBuyerMarket="Silver Sanctorum, Jail Road, Indore",
            action="DISPATCH_TO_REPAIR_LAB",
            timestamp=now_str
        )

    # Scenario 2: Aluminum Swarf / Factory Scrap Rates
    if any(k in body for k in ["aluminum", "एल्युमिनियम", "swarf", "रेट", "भाव", "rate", "price", "बोली", "auction"]):
        lot = get_auction_lot("lot-804") or {}
        high_bid = lot.get("highestBid", 9.50)
        leading = lot.get("leadingBidder", "Indore EcoAlloys Foundry")
        reply = (
            f"📊 पीथमपुर औद्योगिक कॉरिडोर — लाइव स्क्रैप भाव:\n\n"
            f"• सामग्री: ग्रेड 6061 एल्युमिनियम स्वारफ\n"
            f"• उच्चतम लाइव बोली: ₹{high_bid:.2f} / किलोग्राम\n"
            f"• प्रमुख खरीदार: {leading}\n"
            f"• ट्रस्ट-वे डिजिटल एस्क्रो द्वारा सुरक्षित भुगतान\n\n"
            f"क्या आप अपना लॉट सीधे इस भाव पर लॉक करना चाहते हैं? 'LOCK' लिखकर भेजें।"
        )
        audio = f"पीथमपुर में एल्युमिनियम स्वारफ का लाइव भाव ₹{high_bid:.2f} प्रति किलो चल रहा है। सबसे ऊंची बोली {leading} की है।"
        return WhatsAppWebhookResponse(
            recipientPhone=request.fromNumber,
            replyText=reply,
            audioScriptHindi=audio,
            arbitrageGainMultiplier=None,
            recommendedBuyerMarket="Pithampur Sector 1 Re-Melting Hub",
            action="LOCK_REVERSE_AUCTION_BID",
            timestamp=now_str
        )

    # Scenario 3: Default Greeting & Factory Help
    reply = (
        "नमस्ते! SYMBIOMESH (सिम्बियो-मेश) Kabaad-AI बॉट में आपका स्वागत है।\n\n"
        "आप यहां कर सकते हैं:\n"
        "1. 📸 पुरानी इन्वर्टर या इलेक्ट्रॉनिक प्लेट की फोटो भेजें (IC की सही कीमत जानने हेतु)\n"
        "2. 💰 'भाव' लिखकर पीथमपुर का लाइव स्क्रैप रेट जानें\n"
        "3. 🏭 'मशीन' लिखकर खाली इंडक्शन भट्टी या श्रेडर स्लॉट बुक करें"
    )
    audio = "नमस्ते! प्लेट की फोटो भेजें या भाव लिखकर पीथमपुर स्क्रैप का लाइव रेट जानें।"
    return WhatsAppWebhookResponse(
        recipientPhone=request.fromNumber,
        replyText=reply,
        audioScriptHindi=audio,
        arbitrageGainMultiplier=None,
        recommendedBuyerMarket="Indore-Pithampur Corridor Unified Exchange",
        action="SHOW_ASSISTANT_MENU",
        timestamp=now_str
    )

@router.get("/simulate")
async def simulate_whatsapp_dialogue(scenario: str = "pcb_salvage"):
    """
    Simulates a live WhatsApp messaging exchange for stage presentation and judges.
    Scenarios: 'pcb_salvage' | 'scrap_rate' | 'general'
    """
    if scenario == "scrap_rate":
        inbound = WhatsAppWebhookRequest(
            fromNumber="whatsapp:+919826077889",
            body="Bhaiya, aaj Pithampur me aluminum swarf ka kya bhav hai?"
        )
    else:
        inbound = WhatsAppWebhookRequest(
            fromNumber="whatsapp:+919826012345",
            body="Bhaiya, purani inverter plate aayi hai. Jalayein ya bechein?"
        )

    outbound = await incoming_whatsapp_message(inbound)

    return {
        "status": "SIMULATION_SUCCESS",
        "scenario": scenario,
        "whatsappDialogue": {
            "vendorIncomingMessage": {
                "sender": inbound.fromNumber,
                "timestamp": "14:32:10",
                "text": inbound.body
            },
            "kabaadAIBotReply": {
                "sender": outbound.senderBot,
                "timestamp": "14:32:11",
                "text": outbound.replyText,
                "voiceNoteHindi": outbound.audioScriptHindi,
                "economicArbitrageMultiplier": outbound.arbitrageGainMultiplier,
                "recommendedDestination": outbound.recommendedBuyerMarket
            }
        }
    }
