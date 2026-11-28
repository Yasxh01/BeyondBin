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

## 👥 Team Work Distribution

### 👩‍💻 Satakshi — Seller Operations Desk (`src/components/satakshi_seller/`)
Satakshi owns the industrial byproduct generator experience:
1. **`SellerDashboard.tsx`**:
   - Generator telemetry overview (e.g., Malwa Auto Castings Ltd in Pithampur Sector 1).
   - Real-time KPI cards: Monthly Byproduct Diverted (4,500 kg), Avoided Landfill Fees (₹22,500/mo), Net Symbiosis Revenue (₹279,000/mo), Scope 3 CO2 Abatement (41.4 MT).
2. **`MaterialPassportModal.tsx`**:
   - Modal form allowing plant managers to mint a new digital byproduct passport.
   - Live AI/ML Forecast integration: calls `SymbioMeshAPI.predictArbitrage()` to calculate monthly surplus and FactoryMesh idle machine routing recommendations before submitting.
3. **`EPRCertificateModal.tsx`**:
   - Cryptographically verifiable green certificate proving Extended Producer Responsibility (EPR) compliance for CPCB audits. Includes audit hash, buyer pairing, and print button.

---

### 👩‍💻 Tanisha — Buyer Marketplace & Bidding Room (`src/components/tanisha_buyer/`)
Tanisha owns the industrial buyer and procurement manager experience:
1. **`BuyerDashboard.tsx`**:
   - Secondary raw material catalog (Aluminum Swarf, Cotton-Poly Offcuts, Foundry Sand).
   - **Interactive Savings Calculator**: Sliders for volume (kg), virgin metal price (₹/kg), and corridor scrap price (₹/kg) demonstrating live cash savings (e.g. ₹725,000 / 69% saved).
2. **`AuctionRoom.tsx`**:
   - Live Reverse Scrap Auction room for spot lots (e.g., Lot #LOT-804: 4,500 kg Aluminum Swarf).
   - Active countdown timer, leading spot bid ticker, incremental bidding input (`submitBid()`), and real-time bid activity stream.
3. **`TrustWeighStepper.tsx`**:
   - Trust-Weigh digital escrow settlement stepper.
   - Dual weighbridge verification (Gross vs Tare weight $\to$ certified net weight) and instant automated seller payout calculation with 5% platform fee deduction.
4. **`VoiceAssistant.tsx`**:
   - Bilingual voice query modal supporting Hindi & English factory inquiries:
     - *"पीथमपुर में एल्युमिनियम स्क्रैप के रेट क्या हैं?"*
     - *"प्रतिभा सिंटेक्स के पास कौन सा वेस्ट मटेरियल उपलब्ध है?"*
     - *"Show nearest idle induction furnace in corridor"*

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
        ├── satakshi_seller/     # Satakshi's domain
        │   ├── SellerDashboard.tsx
        │   ├── MaterialPassportModal.tsx
        │   └── EPRCertificateModal.tsx
        ├── tanisha_buyer/       # Tanisha's domain
        │   ├── BuyerDashboard.tsx
        │   ├── AuctionRoom.tsx
        │   ├── TrustWeighStepper.tsx
        │   └── VoiceAssistant.tsx
        └── shared/              # Shared components & Yash's visual demos
            ├── Navbar.tsx
            ├── PCBScanner.tsx
            └── CorridorMap.tsx
```

---

## 🏆 Demo Day Pitch Sequence (3-Minute Presentation)
1. **0:00 - 0:45 (Yash):** Open `Micro-Salvage PCB (Yash)` view. Show computer vision detecting healthy ATmega328P and ESP32 chips with a 12.0x arbitrage gain over toxic copper melting, saving ₹550/board and routing to Silver Sanctorum repair shops.
2. **0:45 - 1:45 (Satakshi):** Switch to `Seller Desk (Satakshi)`. Walk through Malwa Auto Castings telemetry, click *+ Mint Material Passport*, demonstrate the live AI/ML Arbitrage Estimator predicting ₹341,785 monthly surplus, and display the cryptographically signed EPR Certificate.
3. **1:45 - 2:45 (Tanisha):** Switch to `Buyer Market (Tanisha)`. Show the Interactive Savings Calculator (69% cost reduction), place a live bid in the `Live Scrap Auction` room, and demonstrate the `Trust-Weigh Escrow` dual weighbridge verification. Conclude with a quick voice query in Hindi using the `Voice Assistant`.
4. **2:45 - 3:00 (All):** Open `Corridor GIS` showing the live Pithampur-Indore industrial network, answering jury questions.
