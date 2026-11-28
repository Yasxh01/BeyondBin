import sqlite3
import os
import json
import datetime
from typing import List, Dict, Any, Optional

DB_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
os.makedirs(DB_DIR, exist_ok=True)
DB_PATH = os.path.join(DB_DIR, "symbiomesh.db")

def get_db_connection() -> sqlite3.Connection:
    """Creates a thread-safe connection with row dictionary access."""
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initializes SQLite schema and seeds default auction lots and historical bids."""
    with get_db_connection() as conn:
        cursor = conn.cursor()
        
        # 1. Auction Lots Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS auction_lots (
                lot_id TEXT PRIMARY KEY,
                material TEXT NOT NULL,
                seller TEXT NOT NULL,
                highest_bid REAL NOT NULL,
                leading_bidder TEXT NOT NULL,
                seconds_remaining INTEGER NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        # 2. Auction Bids Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS auction_bids (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lot_id TEXT NOT NULL,
                bidder_name TEXT NOT NULL,
                plant_sector TEXT NOT NULL,
                amount_per_kg REAL NOT NULL,
                timestamp TEXT NOT NULL,
                FOREIGN KEY (lot_id) REFERENCES auction_lots(lot_id)
            )
        """)

        # 3. FactoryMesh Machine Bookings Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS factorymesh_bookings (
                booking_id TEXT PRIMARY KEY,
                slot_id TEXT NOT NULL,
                machine_type TEXT NOT NULL,
                host_plant_name TEXT NOT NULL,
                client_plant_name TEXT NOT NULL,
                byproduct_category TEXT NOT NULL,
                tonnage_kg REAL NOT NULL,
                hours_booked INTEGER NOT NULL,
                total_cost_rupees REAL NOT NULL,
                status TEXT NOT NULL,
                booking_code TEXT NOT NULL,
                timestamp TEXT NOT NULL
            )
        """)

        # 4. Material Passports Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS material_passports (
                id TEXT PRIMARY KEY,
                plant_name TEXT NOT NULL,
                sector TEXT NOT NULL,
                category TEXT NOT NULL,
                material_name TEXT NOT NULL,
                monthly_tonnage_kg REAL NOT NULL,
                moisture_percent REAL NOT NULL,
                purity_percent REAL NOT NULL,
                recommended_application TEXT NOT NULL,
                compatible_buyer_plant TEXT NOT NULL,
                potential_monthly_benefit REAL NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        # 5. Escrow Settlements Table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS escrow_settlements (
                transaction_ref TEXT PRIMARY KEY,
                lot_id TEXT NOT NULL,
                net_weight_kg REAL NOT NULL,
                gross_payout_rupees REAL NOT NULL,
                platform_fee_rupees REAL NOT NULL,
                net_seller_disbursement REAL NOT NULL,
                status TEXT NOT NULL,
                escrow_released BOOLEAN NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        # Seed default auction lots if empty
        cursor.execute("SELECT COUNT(*) FROM auction_lots")
        if cursor.fetchone()[0] == 0:
            now_iso = datetime.datetime.now().isoformat()
            lots_seed = [
                ("lot-804", "Grade 6061 Aluminum Swarf (4,500 kg)", "Malwa Auto Castings Ltd (Pithampur Sector 1)", 8.50, "Indore EcoAlloys Foundry", 245, now_iso),
                ("LOT-PTH-402", "5,000 kg Grade-A Textile Offcuts (Moisture 4.2%)", "Indore Denim Weaving Mills (Pithampur Sector 2)", 8.50, "Narmada Foundries Pvt. Ltd.", 245, now_iso)
            ]
            cursor.executemany("""
                INSERT INTO auction_lots (lot_id, material, seller, highest_bid, leading_bidder, seconds_remaining, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, lots_seed)

            # Seed initial bids
            initial_bids = [
                ("lot-804", "Indore EcoAlloys Foundry", "Sanwer Road Industrial Area", 8.50, "14:20:12"),
                ("lot-804", "Malwa Castings & Die Works", "Pithampur Sector 1", 8.20, "14:18:45"),
                ("lot-804", "Central India Steel Recyclers", "Indore SEZ", 7.80, "14:15:20"),
                ("LOT-PTH-402", "Narmada Foundries Pvt. Ltd.", "Pithampur Sector 1", 8.50, "14:20:12"),
                ("LOT-PTH-402", "Indore EcoAlloys Foundry", "Sanwer Road Industrial Area", 8.20, "14:18:45"),
                ("LOT-PTH-402", "Malwa Castings & Die Works", "Pithampur Sector 1", 7.80, "14:15:20"),
            ]
            cursor.executemany("""
                INSERT INTO auction_bids (lot_id, bidder_name, plant_sector, amount_per_kg, timestamp)
                VALUES (?, ?, ?, ?, ?)
            """, initial_bids)

        conn.commit()

