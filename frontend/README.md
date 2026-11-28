# 🌐 SYMBIOMESH (सिम्बियो-मेश) — Frontend Engineering Guide

Welcome to the frontend workspace for **SYMBIOMESH (सिम्बियो-मेश)**, engineered for the **BUILD 2036 Hackathon** at Brilliant Convention Centre, Indore.

This frontend is cleanly separated from the backend (`backend/`) and comes pre-structured with TypeScript interfaces, offline data fallbacks, and modular components divided between **Satakshi** and **Tanisha**.

---

## 🚀 Quick Start (Running Locally)

```bash
cd frontend
npm install
npm run dev
```
The application will launch at `http://localhost:3000`.

> **Note on Backend Connection:**
> The frontend is pre-wired to talk to Yash's FastAPI backend running at `http://127.0.0.1:8000`. If the backend is running, it fetches live data. If offline or presenting without Wi-Fi, it seamlessly falls back to high-fidelity mock datasets in `src/data/` so your stage demo never crashes!

---

## 👥 Components & Modules

### 🛒 Buyer Marketplace & Bidding Room (`src/components/buyer/`)
1. **`BuyerDashboard.tsx`**:
   - Secondary raw material catalog (Aluminum Swarf, Cotton-Poly Offcuts, Foundry Sand).
   - **Interactive Savings Calculator**: Sliders for volume (kg), virgin metal price (₹/kg), and corridor scrap price (₹/kg) demonstrating live cash savings (e.g. ₹725,000 / 69% saved).
2. **`AuctionRoom.tsx`**:
   - Live Reverse Scrap Auction room for spot lots (e.g., Lot #LOT-PTH-402: 5,000 kg Textile Offcuts / Lot #lot-804: 4,500 kg Aluminum Swarf).
   - Active countdown timer, leading spot bid ticker, incremental bidding input (`submitBid()`), and real-time bid activity stream.
3. **`TrustWeighStepper.tsx`**:
   - Trust-Weigh digital escrow settlement stepper.
   - Dual weighbridge verification (Gross vs Tare weight $\to$ certified net weight) and instant automated seller payout calculation with 5% platform fee deduction.
4. **`VoiceAssistant.tsx`**:
   - Bilingual voice query assistant supporting Hindi & English scrap inquiries:
     - *"पीथमपुर में एल्युमिनियम स्क्रैप के रेट क्या हैं?"*
     - *"भैया, IC बेचोगे तो ₹180 मिलेंगे!"*
     - Web Speech API native audio synthesis.

---

### 🔬 Shared & Core Engines (`src/components/shared/`)
1. **`Navbar.tsx`**: Top header with navigation tabs between Buyer Marketplace, Micro-Salvage PCB, and Corridor GIS.
2. **`PCBScanner.tsx`**: Circuit board visual AI component detection, defect audit, and 12x salvage arbitrage.
3. **`CorridorMap.tsx`**: Pithampur-Indore industrial network GIS map with real plant telemetry.

---

### 👨‍💻 Yash — Backend, ML Models & Core Systems (`backend/`)
Yash owns the core Python backend, computer vision, and machine learning:
1. **`backend/app/services/ml_models/pcb_classifier.py`**:
   - Computer vision model using optical Laplacian edge sharpness, brightness, and thermal scorch pixel ratio with a Random Forest Classifier to assess viability score (0–100%) and prevent toxic acid burning.
2. **`backend/app/services/ml_models/arbitrage_predictor.py`**:
   - Circular economy economic arbitrage predictor using Gradient Boosting Regressor & Random Forest Classifier.
3. **`src/components/shared/PCBScanner.tsx`**:
   - Shared micro-salvage visual inspection tool displaying interactive bounding boxes, chip viability scores, and direct bounty pairings with electronics repair labs in Silver Sanctorum, Indore.
4. **`src/components/shared/CorridorMap.tsx`**:
   - Interactive GIS map showing the 10 real industrial plants in Pithampur and Sanwer Road with idle machine capacities.

---

## 📂 File Architecture

```
frontend/
├── index.html                   # HTML entry point with Tailwind CDN & fonts
├── package.json                 # React 18, Vite & Lucide icons
├── vite.config.ts               # Vite configuration (port 3000)
├── README.md                    # This guide
└── src/
    ├── App.tsx                  # Main unified shell connecting Seller and Buyer
    ├── main.tsx                 # React DOM mount
    ├── index.css                # Base styles
    ├── types/
    │   └── index.ts             # TypeScript definitions matching backend Pydantic models
    ├── data/
    │   ├── pithampur_plants.json# 10 Pithampur corridor plants with GPS coordinates
    │   └── pcb_bounties.json    # Silver Sanctorum repair shop bounties
    ├── services/
    │   └── api.ts               # Clean typed fetch client with offline fallbacks
    └── components/
        ├── buyer/               # Buyer marketplace domain
        │   ├── BuyerDashboard.tsx
        │   ├── AuctionRoom.tsx
        │   ├── TrustWeighStepper.tsx
        │   └── VoiceAssistant.tsx
        └── shared/              # Shared components & visual engines
            ├── Navbar.tsx
            ├── PCBScanner.tsx
            └── CorridorMap.tsx
```

---

## 🏆 Demo Day Pitch Sequence (3-Minute Presentation)
1. **0:00 - 1:00 (Yash):** Open `Micro-Salvage PCB` view. Show computer vision detecting healthy ATmega328P and ESP32 chips with a 12.0x arbitrage gain over toxic copper melting, saving ₹550/board and routing to Silver Sanctorum repair shops.
2. **1:00 - 2:30 (Tanisha):** Switch to `Buyer Marketplace`. Show the Interactive Savings Calculator (69% cost reduction), place a live bid in the `Live Scrap Auction` room, and demonstrate the `Trust-Weigh Escrow` dual weighbridge verification. Conclude with a quick voice query in Hindi using the `Voice Assistant`.
3. **2:30 - 3:00 (All):** Open `Corridor GIS` showing the live Pithampur-Indore industrial network, answering jury questions.
