from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from app.models.schemas import (
    MachineSlot, 
    MachineSlotBookingCreate, 
    MachineSlotBookingResponse,
    ByproductCategory
)
from app.models.database import save_machine_booking
import datetime
import uuid

router = APIRouter(prefix="/factorymesh", tags=["FactoryMesh Idle Machine Capacity Sharing"])

# Ground-truth idle machine capacity in Pithampur Corridor
FACTORYMESH_SLOTS: List[MachineSlot] = [
    MachineSlot(
        id="slot-01",
        plantId="plant-01",
        plantName="Malwa Auto Castings Ltd",
        sector="Pithampur Sector 1",
        machineType="Induction Melting Furnace (2.5 Ton)",
        idleTimeWindow="14:00 - 18:00 (Daily)",
        hourlyRateRupees=1500.0,
        capacityKgPerHour=1200.0,
        status="AVAILABLE"
    ),
    MachineSlot(
        id="slot-02",
        plantId="plant-02",
        plantName="Indore Denim Weaving Mills",
        sector="Pithampur Sector 2",
        machineType="High-Torque Industrial Fabric Shredder",
        idleTimeWindow="10:00 - 14:00 (Daily)",
        hourlyRateRupees=850.0,
        capacityKgPerHour=800.0,
        status="AVAILABLE"
    ),
    MachineSlot(
        id="slot-03",
        plantId="plant-04",
        plantName="Indore Heavy Engineering Corp",
        sector="Sanwer Road Industrial Area",
        machineType="Hydraulic Swarf Briquette Compactor",
        idleTimeWindow="12:00 - 16:00 (Daily)",
        hourlyRateRupees=950.0,
        capacityKgPerHour=1500.0,
        status="AVAILABLE"
    ),
    MachineSlot(
        id="slot-04",
        plantId="plant-06",
        plantName="Shree Ram Foundries & Steel",
        sector="Pithampur Sector 3",
        machineType="Fluidized Bed Sand Thermal Reclamation Unit",
        idleTimeWindow="20:00 - 24:00 (Daily)",
        hourlyRateRupees=1800.0,
        capacityKgPerHour=2500.0,
        status="AVAILABLE"
    ),
    MachineSlot(
        id="slot-05",
        plantId="plant-10",
        plantName="Malwa Bio-Energy Pellets",
        sector="Pithampur Sector 3",
        machineType="Ring-Die Biomass Pelletizing Mill",
        idleTimeWindow="06:00 - 10:00 (Daily)",
        hourlyRateRupees=750.0,
        capacityKgPerHour=1000.0,
        status="AVAILABLE"
    )
]

BOOKINGS_STATE: List[MachineSlotBookingResponse] = []

@router.get("/slots", response_model=List[MachineSlot])
async def list_available_machine_slots(
    status: Optional[str] = None
):
    """
    Lists idle industrial machinery capacity across Pithampur plants.
    Enables byproduct pre-processing (shredding, briquetting, melting) during non-peak factory shifts.
    """
    if status and isinstance(status, str):
        return [s for s in FACTORYMESH_SLOTS if s.status.upper() == status.upper()]
    return FACTORYMESH_SLOTS

@router.post("/book", response_model=MachineSlotBookingResponse)
async def book_machine_capacity_slot(booking: MachineSlotBookingCreate):
    """
    Reserves an idle machine slot to transform byproduct material before delivery to buyer.
    """
    slot = next((s for s in FACTORYMESH_SLOTS if s.id == booking.slotId), None)
    if not slot:
        raise HTTPException(status_code=404, detail=f"Machine slot {booking.slotId} not found")

    if slot.status == "BOOKED":
        raise HTTPException(status_code=400, detail=f"Machine slot {booking.slotId} is already booked for this window")

    # Compute booking economics
    total_cost = slot.hourlyRateRupees * booking.hoursRequested
    now = datetime.datetime.now()
    booking_code = f"FM-{slot.sector.split()[-1]}-{uuid.uuid4().hex[:6].upper()}"

    res = MachineSlotBookingResponse(
        bookingId=f"book-{len(BOOKINGS_STATE) + 101}",
        slotId=slot.id,
        machineType=slot.machineType,
        hostPlantName=slot.plantName,
        clientPlantName=booking.bookingPlantName,
        hoursBooked=booking.hoursRequested,
        totalCostRupees=total_cost,
        status="CONFIRMED_RESERVED",
        bookingCode=booking_code,
        timestamp=now.strftime("%Y-%m-%d %H:%M:%S")
    )

    # Mark slot as booked & persist booking in memory and SQLite
    slot.status = "BOOKED"
    BOOKINGS_STATE.insert(0, res)
    try:
        save_machine_booking({
            "bookingId": res.bookingId,
            "slotId": res.slotId,
            "machineType": res.machineType,
            "hostPlantName": res.hostPlantName,
            "clientPlantName": res.clientPlantName,
            "byproductCategory": booking.byproductCategory.value,
            "tonnageToProcessKg": booking.tonnageToProcessKg,
            "hoursBooked": res.hoursBooked,
            "totalCostRupees": res.totalCostRupees,
            "status": res.status,
            "bookingCode": res.bookingCode,
            "timestamp": res.timestamp
        })
    except Exception:
        pass

    return res

@router.get("/bookings", response_model=List[MachineSlotBookingResponse])
async def list_corridor_machine_bookings():
    """Returns real-time log of machine sharing bookings across the Pithampur corridor."""
    return BOOKINGS_STATE