# --- Repository Helpers ---

def get_auction_lot(lot_id: str) -> Optional[Dict[str, Any]]:
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM auction_lots WHERE lot_id = ? OR lot_id = 'lot-804'", (lot_id,))
        row = cursor.fetchone()
        if not row:
            return None
        
        # Get bids for this lot
        cursor.execute("""
            SELECT id, bidder_name as bidder, plant_sector as location, amount_per_kg as amount, timestamp as time
            FROM auction_bids WHERE lot_id = ? ORDER BY amount_per_kg DESC
        """, (row["lot_id"],))
        bids = [dict(r) for r in cursor.fetchall()]
        
        return {
            "lotId": row["lot_id"],
            "material": row["material"],
            "seller": row["seller"],
            "highestBid": row["highest_bid"],
            "leadingBidder": row["leading_bidder"],
            "secondsRemaining": row["seconds_remaining"],
            "bids": bids
        }

def save_auction_bid(lot_id: str, bidder_name: str, plant_sector: str, amount_per_kg: float) -> Dict[str, Any]:
    with get_db_connection() as conn:
        cursor = conn.cursor()
        now_time = datetime.datetime.now().strftime("%H:%M:%S")

        # Insert new bid
        cursor.execute("""
            INSERT INTO auction_bids (lot_id, bidder_name, plant_sector, amount_per_kg, timestamp)
            VALUES (?, ?, ?, ?, ?)
        """, (lot_id, bidder_name, plant_sector, amount_per_kg, now_time))

        # Update lot highest bid and leading bidder
        cursor.execute("""
            UPDATE auction_lots
            SET highest_bid = ?, leading_bidder = ?
            WHERE lot_id = ?
        """, (amount_per_kg, bidder_name, lot_id))

        conn.commit()

        # Fetch updated bids list
        cursor.execute("""
            SELECT id, bidder_name as bidder, plant_sector as location, amount_per_kg as amount, timestamp as time
            FROM auction_bids WHERE lot_id = ? ORDER BY amount_per_kg DESC
        """, (lot_id,))
        all_bids = [dict(r) for r in cursor.fetchall()]

        return {
            "lotId": lot_id,
            "highestBid": amount_per_kg,
            "leadingBidder": bidder_name,
            "timestamp": now_time,
            "bids": all_bids
        }

def save_machine_booking(data: Dict[str, Any]):
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT OR REPLACE INTO factorymesh_bookings 
            (booking_id, slot_id, machine_type, host_plant_name, client_plant_name, byproduct_category, tonnage_kg, hours_booked, total_cost_rupees, status, booking_code, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            data["bookingId"],
            data["slotId"],
            data["machineType"],
            data["hostPlantName"],
            data["clientPlantName"],
            data.get("byproductCategory", ""),
            data.get("tonnageToProcessKg", 0.0),
            data["hoursBooked"],
            data["totalCostRupees"],
            data["status"],
            data["bookingCode"],
            data["timestamp"]
        ))
        conn.commit()

def save_passport(data: Dict[str, Any]):
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT OR REPLACE INTO material_passports
            (id, plant_name, sector, category, material_name, monthly_tonnage_kg, moisture_percent, purity_percent, recommended_application, compatible_buyer_plant, potential_monthly_benefit, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            data["id"],
            data["plantName"],
            data["sector"],
            data["category"],
            data["materialName"],
            data["monthlyTonnageKg"],
            data["moisturePercent"],
            data["purityPercent"],
            data["recommendedApplication"],
            data["compatibleBuyerPlant"],
            data["potentialMonthlyBenefitRupees"],
            data["createdAt"]
        ))
        conn.commit()

def save_escrow(data: Dict[str, Any]):
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT OR REPLACE INTO escrow_settlements
            (transaction_ref, lot_id, net_weight_kg, gross_payout_rupees, platform_fee_rupees, net_seller_disbursement, status, escrow_released, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            data["transactionRef"],
            data["lotId"],
            data["netWeightKg"],
            data["grossPayoutRupees"],
            data["platformFeeRupees"],
            data["netSellerDisbursementRupees"],
            data["status"],
            data["escrowReleased"],
            datetime.datetime.now().isoformat()
        ))
        conn.commit()

# Auto-initialize database on import
init_db()
