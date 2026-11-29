# BeyondBin

**Autonomous Circular Industrial Symbiosis & Component Recovery Network**  
*Engineered for the Indore-Pithampur Industrial Corridor ("Detroit of India") for BUILD 2036 (Official Hackathon of the 11th TiE Global Summit, Brilliant Convention Centre, Indore).*

[![Python 3.11+](https://img.shields.io/badge/python-3.11+-blue.svg)](https://www.python.org/downloads/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688.svg?logo=fastapi)](https://fastapi.tiangolo.com)
[![React 18](https://img.shields.io/badge/React-18.2+-61DAFB.svg?logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5.1+-646CFF.svg?logo=vite)](https://vitejs.dev)
[![Render](https://img.shields.io/badge/Render-Backend%20Live-46E3B7.svg?logo=render)](https://beyondbin.onrender.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)

---

## 🌐 Live Production Gateways

* 🚀 **Production Backend (Render):** [https://beyondbin.onrender.com](https://beyondbin.onrender.com)
* 📖 **Interactive Swagger Docs:** [https://beyondbin.onrender.com/docs](https://beyondbin.onrender.com/docs)
* 🟢 **Live Health Endpoint:** [https://beyondbin.onrender.com/api/v1/health](https://beyondbin.onrender.com/api/v1/health)
* 💻 **Frontend Client:** Deployed on Vercel with Single-Page Application (SPA) routing.

---

## 🏛️ Platform Architecture & Operational Engines

BeyondBin bridges informal scrap recyclers with modern manufacturing hubs across Pithampur Sector 1–3 and Sanwer Road:

1. **Micro-Salvage Vision Engine (`/api/v1/pcb`)**: Multimodal visual component detection and ML-based crater/burn defect classification (`RandomForestClassifier`) paired directly with Silver Sanctorum electronics repair bounties.
2. **Macro-Symbiosis Matchmaker (`/api/v1/symbiosis`)**: Kalundborg circular exchange matrix with $\text{CO}_2$ abatement forecasting (`GradientBoostingRegressor`, $R^2 = 0.96$).
3. **Reverse Scrap Auction Engine (`/api/v1/auction`)**: Real-time spot bidding with SQLite persistence and WebSocket feed.
4. **Corridor GIS Telemetry (`/api/v1/corridor`)**: 10 anchor manufacturing plants with NH-47 logistics routing and freight computation.
5. **FactoryMesh Capacity Sharing (`/api/v1/factorymesh`)**: Hourly idle machine booking (furnaces, shredders, briquetters).
6. **Trust-Weigh Commercial Escrow (`/api/v1/escrow`)**: Electronic weighbridge verification and automated 5% commission settlement.
7. **Bilingual Voice NLP Engine (`/api/v1/voice`)**: Conversational Hindi and English NLP intent broker for vernacular scrap pricing.
8. **Omnichannel WhatsApp Webhook (`/api/v1/webhook`)**: Twilio and Meta Cloud API integration for informal recyclers.
9. **Corridor ESG Ledger (`/api/v1/esg`)**: Real-time CPCB EPR certificate verification, Scope 3 $\text{CO}_2$ abatement, and landfill diversion tracking.
10. **Role-Based Industrial Workspaces**: Specialized portals for Factory Sellers, Material Buyers, Chip Technicians, and Corridor Regulators.

---

## ⏱️ Render Inactivity Handling (Solution B Implemented)

On Render's free tier, services automatically sleep after 15 minutes of inactivity. BeyondBin handles this automatically through a 2-tier strategy:

1. **Solution B: GitHub Actions Keep-Alive Workflow** (`.github/workflows/keep-alive.yml`):
   * Automatically fires a scheduled cron ping every 14 minutes (`*/14 * * * *`) directly to `https://beyondbin.onrender.com/api/v1/health`.
   * Keeps the Render native Python container warm and active 24/7 without manual intervention.
   * Can also be triggered manually anytime via the GitHub Actions tab.
2. **Client-Side Background Warm-up**:
   * As soon as a user opens the frontend on Vercel, a silent background ping awakens the backend container so it is ready before they log in.

---

## 🚀 Quick Launch (Local Development)

### 1. Backend (FastAPI + ML Engines)

```bash
# Navigate to backend directory
cd backend

# Install native Python dependencies
pip install -r requirements.txt

# Run FastAPI backend with auto-reload
python run.py
```
* Local Swagger Docs: `http://localhost:8000/docs`
* Run Automated Smoke Tests: `python backend/test_backend.py`

### 2. Frontend (React + Vite + Tailwind)

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Run local development server
npm run dev
```
* Local Dashboard: `http://localhost:3000`

---

## 🧪 Testing & Verification

Run the comprehensive test suite verifying all 11 backend modules, ML models, SQLite database, and vision engines:

```bash
python backend/test_backend.py
```
*Expected output: `ALL 11 BACKEND MODULES + AUTHENTICATION + 2 MACHINE LEARNING ENGINES + WEBSOCKETS + SQLITE PERSISTENCE VERIFIED (100% PASSING)`.*

---

## 👥 Team & Hackathon

* **Project:** BeyondBin
* **Hackathon:** BUILD 2036 • 11th TiE Global Summit
* **Location:** Brilliant Convention Centre, Indore, MP
