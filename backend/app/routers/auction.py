from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect
from typing import List, Dict
from app.models.schemas import AuctionBidCreate, AuctionBidResponse
from app.models.database import get_auction_lot, save_auction_bid
import datetime
import json

router = APIRouter(prefix="/auction", tags=["Live Reverse Scrap Auction Room"])

# In-memory spot bidding state for the live hackathon demo
AUCTION_STATE = {
    "lot-804": {
        "material": "Grade 6061 Aluminum Swarf (4,500 kg)",
        "seller": "Malwa Auto Castings Ltd (Pithampur Sector 1)",
        "highestBid": 8.50,
        "leadingBidder": "Indore EcoAlloys Foundry",
        "secondsRemaining": 245,
        "bids": [
            {"bidder": "Indore EcoAlloys Foundry", "amount": 8.50, "time": "14:20:12"},
            {"bidder": "Malwa Castings & Die Works", "amount": 8.20, "time": "14:18:45"},
            {"bidder": "Central India Steel Recyclers", "amount": 7.80, "time": "14:15:20"}
        ]
    }
}

class AuctionConnectionManager:
    """Manages real-time WebSocket connections across live auction rooms."""
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, lot_id: str, websocket: WebSocket):
        await websocket.accept()
        if lot_id not in self.active_connections:
            self.active_connections[lot_id] = []
        self.active_connections[lot_id].append(websocket)

    def disconnect(self, lot_id: str, websocket: WebSocket):
        if lot_id in self.active_connections:
            if websocket in self.active_connections[lot_id]:
                self.active_connections[lot_id].remove(websocket)

    async def broadcast(self, lot_id: str, message: dict):
        if lot_id in self.active_connections:
            for connection in list(self.active_connections[lot_id]):
                try:
                    await connection.send_text(json.dumps(message))
                except Exception:
                    self.disconnect(lot_id, connection)

manager = AuctionConnectionManager()

@router.get("/lots")
async def get_active_auction_lots():
    """Returns active reverse scrap auction lots currently accepting spot bids."""
    return AUCTION_STATE

@router.get("/bids")
async def get_active_bids(lot_id: str = "LOT-PTH-402"):
    """
    Returns active bids for the live scrap auction room.
    Matches LOT-PTH-402 or lot-804 from SQLite database.
    """
    db_lot = get_auction_lot(lot_id)
    if db_lot:
        return {"bids": db_lot.get("bids", []), "highestBid": db_lot.get("highestBid"), "lotId": lot_id}

    lot = AUCTION_STATE.get(lot_id) or AUCTION_STATE.get("lot-804")
    if not lot:
        return {"bids": []}
    return {"bids": lot.get("bids", []), "highestBid": lot.get("highestBid"), "lotId": lot_id}

@router.get("/lots/{lot_id}")
async def get_lot_details(lot_id: str):
    db_lot = get_auction_lot(lot_id)
    if db_lot:
        return db_lot

    lot = AUCTION_STATE.get(lot_id) or AUCTION_STATE.get("lot-804")
    if not lot:
        raise HTTPException(status_code=404, detail="Auction lot not found")
    return lot

async def process_bid(bid: AuctionBidCreate) -> AuctionBidResponse:
    target_lot_id = bid.lotId if bid.lotId in AUCTION_STATE or bid.lotId == "LOT-PTH-402" else "lot-804"
    db_lot = get_auction_lot(target_lot_id)
    current_high = db_lot["highestBid"] if db_lot else AUCTION_STATE.get(target_lot_id, {}).get("highestBid", 8.5)

    if bid.amountPerKg <= current_high:
        raise HTTPException(
            status_code=400,
            detail=f"Bid must exceed current highest bid of ₹{current_high:.2f}/kg"
        )

    # Persist in SQLite
    updated_state = save_auction_bid(target_lot_id, bid.bidderName, bid.plantSector, bid.amountPerKg)
    now_str = updated_state["timestamp"]

    # Also update in-memory state
    if target_lot_id in AUCTION_STATE:
        AUCTION_STATE[target_lot_id]["highestBid"] = bid.amountPerKg
        AUCTION_STATE[target_lot_id]["leadingBidder"] = bid.bidderName
        AUCTION_STATE[target_lot_id]["bids"] = updated_state["bids"]

    response = AuctionBidResponse(
        lotId=bid.lotId,
        highestBidPerKg=bid.amountPerKg,
        leadingBidder=bid.bidderName,
        status="ACCEPTED",
        timestamp=now_str
    )

    # Broadcast updated bid to all connected WebSocket clients
    await manager.broadcast(bid.lotId, {
        "type": "NEW_BID",
        "lotId": bid.lotId,
        "highestBidPerKg": bid.amountPerKg,
        "leadingBidder": bid.bidderName,
        "timestamp": now_str,
        "bids": updated_state["bids"]
    })

    return response

@router.post("/bids", response_model=AuctionBidResponse)
async def submit_spot_bid(bid: AuctionBidCreate):
    """Submits a competitive spot bid from an industrial foundry or recycler."""
    return await process_bid(bid)

@router.post("/bid", response_model=AuctionBidResponse)
async def submit_spot_bid_alias(bid: AuctionBidCreate):
    """Alias for /bids for API compatibility."""
    return await process_bid(bid)

@router.websocket("/ws/{lot_id}")
async def auction_websocket_endpoint(websocket: WebSocket, lot_id: str):
    """
    Live real-time WebSocket connection for spot auction bidding rooms.
    Pushes live bids, price tickers, and accepts WebSocket-native spot bids.
    """
    lot = AUCTION_STATE.get(lot_id)
    if not lot:
        await websocket.close(code=1008, reason="Lot not found")
        return

    await manager.connect(lot_id, websocket)

    # Send initial snapshot upon connecting
    await websocket.send_text(json.dumps({
        "type": "SNAPSHOT",
        "lotId": lot_id,
        "material": lot["material"],
        "highestBid": lot["highestBid"],
        "leadingBidder": lot["leadingBidder"],
        "secondsRemaining": lot["secondsRemaining"],
        "bids": lot["bids"]
    }))

    try:
        while True:
            data = await websocket.receive_text()
            try:
                payload = json.loads(data)
                action = payload.get("action")
                
                if action == "place_bid":
                    bid_create = AuctionBidCreate(
                        lotId=lot_id,
                        bidderName=payload.get("bidderName", "Anonymous Foundry"),
                        plantSector=payload.get("plantSector", "Pithampur Corridor"),
                        amountPerKg=float(payload.get("amountPerKg", 0.0))
                    )
                    await process_bid(bid_create)
                elif action == "ping":
                    await websocket.send_text(json.dumps({"type": "PONG", "timestamp": datetime.datetime.now().isoformat()}))
            except Exception as e:
                await websocket.send_text(json.dumps({"type": "ERROR", "message": str(e)}))
    except WebSocketDisconnect:
        manager.disconnect(lot_id, websocket)

