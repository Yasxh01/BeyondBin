from fastapi import APIRouter
from typing import List, Dict, Any
from app.models.schemas import PlantLocation
from app.services.routing_service import corridor_routing_service

router = APIRouter(prefix="/corridor", tags=["Pithampur Corridor GIS & Routing"])
gis_router = APIRouter(prefix="/gis", tags=["Pithampur Corridor GIS & Routing (Alias)"])

@router.get("/plants", response_model=List[PlantLocation])
@gis_router.get("/plants", response_model=List[PlantLocation])
async def list_corridor_plants():
    """Returns real manufacturing plants, foundries, and scrap consumers across Pithampur and Sanwer Road."""
    return corridor_routing_service.get_all_plants()

@router.post("/route")
async def calculate_logistics_route(originId: str, destinationId: str, weightKg: float = 5000.0) -> Dict[str, Any]:
    """Calculates Google Maps corridor distance, transit time, and freight cost per metric ton."""
    return corridor_routing_service.compute_freight_logistics(originId, destinationId, weightKg)
