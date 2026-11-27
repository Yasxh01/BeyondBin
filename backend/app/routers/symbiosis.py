from fastapi import APIRouter
from typing import List
from app.models.schemas import (
    MaterialPassportCreate, 
    MaterialPassportResponse, 
    ByproductCategory,
    ArbitrageMLRequest,
    ArbitrageMLResponse
)
from app.services.matching_engine import symbiosis_matching_engine, SYMBIOSIS_TAXONOMY
from app.services.ml_models.arbitrage_predictor import symbiosis_arbitrage_predictor

router = APIRouter(prefix="/symbiosis", tags=["Macro-Symbiosis Waste2Value Engine"])

@router.post("/match", response_model=MaterialPassportResponse)
async def create_material_passport_and_match(data: MaterialPassportCreate):
    """
    Ingests factory byproduct parameters and executes bipartite graph matching
    to find the highest-margin industrial consumer in the Pithampur Corridor.
    """
    return symbiosis_matching_engine.evaluate_passport(data)

@router.post("/predict-arbitrage", response_model=ArbitrageMLResponse)
async def predict_symbiosis_arbitrage(req: ArbitrageMLRequest):
    """
    Predicts economic arbitrage surplus, Scope 3 CO2 offset, and FactoryMesh
    idle processing requirements using GradientBoostingRegressor & RandomForest.
    """
    pred = symbiosis_arbitrage_predictor.predict_arbitrage(
        category_str=req.category.value,
        tonnage_kg=req.tonnageKg,
        moisture_pct=req.moisturePercent,
        purity_pct=req.purityPercent,
        disposal_cost=req.currentDisposalCostPerKg,
        distance_km=req.corridorDistanceKm
    )
    return ArbitrageMLResponse(
        category=req.category.value,
        tonnageKg=req.tonnageKg,
        **pred
    )

@router.get("/categories")
async def list_byproduct_categories():
    """Lists supported industrial byproduct categories under the Kalundborg symbiosis model."""
    return [
        {
            "category": cat.value,
            "application": val["application"],
            "targetIndustry": val["targetIndustry"],
            "compatibleBuyer": val["compatibleBuyer"],
            "co2FactorPerKg": val["co2FactorPerKg"]
        }
        for cat, val in SYMBIOSIS_TAXONOMY.items()
    ]
