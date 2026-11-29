from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import pcb_vision, symbiosis, auction, corridor_gis, escrow, factorymesh, esg_ledger, voice_nlp, webhook, auth

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="""
    **BeyondBin (बियॉन्ड-बिन)** — Autonomous Circular Industrial Operating System.
    Engineered for the **Indore-Pithampur Industrial Corridor** ("Detroit of India") for **BUILD 2036**.
    
    * **Micro-Salvage Engine:** Visual AI PCB component detection, ChipHealth defect audit, and repair bounty matching.
    * **Macro-Symbiosis Engine:** Industrial byproduct matching (Kalundborg matrix), reverse scrap auction, and Google Maps corridor logistics.
    * **FactoryMesh Capacity Sharing:** Real-time idle machinery slot booking for byproduct pre-processing.
    * **Commercial Escrow:** Trust-Weigh digital weighbridge verification and 5% commission settlement.
    * **Bilingual Voice NLP:** Vernacular Hindi/Hinglish Kabaad-AI conversational broker for informal recyclers.
    * **Corridor ESG Ledger:** Real-time CPCB compliance tracking, Scope 3 CO2 abatement, and landfill diversion ledger.
    * **WhatsApp Kabaad-AI Webhook:** Omnichannel Twilio / Meta Cloud API gateway for vernacular scrap inquiries.
    """,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration to allow local Next.js frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routers under API v1
app.include_router(pcb_vision.router, prefix=settings.API_V1_STR)
app.include_router(symbiosis.router, prefix=settings.API_V1_STR)
app.include_router(auction.router, prefix=settings.API_V1_STR)
app.include_router(corridor_gis.router, prefix=settings.API_V1_STR)
app.include_router(corridor_gis.gis_router, prefix=settings.API_V1_STR)
app.include_router(escrow.router, prefix=settings.API_V1_STR)
app.include_router(factorymesh.router, prefix=settings.API_V1_STR)
app.include_router(esg_ledger.router, prefix=settings.API_V1_STR)
app.include_router(voice_nlp.router, prefix=settings.API_V1_STR)
app.include_router(webhook.router, prefix=settings.API_V1_STR)
app.include_router(auth.router, prefix=settings.API_V1_STR)

@app.get("/")
async def root():
    return {
        "project": "BeyondBin",
        "hindiName": "बियॉन्ड-बिन",
        "tagline": "Autonomous Circular Industrial Symbiosis & Component Recovery Network",
        "hackathon": "BUILD 2036 • 11th TiE Global Summit (Indore)",
        "status": "OPERATIONAL",
        "apiDocumentation": "/docs"
    }

@app.get("/api/v1/health")
async def health_check():
    return {
        "status": "HEALTHY",
        "version": settings.VERSION,
        "activeEngines": [
            "PCB_VISION_AI", 
            "SYMBIOSIS_MATCHMAKER", 
            "CORRIDOR_GIS", 
            "REVERSE_AUCTION_WEBSOCKETS", 
            "FACTORYMESH_SHARING",
            "DIGITAL_ESCROW",
            "BILINGUAL_VOICE_NLP",
            "ESG_CIRCULARITY_LEDGER",
            "WHATSAPP_KABAAD_AI_WEBHOOK"
        ]
    }
