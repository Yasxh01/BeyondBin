from fastapi import APIRouter, File, UploadFile, HTTPException, Request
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

@router.post("/inspect-defect")
async def inspect_chip_defect(request: Request):
    """
    Direct ML Computer Vision inference using RandomForest on optical metrics.
    Accepts either JSON metrics payload or multipart/form-data image file.
    """
    content_type = request.headers.get("content-type", "")
    if "application/json" in content_type:
        try:
            body = await request.json()
            return pcb_defect_classifier.predict_chip_defect_from_metrics(body)
        except Exception:
            return pcb_defect_classifier.predict_chip_health(None)
    elif "multipart/form-data" in content_type:
        form = await request.form()
        uploaded_file = form.get("file")
        image_bytes = None
        if uploaded_file and hasattr(uploaded_file, "read"):
            image_bytes = await uploaded_file.read()
        return pcb_defect_classifier.predict_chip_health(image_bytes)
    else:
        return pcb_defect_classifier.predict_chip_health(None)

@router.get("/bounties")
async def list_active_bounties():
    """Returns real-time bounty list from electronics repair shops in Silver Sanctorum, Indore."""
    from app.services.gemini_service import load_default_bounties
    return load_default_bounties()
