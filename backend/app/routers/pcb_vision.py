from fastapi import APIRouter, File, UploadFile, HTTPException
from app.models.schemas import PCBScanResponse, ChipDefectInferenceResponse
from app.services.gemini_service import gemini_vision_service
from app.services.ml_models.pcb_classifier import pcb_defect_classifier

router = APIRouter(prefix="/pcb", tags=["Micro-Salvage PCB Vision Engine"])

@router.post("/scan", response_model=PCBScanResponse)
async def scan_circuit_board(file: UploadFile = File(None)):
    """
    Multimodal visual inspection of discarded PCB motherboards.
    Returns detected high-value microcontrollers, power MOSFETs, viability confidence score,
    and live local repair shop bounty pairings.
    """
    image_bytes = None
    if file:
        image_bytes = await file.read()
    
    result = await gemini_vision_service.analyze_circuit_board(image_bytes)
    return result

@router.post("/inspect-defect", response_model=ChipDefectInferenceResponse)
async def inspect_chip_defect(file: UploadFile = File(None)):
    """
    Direct ML Computer Vision inference using RandomForest / OpenCV gradient metrics.
    Predicts chip viability percentage, defects, and thermal scorch ratio.
    """
    image_bytes = None
    if file:
        image_bytes = await file.read()
    
    result = pcb_defect_classifier.predict_chip_health(image_bytes)
    return ChipDefectInferenceResponse(**result)

@router.get("/bounties")
async def list_active_bounties():
    """Returns real-time bounty list from electronics repair shops in Silver Sanctorum, Indore."""
    from app.services.gemini_service import load_default_bounties
    return load_default_bounties()
