import os

class Settings:
    PROJECT_NAME: str = "SYMBIOMESH Backend API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Environment keys with fallback simulation support
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GOOGLE_MAPS_API_KEY: str = os.getenv("GOOGLE_MAPS_API_KEY", "")
    
    # Pithampur Corridor Anchor Coordinates
    PITHAMPUR_LAT: float = 22.6189
    PITHAMPUR_LNG: float = 75.6812
    
    # Default Freight & Pricing Factors (INR / kg)
    AVERAGE_CORRIDOR_FREIGHT_PER_KG: float = 3.0
    CONVENTIONAL_VIRGIN_COST_PER_KG: float = 20.0
    CIRCULAR_SCRAP_PRICE_PER_KG: float = 8.0
    PLATFORM_COMMISSION_PERCENT: float = 5.0

settings = Settings()
