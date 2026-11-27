# SYMBIOMESH (सिम्बियो-मेश)

**Autonomous Industrial Symbiosis & Micro-Salvage Operating System**
Built for **BUILD 2036** (Official Hackathon of the 11th TiE Global Summit, Brilliant Convention Centre, Indore).

---

## 🏛️ Repository Partitioning

This repository follows a strict partitioned architecture:

* 📁 **`backend/`** — **FastAPI Microservices & AI/ML Engines (Tech Lead: Yash)**
  * Micro-Salvage PCB Vision & Defect Classifier (`RandomForest` + OpenCV gradient metrics)
  * Symbiosis Arbitrage & $\text{CO}_2$ Predictor (`GradientBoostingRegressor`)
  * Reverse Scrap Auction Spot Bidding Engine
  * Pithampur Industrial Corridor GIS Telemetry & Routing (NH-47)
  * Trust-Weigh Digital Escrow Settlement Engine
  * Persisted Trained Models (`.pkl`) & Automated Verification Test Suite

> *Frontend client partitions (`frontend/`) for Seller Operations and Buyer Marketplace are maintained independently by Satakshi and Tanisha.*

---

## 🚀 Quick Launch (Backend)

```bash
cd backend
pip install -r requirements.txt
python run.py
```
* **API Documentation (Swagger UI):** `http://localhost:8000/docs`
* **ML Showcase CLI:** `python backend/demo_ml.py`
* **Automated Smoke Tests:** `python backend/test_backend.py`
