from fastapi import APIRouter, HTTPException
from typing import List
from app.models.schemas import AuctionBidCreate, AuctionBidResponse
import datetime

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

@router.get("/lots")
async def get_active_auction_lots():
    """Returns active reverse scrap auction lots currently accepting spot bids."""
    return AUCTION_STATE

@router.post("/bids", response_model=AuctionBidResponse)
async def submit_spot_bid(bid: AuctionBidCreate):
    """Submits a competitive spot bid from an industrial foundry or recycler."""
    lot = AUCTION_STATE.get(bid.lotId)
    if not lot:
        raise HTTPException(status_code=404, detail="Auction lot not found")

    if bid.amountPerKg <= lot["highestBid"]:
        raise HTTPException(
            status_code=400,
            detail=f"Bid must exceed current highest bid of ₹{lot['highestBid']:.2f}/kg"
        )

    # Update in-memory auction state
    lot["highestBid"] = bid.amountPerKg
    lot["leadingBidder"] = bid.bidderName
    now_str = datetime.datetime.now().strftime("%H:%M:%S")
    lot["bids"].insert(0, {"bidder": bid.bidderName, "amount": bid.amountPerKg, "time": now_str})

    return AuctionBidResponse(
        lotId=bid.lotId,
        highestBidPerKg=bid.amountPerKg,
        leadingBidder=bid.bidderName,
        status="ACCEPTED",
        timestamp=now_str
    )
