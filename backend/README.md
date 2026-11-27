# SYMBIOMESH Backend Engine

FastAPI-powered circular industrial operating system engine for **BUILD 2036** (Indore-Pithampur Industrial Corridor).

---

## 1. Quick Launch
Run the backend server locally on port 8000:

```powershell
python run.py
```

* **Interactive API Documentation (Swagger UI):** [http://localhost:8000/docs](http://localhost:8000/docs)
* **Alternative API Documentation (ReDoc):** [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## 2. API Endpoints Overview

| Module | Route | Method | Description |
| :--- | :--- | :--- | :--- |
| **System** | `/` | `GET` | Health check and engine status |
| **System** | `/api/v1/health` | `GET` | Microservices health status |
| **Micro-Salvage** | `/api/v1/pcb/scan` | `POST` | Upload PCB photo &rarr; returns detected chip bounding boxes, ChipHealth viability, and bounties |
| **Micro-Salvage** | `/api/v1/pcb/bounties` | `GET` | Live buyer bounties from Silver Sanctorum repair shops in Indore |
| **Macro-Symbiosis** | `/api/v1/symbiosis/match` | `POST` | Ingests material passport & pairs with highest-margin industrial consumer |
| **Macro-Symbiosis** | `/api/v1/symbiosis/categories` | `GET` | Supported byproduct taxonomies (Kalundborg model) |
| **Corridor GIS** | `/api/v1/corridor/plants` | `GET` | 10+ real Pithampur manufacturing plants, coordinates, and idle machine hours |
| **Corridor GIS** | `/api/v1/corridor/route` | `POST` | Computes Google Maps corridor freight distance and logistics savings |
| **Reverse Auction** | `/api/v1/auction/lots` | `GET` | Active reverse scrap auction lots currently accepting spot bids |
| **Reverse Auction** | `/api/v1/auction/bids` | `POST` | Submits competitive spot bid from an industrial foundry |
| **Digital Escrow** | `/api/v1/escrow/weighbridge` | `POST` | Simulates certified weighbridge verification & releases payout with 5% platform fee |

---

## 3. Automated Test Suite
To verify all 5 microservices without starting the server:

```powershell
python test_backend.py
```
