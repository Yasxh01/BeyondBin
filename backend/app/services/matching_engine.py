from typing import Dict, Any, Tuple
from app.models.schemas import ByproductCategory, MaterialPassportCreate, MaterialPassportResponse
from app.config import settings
import datetime

# Kalundborg Symbiosis Taxonomy for Pithampur manufacturing sectors
SYMBIOSIS_TAXONOMY: Dict[ByproductCategory, Dict[str, Any]] = {
    ByproductCategory.TEXTILE_OFFCUTS: {
        "application": "Acoustic Fiber Insulation Panels & Automotive Padding",
        "targetIndustry": "Acoustic Insulation / Building Products",
        "compatibleBuyer": "EcoPanel Acoustic Solutions (Pithampur SEZ)",
        "virginReplacementCostPerKg": 22.0,
        "salvageScrapValuePerKg": 8.5,
        "co2FactorPerKg": 2.8 # 2.8 kg CO2 saved per kg upcycled cotton/poly
    },
    ByproductCategory.ALUMINUM_SWARF: {
        "application": "Secondary Ingot Re-Melting & Die-Casting",
        "targetIndustry": "Secondary Aluminum Foundries",
        "compatibleBuyer": "Indore EcoAlloys Re-Melting (Sanwer Road)",
        "virginReplacementCostPerKg": 180.0,
        "salvageScrapValuePerKg": 115.0,
        "co2FactorPerKg": 9.2 # 9.2 kg CO2 saved per kg recycled aluminum
    },
    ByproductCategory.FOUNDRY_SAND: {
        "application": "Ready-Mix Concrete & Geopolymer Green Paving Blocks",
        "targetIndustry": "Eco-Building Materials & Civil Infrastructure",
        "compatibleBuyer": "Pithampur Green Cement Blocks (Sector 2)",
        "virginReplacementCostPerKg": 3.5,
        "salvageScrapValuePerKg": 1.2,
        "co2FactorPerKg": 0.4
    },
    ByproductCategory.WOOD_RESIDUE: {
        "application": "High-Density Biomass Briquettes & Particleboard",
        "targetIndustry": "Biofuel & Particleboard Manufacturing",
        "compatibleBuyer": "Malwa Bio-Energy Pellets (Pithampur Sector 3)",
        "virginReplacementCostPerKg": 6.0,
        "salvageScrapValuePerKg": 2.8,
        "co2FactorPerKg": 1.5
    },
    ByproductCategory.SPENT_SOLVENT: {
        "application": "Fractional Distillation & Industrial Solvent Recovery",
        "targetIndustry": "Specialty Chemical Recycling",
        "compatibleBuyer": "Narmada Chemical Reclamation (Pithampur Sector 1)",
        "virginReplacementCostPerKg": 65.0,
        "salvageScrapValuePerKg": 28.0,
        "co2FactorPerKg": 4.1
    }
}

class SymbiosisMatchingEngine:
    def evaluate_passport(self, data: MaterialPassportCreate) -> MaterialPassportResponse:
        mapping = SYMBIOSIS_TAXONOMY.get(data.category, SYMBIOSIS_TAXONOMY[ByproductCategory.TEXTILE_OFFCUTS])
        
        # Economic Arbitrage Calculation:
        # Producer Benefit = Disposal Cost Avoided + Scrap Sales Revenue
        # Buyer Benefit = Virgin Material Cost Avoided - (Scrap Cost + Freight)
        freight = settings.AVERAGE_CORRIDOR_FREIGHT_PER_KG
        unit_net_surplus = (mapping["virginReplacementCostPerKg"] - mapping["salvageScrapValuePerKg"] - freight) + data.currentDisposalCostPerKg
        monthly_benefit = round(data.monthlyTonnageKg * max(unit_net_surplus, 5.0), 2)

        passport_id = f"PASSPORT-{datetime.datetime.now().strftime('%Y%m%d%H%M%S')}"

        return MaterialPassportResponse(
            id=passport_id,
            plantName=data.plantName,
            sector=data.sector,
            category=data.category,
            materialName=data.materialName,
            monthlyTonnageKg=data.monthlyTonnageKg,
            moisturePercent=data.moisturePercent,
            purityPercent=data.purityPercent,
            isHazardous=data.isHazardous,
            currentDisposalCostPerKg=data.currentDisposalCostPerKg,
            recommendedApplication=mapping["application"],
            targetBuyerIndustry=mapping["targetIndustry"],
            compatibleBuyerPlant=mapping["compatibleBuyer"],
            potentialMonthlyBenefitRupees=monthly_benefit,
            createdAt=datetime.datetime.now().isoformat()
        )

symbiosis_matching_engine = SymbiosisMatchingEngine()
