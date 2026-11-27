"""
SYMBIOMESH (सिम्बियो-मेश) - Machine Learning Live CLI Showcase
Demonstrates both trained ML models with sample inputs and real-time predictions.
Run with: python backend/demo_ml.py
"""

import sys
import os
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.services.ml_models.pcb_classifier import pcb_defect_classifier
from app.services.ml_models.arbitrage_predictor import symbiosis_arbitrage_predictor
import numpy as np

def run_ml_showcase():
    print("=" * 78)
    print("      SYMBIOMESH (सिम्बियो-मेश) - AI/ML INDUSTRIAL PREDICTION ENGINE")
    print("      Corridor: Indore-Pithampur Industrial Belt ('Detroit of India')")
    print("=" * 78)

    # -------------------------------------------------------------
    # MODEL 1: COMPUTER VISION MICRO-DEFECT CLASSIFIER
    # -------------------------------------------------------------
    print("\n" + "🔹" * 3 + " [MODEL 1] PCB DEFECT & VIABILITY CLASSIFIER (RandomForest + CV) " + "🔹" * 3)
    print("  Architecture: Random Forest Classifier (50 Trees) + Laplacian Gradient & Thermal Scorch Analysis")
    print("  Purpose: Salvage microchips from discarded circuit boards vs. toxic acid burning\n")

    test_scenarios = [
        ("Clean Motherboard (Undamaged ATmega/ESP32)", np.array([[145.0, 245.0, 0.04, 89.0]], dtype=np.float32)),
        ("Burnt Power Supply (Thermal Scorch Marks)", np.array([[80.0, 175.0, 0.42, 48.0]], dtype=np.float32)),
        ("Cracked Industrial Inverter PCB (Fractured Legs)", np.array([[52.0, 110.0, 0.70, 28.0]], dtype=np.float32))
    ]

    for label, feat in test_scenarios:
        probs = pcb_defect_classifier.model.predict_proba(feat)[0]
        status = pcb_defect_classifier.classes[int(np.argmax(probs))]
        viability = round(float(probs[2] * 96.0 + probs[1] * 68.0 + probs[0] * 22.0), 1)
        
        print(f"  ▶ SCENARIO: {label}")
        print(f"    - Input Metrics: Brightness={feat[0][0]:.1f}, Edge Sharpness={feat[0][1]:.1f}, Scorch Ratio={feat[0][2]:.2f}")
        print(f"    - Predicted Health Status: [{status}]")
        print(f"    - Component Viability: {viability}% (Model Confidence: {max(probs)*100:.1f}%)")
        action = "✅ Salvage for Silver Sanctorum repair shops" if viability > 65 else "⚠️ Route to secondary raw-material extraction"
        print(f"    - Recommended Action: {action}\n")

    # -------------------------------------------------------------
    # MODEL 2: CIRCULAR ECONOMY ARBITRAGE PREDICTOR
    # -------------------------------------------------------------
    print("🔹" * 3 + " [MODEL 2] SYMBIOSIS ARBITRAGE & CO2 PREDICTOR (Gradient Boosting) " + "🔹" * 3)
    print("  Architecture: GradientBoostingRegressor + RandomForest Classification")
    print("  Purpose: Predict economic surplus, Scope 3 CO2 offset, and FactoryMesh machine routing\n")

    industrial_byproducts = [
        {"category": "ALUMINUM_SWARF", "tonnage": 5000, "moisture": 3.0, "purity": 96.0, "disposal_cost": 6.0, "dist": 14.2, "source": "Malwa Auto Castings"},
        {"category": "TEXTILE_OFFCUTS", "tonnage": 3500, "moisture": 18.0, "purity": 88.0, "disposal_cost": 4.5, "dist": 8.0, "source": "Pratibha Syntex"},
        {"category": "FOUNDRY_SAND", "tonnage": 12000, "moisture": 8.0, "purity": 92.0, "disposal_cost": 3.0, "dist": 22.5, "source": "Eicher Powertrain"}
    ]

    for item in industrial_byproducts:
        res = symbiosis_arbitrage_predictor.predict_arbitrage(
            category_str=item["category"],
            tonnage_kg=item["tonnage"],
            moisture_pct=item["moisture"],
            purity_pct=item["purity"],
            disposal_cost=item["disposal_cost"],
            distance_km=item["dist"]
        )

        print(f"  ▶ BYPRODUCT: {item['category']} ({item['tonnage']} kg/mo) from {item['source']}")
        print(f"    - Corridor Haul Distance: {item['dist']} km")
        print(f"    - Predicted Monthly Economic Surplus: ₹{res['predictedMonthlySurplusRupees']:,.2f}")
        print(f"    - Projected Annual Financial Gain:   ₹{res['projectedAnnualSavingsRupees']:,.2f}")
        print(f"    - Avoided Scope 3 CO2 Emissions:     {res['co2OffsetMetricTons']} Metric Tons")
        print(f"    - FactoryMesh Machine Required:      {'YES (Intermediate Pre-processing)' if res['intermediateProcessingRequired'] else 'NO (Direct Buyer Kiln)'}")
        print(f"    - Logistics Recommendation:          {res['processingRecommendation']}\n")

    print("=" * 78)
    print("  🚀 ML MODELS STATUS: TRAINED, PERSISTED (.pkl), AND READY FOR LIVE PITCH")
    print("=" * 78)

if __name__ == "__main__":
    run_ml_showcase()
